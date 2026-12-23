
"""SmartRide payment API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    RazorpayOrderResponse,
    RazorpayVerifyRequest,
    RazorpayVerifyResponse,
)
from app.services.payment_service import payment_service

router = APIRouter()


@router.post(
    "/",
    response_model=RazorpayOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment(
    payload: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    payment = payment_service.create_payment(
        db,
        booking_id=payload.booking_id,
        passenger=current_user,
        payment_method=payload.payment_method,
    )

    return RazorpayOrderResponse(
        payment_id=payment.id,
        booking_id=payment.booking_id,
        amount=payment.amount,
        currency="INR",
        razorpay_key_id=settings.RAZORPAY_KEY_ID,
        razorpay_order_id=payment.gateway_order_id,
        status=payment.status,
    )

@router.post(
    "/verify",
    response_model=RazorpayVerifyResponse,
)
def verify_payment(
    payload: RazorpayVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    payment = payment_service.verify_payment(
        db,
        payment_id=payload.payment_id,
        razorpay_order_id=payload.razorpay_order_id,
        razorpay_payment_id=payload.razorpay_payment_id,
        razorpay_signature=payload.razorpay_signature,
        passenger=current_user,
    )

    return RazorpayVerifyResponse(
        payment_id=payment.id,
        booking_id=payment.booking_id,
        status=payment.status,
        message="Payment verified successfully",
    )

@router.get("/my", response_model=list[PaymentResponse])
def get_my_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return payment_service.get_passenger_payments(
        db,
        current_user,
    )


@router.get("/{payment_id}", response_model=PaymentResponse)
def get_payment(
    payment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return payment_service.get_payment(
        db,
        payment_id,
        current_user,
    )
