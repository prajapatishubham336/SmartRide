"""SmartRide booking, route matching and fare calculation."""

import math
import secrets
from decimal import Decimal, ROUND_HALF_UP

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Booking, Ride, RideRoutePoint
from app.repositories import user_repository
from app.schemas.booking import BookingCreate


class BookingService:

    ROUTE_TOLERANCE_KM = 1.0

    @staticmethod
    def _validate_coordinates(latitude, longitude, label):
        if latitude is None or longitude is None:
            raise HTTPException(
                400,
                f"{label} latitude and longitude are required",
            )

    @staticmethod
    def _distance_km(lat1, lon1, lat2, lon2):
        """Calculate straight-line distance using the Haversine formula."""

        earth_radius_km = 6371.0

        lat1, lon1, lat2, lon2 = map(
            math.radians,
            [float(lat1), float(lon1), float(lat2), float(lon2)],
        )

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1) * math.cos(lat2)
            * math.sin(dlon / 2) ** 2
        )

        return 2 * earth_radius_km * math.asin(math.sqrt(a))

    def _nearest_route_progress(self, points, latitude, longitude, label):
        nearest = None
        nearest_distance = float("inf")

        for point in points:
            distance = self._distance_km(
                latitude,
                longitude,
                point.latitude,
                point.longitude,
            )

            if distance < nearest_distance:
                nearest_distance = distance
                nearest = point

        if nearest is None or nearest_distance > self.ROUTE_TOLERANCE_KM:
            raise HTTPException(
                400,
                f"{label} is too far from the published ride route",
            )

        return Decimal(str(nearest.distance_from_origin_km))

    def _calculate_fare(self, ride, data, points):
        """
        base_fare represents the fare for the complete published ride.
        For intermediate stops, fare is prorated using route progress.
        """

        if not points:
            full_route = (
                data.pickup_location.strip().casefold()
                == ride.origin.strip().casefold()
                and data.drop_location.strip().casefold()
                == ride.destination.strip().casefold()
            )

            if not full_route:
                raise HTTPException(
                    400,
                    "Intermediate bookings require published route points",
                )

            segment_distance = Decimal(str(ride.distance_km))

        else:
            self._validate_coordinates(
                data.pickup_latitude,
                data.pickup_longitude,
                "Pickup",
            )

            self._validate_coordinates(
                data.drop_latitude,
                data.drop_longitude,
                "Drop",
            )

            pickup_progress = self._nearest_route_progress(
                points,
                data.pickup_latitude,
                data.pickup_longitude,
                "Pickup",
            )

            drop_progress = self._nearest_route_progress(
                points,
                data.drop_latitude,
                data.drop_longitude,
                "Drop",
            )

            if pickup_progress >= drop_progress:
                raise HTTPException(
                    400,
                    "Pickup must occur before drop on the ride route",
                )

            segment_distance = drop_progress - pickup_progress

        total_distance = Decimal(str(ride.distance_km))

        if total_distance <= 0 or segment_distance <= 0:
            raise HTTPException(400, "Invalid ride distance")

        if segment_distance > total_distance:
            raise HTTPException(400, "Invalid route segment distance")

        per_passenger_fare = (
            Decimal(str(ride.base_fare))
            * segment_distance
            / total_distance
        )

        total_fare = (
            per_passenger_fare * data.passenger_count
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        return total_fare

    def create_booking(self, db: Session, passenger_id, data: BookingCreate):
        passenger = user_repository.get(db, passenger_id)

        if not passenger or not passenger.is_active:
            raise HTTPException(404, "Active passenger not found")

        if passenger.role != "passenger":
            raise HTTPException(403, "Only passengers can book rides")

        try:
            ride = (
                db.query(Ride)
                .filter(Ride.id == data.ride_id)
                .with_for_update()
                .first()
            )

            if not ride:
                raise HTTPException(404, "Ride not found")

            if ride.rider_id == passenger_id:
                raise HTTPException(400, "You cannot book your own ride")

            if ride.status != "scheduled":
                raise HTTPException(400, "This ride is not available for booking")

            if ride.available_seats < data.passenger_count:
                raise HTTPException(400, "Not enough seats available")

            points = (
                db.query(RideRoutePoint)
                .filter(RideRoutePoint.ride_id == ride.id)
                .order_by(RideRoutePoint.sequence_number.asc())
                .all()
            )

            calculated_fare = self._calculate_fare(
                ride,
                data,
                points,
            )

            booking = Booking(
                ride_id=ride.id,
                passenger_id=passenger_id,
                pickup_location=data.pickup_location,
                drop_location=data.drop_location,
                pickup_latitude=data.pickup_latitude,
                pickup_longitude=data.pickup_longitude,
                drop_latitude=data.drop_latitude,
                drop_longitude=data.drop_longitude,
                passenger_count=data.passenger_count,
                total_fare=calculated_fare,
                status="pending",
                payment_status="pending",
                booking_reference="SR" + secrets.token_hex(6).upper(),
            )

            # Reserve seats immediately to prevent overbooking.
            ride.available_seats -= data.passenger_count

            db.add(booking)
            db.commit()
            db.refresh(booking)

            return booking

        except Exception:
            db.rollback()
            raise

    def get_booking(self, db: Session, booking_id):
        booking = db.get(Booking, booking_id)

        if not booking:
            raise HTTPException(404, "Booking not found")

        return booking

    def get_passenger_bookings(self, db: Session, passenger_id):
        return (
            db.query(Booking)
            .filter(Booking.passenger_id == passenger_id)
            .order_by(Booking.requested_at.desc())
            .all()
        )

    def get_ride_bookings(self, db: Session, ride_id, rider_id):
        ride = db.get(Ride, ride_id)

        if not ride:
            raise HTTPException(404, "Ride not found")

        if ride.rider_id != rider_id:
            raise HTTPException(403, "You cannot view another rider's bookings")

        return (
            db.query(Booking)
            .filter(Booking.ride_id == ride_id)
            .order_by(Booking.requested_at.desc())
            .all()
        )

    def accept_booking(self, db: Session, booking_id, rider_id):
        try:
            booking = (
                db.query(Booking)
                .filter(Booking.id == booking_id)
                .with_for_update()
                .first()
            )

            if not booking:
                raise HTTPException(404, "Booking not found")

            ride = (
                db.query(Ride)
                .filter(Ride.id == booking.ride_id)
                .with_for_update()
                .first()
            )

            if not ride or ride.rider_id != rider_id:
                raise HTTPException(403, "You cannot accept this booking")

            if booking.status != "pending":
                raise HTTPException(400, "Booking is not pending")

            if ride.status != "scheduled":
                raise HTTPException(400, "Ride is not scheduled")

            booking.status = "confirmed"

            db.commit()
            db.refresh(booking)
            return booking

        except Exception:
            db.rollback()
            raise

    def reject_booking(self, db: Session, booking_id, rider_id):
        try:
            booking = (
                db.query(Booking)
                .filter(Booking.id == booking_id)
                .with_for_update()
                .first()
            )

            if not booking:
                raise HTTPException(404, "Booking not found")

            ride = (
                db.query(Ride)
                .filter(Ride.id == booking.ride_id)
                .with_for_update()
                .first()
            )

            if not ride or ride.rider_id != rider_id:
                raise HTTPException(403, "You cannot reject this booking")

            if booking.status != "pending":
                raise HTTPException(400, "Only pending bookings can be rejected")

            booking.status = "rejected"
            ride.available_seats = min(
                ride.total_seats,
                ride.available_seats + booking.passenger_count,
            )

            db.commit()
            db.refresh(booking)
            return booking

        except Exception:
            db.rollback()
            raise

    
    def cancel_booking(self, db: Session, booking_id, passenger_id):
        try:
            booking = (
                db.query(Booking)
                .filter(Booking.id == booking_id)
                .with_for_update()
                .first()
            )

            if not booking:
                raise HTTPException(404, "Booking not found")

            if booking.passenger_id != passenger_id:
                raise HTTPException(
                    403,
                    "You cannot cancel another passenger's booking",
                )

            if booking.status not in ("pending", "confirmed"):
                raise HTTPException(
                    400,
                    "This booking cannot be cancelled",
                )

            ride = (
                db.query(Ride)
                .filter(Ride.id == booking.ride_id)
                .with_for_update()
                .first()
            )

            booking.status = "cancelled"

            if ride and ride.status == "scheduled":
                ride.available_seats = min(
                    ride.total_seats,
                    ride.available_seats + booking.passenger_count,
                )

            db.commit()
            db.refresh(booking)

            return booking

        except Exception:
            db.rollback()
            raise



booking_service = BookingService()