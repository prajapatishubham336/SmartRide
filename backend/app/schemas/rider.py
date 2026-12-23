
"""SmartRide rider profile and document schemas."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RiderProfileCreate(BaseModel):
    license_number: str | None = Field(default=None, max_length=50)


class RiderProfileUpdate(BaseModel):
    is_available: bool | None = None


class RiderProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    license_number: str | None
    license_verified: bool
    verification_status: str
    rating: float
    total_rides: int
    is_available: bool
    created_at: datetime


class RiderDocumentCreate(BaseModel):
    document_type: str = Field(min_length=2, max_length=40)
    document_number: str | None = Field(default=None, max_length=100)
    file_url: str = Field(min_length=1)


class RiderDocumentStatusUpdate(BaseModel):
    verification_status: str
    rejection_reason: str | None = None


class RiderDocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    rider_id: uuid.UUID
    document_type: str
    document_number: str | None
    file_url: str
    verification_status: str
    rejection_reason: str | None
    verified_at: datetime | None
    created_at: datetime
