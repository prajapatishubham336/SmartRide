"""Notification database repository."""

from sqlalchemy.orm import Session

from app.models import Notification
from app.repositories.base import BaseRepository


class NotificationRepository(BaseRepository[Notification]):

    def __init__(self):
        super().__init__(Notification)

    def get_by_user(self, db: Session, user_id, skip=0, limit=100):
        return (
            db.query(Notification)
            .filter(Notification.user_id == user_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_unread(self, db: Session, user_id):
        return (
            db.query(Notification)
            .filter(
                Notification.user_id == user_id,
                Notification.is_read.is_(False),
            )
            .all()
        )


notification_repository = NotificationRepository()