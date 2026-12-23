
"""Secure Razorpay wallet top-up service."""

import hashlib
import hmac
import uuid
from decimal import Decimal, ROUND_HALF_UP
import logging
import razorpay

logger = logging.getLogger(__name__)

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import Wallet, WalletTopUp, WalletTransaction


class WalletTopUpService:

    MIN_AMOUNT = Decimal("10.00")
    MAX_AMOUNT = Decimal("50000.00")

    def _get_razorpay_client(self):
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Razorpay is not configured",
            )

        return razorpay.Client(
            auth=(
                settings.RAZORPAY_KEY_ID,
                settings.RAZORPAY_KEY_SECRET,
            )
        )

    def _validate_amount(self, amount: Decimal) -> Decimal:
        amount = Decimal(str(amount))

        if not amount.is_finite():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid top-up amount",
            )

        if amount != amount.quantize(Decimal("0.01")):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Amount can have at most two decimal places",
            )

        if not self.MIN_AMOUNT <= amount <= self.MAX_AMOUNT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Wallet top-up must be between ₹10 and ₹50,000",
            )

        return amount

    def create_order(
        self,
        db: Session,
        user_id: uuid.UUID,
        amount: Decimal,
    ) -> WalletTopUp:

        amount = self._validate_amount(amount)

        amount_paise = int(
            (amount * Decimal("100")).quantize(
                Decimal("1"),
                rounding=ROUND_HALF_UP,
            )
        )

        top_up = WalletTopUp(
            user_id=user_id,
            amount=amount,
            currency="INR",
            payment_gateway="razorpay",
            status="pending",
        )

        try:
            db.add(top_up)
            db.flush()

            client = self._get_razorpay_client()

            order = client.order.create(
                data={
                    "amount": amount_paise,
                    "currency": "INR",
                    "receipt": str(top_up.id),
                    "notes": {
                        "top_up_id": str(top_up.id),
                        "user_id": str(user_id),
                        "purpose": "smart_ride_wallet_top_up",
                    },
                }
            )

            order_id = order.get("id")

            if not order_id:
                raise RuntimeError(
                    "Razorpay did not return an order ID"
                )

            top_up.gateway_order_id = order_id

            db.commit()
            db.refresh(top_up)

            return top_up

        except HTTPException:
            db.rollback()
            raise

        except Exception as exc:
            db.rollback()
            logger.exception(
                "Razorpay wallet order creation failed: %s",
                type(exc).__name__,
            )
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Razorpay wallet order creation failed. Check backend logs.",
            ) from exc

    def verify_payment(
        self,
        db: Session,
        *,
        top_up_id: uuid.UUID,
        razorpay_order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
        user_id: uuid.UUID,
    ) -> WalletTopUp:

        top_up = (
            db.query(WalletTopUp)
            .filter(WalletTopUp.id == top_up_id)
            .with_for_update()
            .first()
        )

        if top_up is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wallet top-up not found",
            )

        if top_up.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot verify another user's top-up",
            )

        if top_up.status == "success":
            if top_up.gateway_transaction_id == razorpay_payment_id:
                return top_up

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Wallet top-up is already completed",
            )

        if top_up.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Wallet top-up is not pending",
            )

        if (
            top_up.payment_gateway != "razorpay"
            or not top_up.gateway_order_id
            or not hmac.compare_digest(
                top_up.gateway_order_id,
                razorpay_order_id,
            )
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Razorpay order",
            )

        if not settings.RAZORPAY_KEY_SECRET:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Payment verification is not configured",
            )

        signature_message = (
            f"{razorpay_order_id}|{razorpay_payment_id}"
        )

        expected_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
            signature_message.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(
            expected_signature,
            razorpay_signature,
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Razorpay payment signature",
            )

        try:
            client = self._get_razorpay_client()

            gateway_payment = client.payment.fetch(
                razorpay_payment_id
            )

        except Exception:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Unable to verify payment with Razorpay",
            )

        expected_paise = int(
            (top_up.amount * Decimal("100")).quantize(
                Decimal("1"),
                rounding=ROUND_HALF_UP,
            )
        )

        if gateway_payment.get("order_id") != razorpay_order_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment order mismatch",
            )

        if gateway_payment.get("amount") != expected_paise:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment amount mismatch",
            )

        if gateway_payment.get("currency") != "INR":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment currency mismatch",
            )

        if gateway_payment.get("status") != "captured":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment has not been captured yet",
            )

        duplicate = (
            db.query(WalletTopUp)
            .filter(
                WalletTopUp.gateway_transaction_id
                == razorpay_payment_id
            )
            .first()
        )

        if duplicate and duplicate.id != top_up.id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This payment is already linked to another top-up",
            )

        try:
            wallet = (
                db.query(Wallet)
                .filter(Wallet.user_id == user_id)
                .with_for_update()
                .first()
            )

            if wallet is None:
                wallet = Wallet(user_id=user_id)
                db.add(wallet)
                db.flush()

            if wallet.status != "active":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Wallet is not active",
                )

            wallet.balance += top_up.amount
            wallet.total_credited += top_up.amount

            transaction = WalletTransaction(
                wallet_id=wallet.id,
                payment_id=None,
                transaction_type="credit",
                amount=top_up.amount,
                balance_after=wallet.balance,
                reference=str(top_up.id),
                description="Wallet top-up via Razorpay",
                status="completed",
            )

            db.add(transaction)

            top_up.gateway_transaction_id = razorpay_payment_id
            top_up.status = "success"

            db.commit()
            db.refresh(top_up)

            return top_up

        except Exception:
            db.rollback()
            raise


wallet_top_up_service = WalletTopUpService()
