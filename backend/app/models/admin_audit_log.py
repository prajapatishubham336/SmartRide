
"""SmartRide administrator audit log model."""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, JSON, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True, default=uuid.uuid4
    )

    admin_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    action: Mapped[str] = mapped_column(
        String(100), nullable=False, index=True
    )

    entity_type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )

    entity_id: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )

    details: Mapped[dict[str, Any] | None] = mapped_column(
        JSON, nullable=True
    )

    ip_address: Mapped[str | None] = mapped_column(
        String(45), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
    )
