"""Rider profile and document repositories."""

from sqlalchemy.orm import Session

from app.models import RiderProfile, RiderDocument
from app.repositories.base import BaseRepository


class RiderRepository(BaseRepository[RiderProfile]):

    def __init__(self):
        super().__init__(RiderProfile)

    def get_by_user(self, db: Session, user_id):
        return (
            db.query(RiderProfile)
            .filter(RiderProfile.user_id == user_id)
            .first()
        )


class RiderDocumentRepository(BaseRepository[RiderDocument]):

    def __init__(self):
        super().__init__(RiderDocument)

    def get_by_rider(self, db: Session, rider_id):
        return (
            db.query(RiderDocument)
            .filter(RiderDocument.rider_id == rider_id)
            .all()
        )


rider_repository = RiderRepository()
rider_document_repository = RiderDocumentRepository()