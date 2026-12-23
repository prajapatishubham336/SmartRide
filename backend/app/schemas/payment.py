
"""SmartRide payment and wallet schemas."""

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class RazorpayVerifyRequest(BaseModel):
    payment_id: uuid.UUID
    razorpay_order_id: str = Field(min_length=1, max_length=150)
    razorpay_payment_id: str = Field(min_length=1, max_length=150)
    razorpay_signature: str = Field(min_length=1, max_length=256)


class RazorpayVerifyResponse(BaseModel):
    payment_id: uuid.UUID
    booking_id: uuid.UUID
    status: str
    message: str


class PaymentCreate(BaseModel):
    booking_id: uuid.UUID
    payment_method: str = Field(
        default="online",
        min_length=2,
        max_length=30,
    )


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    booking_id: uuid.UUID
    passenger_id: uuid.UUID
    amount: Decimal
    payment_method: str
    payment_gateway: str | None
    gateway_order_id: str | None
    gateway_transaction_id: str | None
    status: str
    created_at: datetime


class RazorpayOrderResponse(BaseModel):
    payment_id: uuid.UUID
    booking_id: uuid.UUID
    amount: Decimal
    currency: str
    razorpay_key_id: str
    razorpay_order_id: str
    status: str


class WalletResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    balance: Decimal
    total_credited: Decimal
    total_debited: Decimal
    currency: str
    status: str
    created_at: datetime


class WalletTransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    transaction_type: str
    amount: Decimal
    balance_after: Decimal
    reference: str | None
    description: str | None
    status: str
    created_at: datetime


# Wallet top-up schemas

class WalletTopUpCreate(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2,
    )


class WalletTopUpOrderResponse(BaseModel):
    top_up_id: uuid.UUID
    amount: Decimal
    currency: str
    razorpay_key_id: str
    razorpay_order_id: str
    status: str


class WalletTopUpVerifyRequest(BaseModel):
    top_up_id: uuid.UUID
    razorpay_order_id: str = Field(min_length=1, max_length=150)
    razorpay_payment_id: str = Field(min_length=1, max_length=150)
    razorpay_signature: str = Field(min_length=1, max_length=256)


class WalletTopUpVerifyResponse(BaseModel):
    top_up_id: uuid.UUID
    status: str
    message: str
    wallet_balance: Decimal
