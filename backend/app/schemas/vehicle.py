
"""SmartRide vehicle schemas."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class VehicleCreate(BaseModel):
    vehicle_type: Literal["bike", "auto", "four_wheeler"]
    registration_number: str = Field(min_length=4, max_length=30)
    manufacturer: str = Field(min_length=2, max_length=80)
    model: str = Field(min_length=1, max_length=80)
    color: str | None = None
    seat_capacity: int = Field(ge=1, le=20)


class VehicleUpdate(BaseModel):
    manufacturer: str | None = None
    model: str | None = None
    color: str | None = None
    seat_capacity: int | None = Field(default=None, ge=1, le=20)
    is_active: bool | None = None


class VehicleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    owner_id: uuid.UUID
    vehicle_type: str
    registration_number: str
    manufacturer: str
    model: str
    color: str | None
    seat_capacity: int
    is_active: bool
    created_at: datetime
