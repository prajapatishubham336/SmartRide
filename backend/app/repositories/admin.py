"""Admin audit log repository."""

from sqlalchemy.orm import Session

from app.models import AdminAuditLog
from app.repositories.base import BaseRepository


class AdminRepository(BaseRepository[AdminAuditLog]):

    def __init__(self):
        super().__init__(AdminAuditLog)

    def get_by_admin(self, db: Session, admin_id, skip=0, limit=100):
        return (
            db.query(AdminAuditLog)
            .filter(AdminAuditLog.admin_id == admin_id)
            .order_by(AdminAuditLog.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_entity(self, db: Session, entity_type: str, entity_id: str):
        return (
            db.query(AdminAuditLog)
            .filter(
                AdminAuditLog.entity_type == entity_type,
                AdminAuditLog.entity_id == entity_id,
            )
            .all()
        )


admin_repository = AdminRepository()