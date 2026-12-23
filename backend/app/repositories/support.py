"""Support ticket database repository."""

from sqlalchemy.orm import Session

from app.models import SupportTicket
from app.repositories.base import BaseRepository


class SupportRepository(BaseRepository[SupportTicket]):

    def __init__(self):
        super().__init__(SupportTicket)

    def get_by_user(self, db: Session, user_id, skip=0, limit=100):
        return (
            db.query(SupportTicket)
            .filter(SupportTicket.user_id == user_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_ticket_number(self, db: Session, ticket_number: str):
        return (
            db.query(SupportTicket)
            .filter(SupportTicket.ticket_number == ticket_number)
            .first()
        )


support_repository = SupportRepository()