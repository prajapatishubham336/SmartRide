"""Booking database repository."""

from sqlalchemy.orm import Session

from app.models import Booking
from app.repositories.base import BaseRepository


class BookingRepository(BaseRepository[Booking]):

    def __init__(self):
        super().__init__(Booking)

    def get_by_passenger(self, db: Session, passenger_id, skip=0, limit=100):
        return (
            db.query(Booking)
            .filter(Booking.passenger_id == passenger_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_ride(self, db: Session, ride_id):
        return db.query(Booking).filter(Booking.ride_id == ride_id).all()

    def get_by_reference(self, db: Session, booking_reference: str):
        return (
            db.query(Booking)
            .filter(Booking.booking_reference == booking_reference)
            .first()
        )


booking_repository = BookingRepository()