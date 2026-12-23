
"""SmartRide Razorpay payment service."""

import hashlib
import hmac
import uuid
from decimal import Decimal, ROUND_HALF_UP

import razorpay
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import Booking, Payment, User
from app.repositories.payment import payment_repository


class PaymentService:

    def _get_razorpay_client(self):
        """Create Razorpay client."""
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

    def create_payment(
        self,
        db: Session,
        *,
        booking_id: uuid.UUID,
        passenger: User,
        payment_method: str = "online",
    ) -> Payment:

        if payment_method != "online":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only online payments are currently supported",
            )

        booking = (
            db.query(Booking)
            .filter(Booking.id == booking_id)
            .with_for_update()
            .first()
        )

        if booking is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        if booking.passenger_id != passenger.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot pay for another passenger's booking",
            )

        if booking.status != "confirmed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only confirmed bookings can be paid",
            )

        if booking.payment_status == "paid":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Booking is already paid",
            )

        existing_payments = payment_repository.get_by_booking(
            db,
            booking.id,
        )

        successful = next(
            (p for p in existing_payments if p.status == "success"),
            None,
        )

        if successful:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A successful payment already exists",
            )

        pending = next(
            (
                p for p in existing_payments
                if p.status == "pending"
                and p.gateway_order_id
                and p.payment_gateway == "razorpay"
            ),
            None,
        )

        if pending:
            return pending

        amount = Decimal(str(booking.total_fare)).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )

        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment amount must be greater than zero",
            )

        amount_paise = int(
            (amount * Decimal("100")).quantize(
                Decimal("1"),
                rounding=ROUND_HALF_UP,
            )
        )

        payment = Payment(
            booking_id=booking.id,
            passenger_id=passenger.id,
            amount=amount,
            payment_method="online",
            payment_gateway="razorpay",
            status="pending",
        )

        try:
            db.add(payment)
            db.flush()

            client = self._get_razorpay_client()

            order = client.order.create(
                data={
                    "amount": amount_paise,
                    "currency": "INR",
                    "receipt": str(payment.id),
                    "notes": {
                        "booking_id": str(booking.id),
                        "payment_id": str(payment.id),
                    },
                }
            )

            order_id = order.get("id")

            if not order_id:
                raise RuntimeError(
                    "Razorpay did not return an order ID"
                )

            payment.gateway_order_id = order_id

            db.commit()
            db.refresh(payment)

            return payment

        except HTTPException:
            db.rollback()
            raise

        except Exception as exc:
            db.rollback()

            print("ERROR TYPE:", type(exc).__name__)
            print("ERROR DETAILS:", repr(exc))
            print("ERROR ARGS:", getattr(exc, "args", None))
            print("ERROR STATUS:", getattr(exc, "http_status_code", None))
            print("ERROR RESPONSE:", getattr(exc, "response", None))

            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Razorpay order creation failed",
            )

    def verify_payment(
        self,
        db: Session,
        *,
        payment_id: uuid.UUID,
        razorpay_order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
        passenger: User,
    ) -> Payment:

        payment = (
            db.query(Payment)
            .filter(Payment.id == payment_id)
            .with_for_update()
            .first()
        )

        if payment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Payment not found",
            )

        if payment.passenger_id != passenger.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot verify another passenger's payment",
            )

        if payment.status == "success":
            if payment.gateway_transaction_id == razorpay_payment_id:
                return payment

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Payment has already been completed",
            )

        if payment.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment is not pending",
            )

        if payment.payment_gateway != "razorpay":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid payment gateway",
            )

        if not payment.gateway_order_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Razorpay order ID is missing",
            )

        if not hmac.compare_digest(
            payment.gateway_order_id,
            razorpay_order_id,
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Razorpay order ID mismatch",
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

        existing_transaction = payment_repository.get_by_transaction_id(
            db,
            razorpay_payment_id,
        )

        if (
            existing_transaction
            and existing_transaction.id != payment.id
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This Razorpay payment is already linked to another record",
            )

        booking = (
            db.query(Booking)
            .filter(Booking.id == payment.booking_id)
            .with_for_update()
            .first()
        )

        if booking is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        if booking.passenger_id != passenger.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Booking ownership verification failed",
            )

        if booking.payment_status == "paid":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Booking is already marked as paid",
            )

        try:
            payment.gateway_transaction_id = razorpay_payment_id
            payment.status = "success"
            booking.payment_status = "paid"

            db.commit()
            db.refresh(payment)

            return payment

        except Exception:
            db.rollback()
            raise

    def get_payment(
        self,
        db: Session,
        payment_id: uuid.UUID,
        passenger: User,
    ) -> Payment:

        payment = payment_repository.get(db, payment_id)

        if payment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Payment not found",
            )

        if payment.passenger_id != passenger.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot view another passenger's payment",
            )

        return payment

    def get_passenger_payments(
        self,
        db: Session,
        passenger: User,
    ) -> list[Payment]:

        return payment_repository.get_by_passenger(
            db,
            passenger.id,
        )


payment_service = PaymentService()
