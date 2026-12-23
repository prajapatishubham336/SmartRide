
"""SmartRide ride creation and lifecycle business logic."""

from datetime import datetime, timezone
from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Booking, Ride, RideRoutePoint
from app.repositories import user_repository, vehicle_repository, ride_repository
from app.schemas.ride import RideCreate, RideUpdate


class RideService:

    def create_ride(self, db: Session, rider_id, data: RideCreate):
        rider = user_repository.get(db, rider_id)

        if not rider or not rider.is_active:
            raise HTTPException(404, "Active rider not found")

        if rider.role != "rider":
            raise HTTPException(403, "Only riders can create rides")

        vehicle = vehicle_repository.get(db, data.vehicle_id)

        if not vehicle or not vehicle.is_active:
            raise HTTPException(404, "Active vehicle not found")

        if vehicle.owner_id != rider_id:
            raise HTTPException(403, "This vehicle does not belong to you")

        if data.total_seats > vehicle.seat_capacity:
            raise HTTPException(
                400,
                "Ride seats cannot exceed vehicle seat capacity",
            )

        points = sorted(
            data.route_points,
            key=lambda point: point.sequence_number,
        )

        if len({p.sequence_number for p in points}) != len(points):
            raise HTTPException(400, "Duplicate route point sequence numbers")

        for previous, current in zip(points, points[1:]):
            if current.distance_from_origin_km <= previous.distance_from_origin_km:
                raise HTTPException(
                    400,
                    "Route point distances must increase",
                )

        ride_data = data.model_dump(
            exclude={"route_points"},
            exclude_unset=True,
        )

        ride = Ride(
            **ride_data,
            rider_id=rider_id,
            available_seats=data.total_seats,
            status="scheduled",
        )

        try:
            db.add(ride)
            db.flush()

            for point in points:
                db.add(
                    RideRoutePoint(
                        ride_id=ride.id,
                        sequence_number=point.sequence_number,
                        latitude=point.latitude,
                        longitude=point.longitude,
                        distance_from_origin_km=point.distance_from_origin_km,
                    )
                )

            db.commit()
            db.refresh(ride)
            return ride

        except Exception:
            db.rollback()
            raise

    def get_ride(self, db: Session, ride_id):
        ride = ride_repository.get(db, ride_id)

        if not ride:
            raise HTTPException(404, "Ride not found")

        return ride

    def get_rider_rides(self, db: Session, rider_id, skip=0, limit=100):
        return ride_repository.get_by_rider(
            db,
            rider_id,
            skip=skip,
            limit=limit,
        )

    def update_ride(self, db: Session, ride_id, rider_id, data: RideUpdate):
        ride = self.get_ride(db, ride_id)

        if ride.rider_id != rider_id:
            raise HTTPException(403, "You cannot update another rider's ride")

        if ride.status != "scheduled":
            raise HTTPException(400, "Only scheduled rides can be updated")

        update_data = data.model_dump(exclude_unset=True, exclude_none=True)

        if "available_seats" in update_data:
            if update_data["available_seats"] > ride.total_seats:
                raise HTTPException(400, "Invalid available seat count")

        if "status" in update_data:
            raise HTTPException(
                400,
                "Use the dedicated ride lifecycle operations",
            )

        return ride_repository.update(db, ride, update_data)

    def start_ride(self, db: Session, ride_id, rider_id):
        ride = self.get_ride(db, ride_id)

        if ride.rider_id != rider_id:
            raise HTTPException(403, "You cannot start another rider's ride")

        if ride.status != "scheduled":
            raise HTTPException(400, "Ride is not scheduled")

        ride.status = "active"

        try:
            db.commit()
            db.refresh(ride)
            return ride
        except Exception:
            db.rollback()
            raise

    def complete_ride(self, db: Session, ride_id, rider_id):
        ride = self.get_ride(db, ride_id)

        if ride.rider_id != rider_id:
            raise HTTPException(403, "You cannot complete another rider's ride")

        if ride.status != "active":
            raise HTTPException(400, "Only active rides can be completed")

        try:
            # Complete the ride.
            ride.status = "completed"

            # Complete all confirmed passenger bookings for this ride.
            bookings = (
                db.query(Booking)
                .filter(
                    Booking.ride_id == ride.id,
                    Booking.status == "confirmed",
                )
                .all()
            )

            for booking in bookings:
                booking.status = "completed"

            # Save ride and booking changes together.
            db.commit()
            db.refresh(ride)

            return ride

        except Exception:
            db.rollback()
            raise

    def cancel_ride(self, db: Session, ride_id, rider_id):
        ride = (
            db.query(Ride)
            .filter(Ride.id == ride_id)
            .with_for_update()
            .first()
        )

        if not ride:
            raise HTTPException(404, "Ride not found")

        if ride.rider_id != rider_id:
            raise HTTPException(403, "You cannot cancel another rider's ride")

        if ride.status != "scheduled":
            raise HTTPException(400, "Only scheduled rides can be cancelled")

        ride.status = "cancelled"

        try:
            db.commit()
            db.refresh(ride)
            return ride
        except Exception:
            db.rollback()
            raise

    
    def search_rides(
        self,
        db: Session,
        origin=None,
        destination=None,
        pickup_latitude=None,
        pickup_longitude=None,
        drop_latitude=None,
        drop_longitude=None,
        departure_date: date | None = None,
        vehicle_type=None,
        passenger_count=1,
        skip=0,
        limit=50,
    ):
        results = ride_repository.search_available(
            db=db,
            origin=origin,
            destination=destination,
            pickup_latitude=pickup_latitude,
            pickup_longitude=pickup_longitude,
            drop_latitude=drop_latitude,
            drop_longitude=drop_longitude,
            departure_date=departure_date,
            vehicle_type=vehicle_type,
            passenger_count=passenger_count,
            skip=skip,
            limit=limit,
        )

        return [
            {
                **{
                    key: getattr(ride, key)
                    for key in (
                        "id",
                        "rider_id",
                        "vehicle_id",
                        "origin",
                        "destination",
                        "departure_time",
                        "total_seats",
                        "available_seats",
                        "distance_km",
                        "base_fare",
                        "status",
                        "recurrence_type",
                        "created_at",
                    )
                },
                "rider_name": rider_name,
                "vehicle_type": vehicle_type,
                "vehicle_manufacturer": manufacturer,
                "vehicle_model": model,
                "vehicle_seat_capacity": seat_capacity,
            }
            for (
                ride,
                rider_name,
                vehicle_type,
                manufacturer,
                model,
                seat_capacity,
            ) in results
        ]



ride_service = RideService()
