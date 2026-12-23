
"""SmartRide rider document verification model."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class RiderDocument(Base):
    __tablename__ = "rider_documents"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True, default=uuid.uuid4
    )

    rider_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    document_type: Mapped[str] = mapped_column(
        String(40), nullable=False
    )

    document_number: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )

    file_url: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    verification_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", index=True
    )

    rejection_reason: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    verified_by: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
