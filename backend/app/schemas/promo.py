
"""SmartRide promotional code schemas."""

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PromoCodeCreate(BaseModel):
    code: str = Field(min_length=3, max_length=50)
    description: str | None = None
    discount_type: Literal["percentage", "fixed"]
    discount_value: Decimal = Field(gt=0)
    max_discount: Decimal | None = Field(default=None, gt=0)
    minimum_booking_amount: Decimal = Field(default=0, ge=0)
    usage_limit: int | None = Field(default=None, ge=1)
    valid_from: datetime
    valid_until: datetime


class PromoCodeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    code: str
    description: str | None
    discount_type: str
    discount_value: Decimal
    max_discount: Decimal | None
    minimum_booking_amount: Decimal
    usage_limit: int | None
    usage_count: int
    valid_from: datetime
    valid_until: datetime
    is_active: bool


class PromoCodeUsageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    promo_code_id: uuid.UUID
    booking_id: uuid.UUID
    user_id: uuid.UUID
    discount_amount: Decimal
    used_at: datetime
