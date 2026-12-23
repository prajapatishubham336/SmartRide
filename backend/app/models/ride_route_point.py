
"""SmartRide ordered route points database model."""

import uuid
from decimal import Decimal
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class RideRoutePoint(Base):
    __tablename__ = "ride_route_points"

    __table_args__ = (
        UniqueConstraint(
            "ride_id",
            "sequence_number",
            name="uq_ride_route_points_ride_sequence",
        ),
        CheckConstraint(
            "sequence_number >= 0",
            name="ck_ride_route_points_sequence",
        ),
        CheckConstraint(
            "distance_from_origin_km >= 0",
            name="ck_ride_route_points_distance",
        ),
        CheckConstraint(
            "latitude >= -90 AND latitude <= 90",
            name="ck_ride_route_points_latitude",
        ),
        CheckConstraint(
            "longitude >= -180 AND longitude <= 180",
            name="ck_ride_route_points_longitude",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )

    ride_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("rides.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    sequence_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    latitude: Mapped[Decimal] = mapped_column(
        Numeric(10, 7),
        nullable=False,
    )

    longitude: Mapped[Decimal] = mapped_column(
        Numeric(10, 7),
        nullable=False,
    )

    distance_from_origin_km: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
