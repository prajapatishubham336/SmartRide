
"""SmartRide passenger booking schemas."""

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class BookingCreate(BaseModel):
    ride_id: uuid.UUID
    pickup_location: str = Field(min_length=2, max_length=255)
    drop_location: str = Field(min_length=2, max_length=255)
    pickup_latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    pickup_longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    drop_latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    drop_longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    passenger_count: int = Field(default=1, ge=1)
    total_fare: Decimal = Field(ge=0)


class BookingStatusUpdate(BaseModel):
    status: str


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    ride_id: uuid.UUID
    passenger_id: uuid.UUID
    pickup_location: str
    drop_location: str
    passenger_count: int
    total_fare: Decimal
    status: str
    payment_status: str
    booking_reference: str
    requested_at: datetime
    rider_name: str | None = None
    vehicle_type: str | None = None
    vehicle_manufacturer: str | None = None
    vehicle_model: str | None = None
    departure_time: datetime | None = None