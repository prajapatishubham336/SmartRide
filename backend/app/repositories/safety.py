"""SOS alert database repository."""

from sqlalchemy.orm import Session

from app.models import SOSAlert
from app.repositories.base import BaseRepository


class SafetyRepository(BaseRepository[SOSAlert]):

    def __init__(self):
        super().__init__(SOSAlert)

    def get_by_user(self, db: Session, user_id):
        return (
            db.query(SOSAlert)
            .filter(SOSAlert.user_id == user_id)
            .all()
        )

    def get_by_ride(self, db: Session, ride_id):
        return (
            db.query(SOSAlert)
            .filter(SOSAlert.ride_id == ride_id)
            .all()
        )


safety_repository = SafetyRepository()