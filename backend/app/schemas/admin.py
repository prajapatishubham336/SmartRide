
"""SmartRide admin, tracking and OTP schemas."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RideTrackingPointCreate(BaseModel):
    ride_id: uuid.UUID
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    speed_kmh: float | None = Field(default=None, ge=0)


class RideTrackingPointResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    ride_id: uuid.UUID
    rider_id: uuid.UUID
    latitude: float
    longitude: float
    speed_kmh: float | None
    recorded_at: datetime


class AdminAuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    admin_id: uuid.UUID
    action: str
    entity_type: str
    entity_id: str | None
    details: dict | None
    ip_address: str | None
    created_at: datetime


class OTPRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    purpose: str = "login"


class OTPVerify(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    otp: str = Field(min_length=4, max_length=8)
    purpose: str = "login"


class OTPVerificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    phone: str
    purpose: str
    attempts: int
    expires_at: datetime
    verified_at: datetime | None
    created_at: datetime
