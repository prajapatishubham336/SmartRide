
"""Ride database repository with ordered route matching."""

import math

from sqlalchemy.orm import Session

from app.models import Ride, RideRoutePoint
from app.repositories.base import BaseRepository


ROUTE_MATCH_TOLERANCE_KM = 1.0


def haversine_km(lat1, lon1, lat2, lon2):
    """Calculate distance between two geographic coordinates."""
    earth_radius_km = 6371.0

    lat1 = math.radians(float(lat1))
    lon1 = math.radians(float(lon1))
    lat2 = math.radians(float(lat2))
    lon2 = math.radians(float(lon2))

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return 2 * earth_radius_km * math.asin(math.sqrt(a))


def nearest_route_position(points, latitude, longitude):
    """
    Find the nearest position of a coordinate on an ordered route.

    Returns:
        (distance_from_route_km, distance_along_route_km)
    """
    if len(points) < 2:
        return None

    best_distance = float("inf")
    best_position = None

    latitude = float(latitude)
    longitude = float(longitude)

    for first, second in zip(points, points[1:]):
        lat1, lon1, distance1 = first
        lat2, lon2, distance2 = second

        lat1 = float(lat1)
        lon1 = float(lon1)
        lat2 = float(lat2)
        lon2 = float(lon2)

        mean_latitude = math.radians((lat1 + lat2) / 2)

        x1 = math.radians(lon1) * math.cos(mean_latitude)
        y1 = math.radians(lat1)
        x2 = math.radians(lon2) * math.cos(mean_latitude)
        y2 = math.radians(lat2)
        px = math.radians(longitude) * math.cos(mean_latitude)
        py = math.radians(latitude)

        dx = x2 - x1
        dy = y2 - y1
        segment_length_squared = dx * dx + dy * dy

        if segment_length_squared == 0:
            fraction = 0.0
        else:
            fraction = (
                (px - x1) * dx + (py - y1) * dy
            ) / segment_length_squared
            fraction = max(0.0, min(1.0, fraction))

        projected_latitude = lat1 + fraction * (lat2 - lat1)
        projected_longitude = lon1 + fraction * (lon2 - lon1)

        distance = haversine_km(
            latitude,
            longitude,
            projected_latitude,
            projected_longitude,
        )

        if distance < best_distance:
            best_distance = distance
            best_position = (
                float(distance1)
                + fraction * (
                    float(distance2) - float(distance1)
                )
            )

    if best_position is None:
        return None

    return best_distance, best_position


class RideRepository(BaseRepository[Ride]):

    def __init__(self):
        super().__init__(Ride)

    def get_by_rider(self, db: Session, rider_id, skip=0, limit=100):
        return (
            db.query(Ride)
            .filter(Ride.rider_id == rider_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_status(self, db: Session, status: str, skip=0, limit=100):
        return (
            db.query(Ride)
            .filter(Ride.status == status)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def search_available(
        self,
        db: Session,
        origin=None,
        destination=None,
        pickup_latitude=None,
        pickup_longitude=None,
        drop_latitude=None,
        drop_longitude=None,
        departure_date=None,
        vehicle_type=None,
        passenger_count=1,
        skip=0,
        limit=50,
    ):
        from datetime import datetime, time, timedelta, timezone
        from zoneinfo import ZoneInfo
        from app.models import Vehicle, User

        coordinate_values = (
            pickup_latitude,
            pickup_longitude,
            drop_latitude,
            drop_longitude,
        )

        use_route_matching = all(
            value is not None for value in coordinate_values
        )

        query = (
            db.query(
                Ride,
                User.full_name,
                Vehicle.vehicle_type,
                Vehicle.manufacturer,
                Vehicle.model,
                Vehicle.seat_capacity,
            )
            .join(Vehicle, Ride.vehicle_id == Vehicle.id)
            .join(User, Ride.rider_id == User.id)
            .filter(
                Ride.status == "scheduled",
                Ride.available_seats >= passenger_count,
                Ride.departure_time >= datetime.now(timezone.utc),
                Vehicle.is_active.is_(True),
                User.is_active.is_(True),
            )
        )

        # Preserve the existing text search when coordinates
        # are not supplied.
        if not use_route_matching:
            if origin:
                query = query.filter(
                    Ride.origin.ilike(f"%{origin}%")
                )

            if destination:
                query = query.filter(
                    Ride.destination.ilike(f"%{destination}%")
                )

        if departure_date:
            india_tz = ZoneInfo("Asia/Kolkata")
            start = datetime.combine(
                departure_date,
                time.min,
                tzinfo=india_tz,
            )
            end = start + timedelta(days=1)

            query = query.filter(
                Ride.departure_time >= start,
                Ride.departure_time < end,
            )

        if vehicle_type:
            query = query.filter(
                Vehicle.vehicle_type == vehicle_type
            )

        query = query.order_by(Ride.departure_time.asc())

        if not use_route_matching:
            return (
                query
                .offset(skip)
                .limit(limit)
                .all()
            )

        # Fetch candidates first. Apply pagination only after
        # geographic route matching.
        candidates = query.all()

        if not candidates:
            return []

        ride_ids = [row[0].id for row in candidates]

        route_points = (
            db.query(RideRoutePoint)
            .filter(RideRoutePoint.ride_id.in_(ride_ids))
            .order_by(
                RideRoutePoint.ride_id,
                RideRoutePoint.sequence_number,
            )
            .all()
        )

        points_by_ride = {}

        for point in route_points:
            points_by_ride.setdefault(
                point.ride_id, []
            ).append(point)

        matched = []

        for row in candidates:
            ride = row[0]
            route = []

            # Include the rider's origin when coordinates exist.
            if (
                ride.origin_latitude is not None
                and ride.origin_longitude is not None
            ):
                route.append((
                    ride.origin_latitude,
                    ride.origin_longitude,
                    0.0,
                ))

            # Add intermediate route points in sequence order.
            for point in points_by_ride.get(ride.id, []):
                route.append((
                    point.latitude,
                    point.longitude,
                    point.distance_from_origin_km,
                ))

            # Include the destination when coordinates exist.
            if (
                ride.destination_latitude is not None
                and ride.destination_longitude is not None
            ):
                route.append((
                    ride.destination_latitude,
                    ride.destination_longitude,
                    ride.distance_km,
                ))

            route.sort(key=lambda point: float(point[2]))

            pickup_match = nearest_route_position(
                route,
                pickup_latitude,
                pickup_longitude,
            )

            drop_match = nearest_route_position(
                route,
                drop_latitude,
                drop_longitude,
            )

            if pickup_match is None or drop_match is None:
                continue

            pickup_distance, pickup_position = pickup_match
            drop_distance, drop_position = drop_match

            if pickup_distance > ROUTE_MATCH_TOLERANCE_KM:
                continue

            if drop_distance > ROUTE_MATCH_TOLERANCE_KM:
                continue

            # Passenger must travel in the same direction.
            if drop_position <= pickup_position:
                continue

            matched.append(row)

        return matched[skip:skip + limit]


ride_repository = RideRepository()
