
"""SmartRide wallet API endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import User
from app.schemas.payment import (
    WalletResponse,
    WalletTransactionResponse,
    WalletTopUpCreate,
    WalletTopUpOrderResponse,
    WalletTopUpVerifyRequest,
    WalletTopUpVerifyResponse,
)
from app.services.wallet_service import wallet_service
from app.services.wallet_top_up_service import wallet_top_up_service

router = APIRouter()


@router.get("/", response_model=WalletResponse)
def get_my_wallet(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return wallet_service.get_balance(db, current_user)


@router.get(
    "/transactions",
    response_model=list[WalletTransactionResponse],
)
def get_my_wallet_transactions(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return wallet_service.get_transactions(
        db,
        current_user,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/top-ups",
    response_model=WalletTopUpOrderResponse,
)
def create_wallet_top_up(
    payload: WalletTopUpCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    top_up = wallet_top_up_service.create_order(
        db,
        user_id=current_user.id,
        amount=payload.amount,
    )

    return WalletTopUpOrderResponse(
        top_up_id=top_up.id,
        amount=top_up.amount,
        currency=top_up.currency,
        razorpay_key_id=settings.RAZORPAY_KEY_ID,
        razorpay_order_id=top_up.gateway_order_id,
        status=top_up.status,
    )


@router.post(
    "/top-ups/verify",
    response_model=WalletTopUpVerifyResponse,
)
def verify_wallet_top_up(
    payload: WalletTopUpVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    top_up = wallet_top_up_service.verify_payment(
        db,
        top_up_id=payload.top_up_id,
        razorpay_order_id=payload.razorpay_order_id,
        razorpay_payment_id=payload.razorpay_payment_id,
        razorpay_signature=payload.razorpay_signature,
        user_id=current_user.id,
    )

    wallet = wallet_service.get_balance(db, current_user)

    return WalletTopUpVerifyResponse(
        top_up_id=top_up.id,
        status=top_up.status,
        message="Wallet top-up successful",
        wallet_balance=wallet.balance,
    )
