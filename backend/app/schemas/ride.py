
"""SmartRide ride and route schemas."""

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class RoutePointCreate(BaseModel):
    sequence_number: int = Field(ge=0)
    latitude: Decimal = Field(ge=-90, le=90)
    longitude: Decimal = Field(ge=-180, le=180)
    distance_from_origin_km: Decimal = Field(ge=0)


class RoutePointResponse(RoutePointCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    ride_id: uuid.UUID
    created_at: datetime


class RideCreate(BaseModel):
    vehicle_id: uuid.UUID
    origin: str = Field(min_length=2, max_length=255)
    destination: str = Field(min_length=2, max_length=255)
    origin_latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    origin_longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    destination_latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    destination_longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    departure_time: datetime
    total_seats: int = Field(ge=1)
    distance_km: Decimal = Field(gt=0)
    base_fare: Decimal = Field(ge=0)
    recurrence_type: Literal["once", "daily", "weekly"] = "once"
    route_description: str | None = None
    route_points: list[RoutePointCreate] = Field(default_factory=list)


class RideUpdate(BaseModel):
    departure_time: datetime | None = None
    available_seats: int | None = Field(default=None, ge=0)
    status: str | None = None
    route_description: str | None = None


class RideResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    rider_id: uuid.UUID
    vehicle_id: uuid.UUID
    origin: str
    destination: str
    departure_time: datetime
    total_seats: int
    available_seats: int
    distance_km: Decimal
    base_fare: Decimal
    status: str
    recurrence_type: str
    created_at: datetime


class RideSearchResponse(RideResponse):
    rider_name: str
    vehicle_type: str
    vehicle_manufacturer: str
    vehicle_model: str
    vehicle_seat_capacity: int
