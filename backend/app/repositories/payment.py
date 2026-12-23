"""Payment database repository."""

from sqlalchemy.orm import Session

from app.models import Payment
from app.repositories.base import BaseRepository


class PaymentRepository(BaseRepository[Payment]):

    def __init__(self):
        super().__init__(Payment)

    def get_by_booking(self, db: Session, booking_id):
        return (
            db.query(Payment)
            .filter(Payment.booking_id == booking_id)
            .all()
        )

    def get_by_passenger(self, db: Session, passenger_id):
        return (
            db.query(Payment)
            .filter(Payment.passenger_id == passenger_id)
            .all()
        )

    def get_by_transaction_id(self, db: Session, transaction_id: str):
        return (
            db.query(Payment)
            .filter(Payment.gateway_transaction_id == transaction_id)
            .first()
        )


payment_repository = PaymentRepository()