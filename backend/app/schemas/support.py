
"""SmartRide customer support schemas."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SupportTicketCreate(BaseModel):
    ride_id: uuid.UUID | None = None
    booking_id: uuid.UUID | None = None
    category: str = Field(min_length=2, max_length=50)
    subject: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    priority: Literal["low", "normal", "high", "urgent"] = "normal"


class SupportTicketUpdate(BaseModel):
    status: str
    admin_response: str | None = None


class SupportTicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    ride_id: uuid.UUID | None
    booking_id: uuid.UUID | None
    ticket_number: str
    category: str
    subject: str
    description: str
    priority: str
    status: str
    admin_response: str | None
    resolved_at: datetime | None
    created_at: datetime
