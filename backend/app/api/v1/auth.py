
"""SmartRide mobile OTP authentication endpoints."""

import logging
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.schemas.user import UserResponse
from app.core.config import settings
from app.core.dependencies import get_db
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models import OTPVerification, User
from app.schemas.auth import (
    OTPRequest,
    OTPRequestResponse,
    OTPVerify,
    TokenResponse,
)


logger = logging.getLogger("smartride.auth")

router = APIRouter()

OTP_EXPIRY_SECONDS = 300
OTP_RESEND_COOLDOWN_SECONDS = 60
OTP_MAX_ATTEMPTS = 5


def _utc_datetime(value: datetime) -> datetime:
    """Normalize database datetimes to UTC-aware values."""
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


@router.post(
    "/otp/request",
    response_model=OTPRequestResponse,
    status_code=status.HTTP_200_OK,
    summary="Request mobile OTP",
)
def request_otp(
    data: OTPRequest,
    db: Session = Depends(get_db),
):
    """Generate and store an OTP for a registered active user."""

    user = (
        db.query(User)
        .filter(User.phone == data.phone)
        .first()
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active account found for this phone number",
        )

    latest_otp = (
        db.query(OTPVerification)
        .filter(
            OTPVerification.phone == data.phone,
            OTPVerification.purpose == "login",
        )
        .order_by(OTPVerification.created_at.desc())
        .first()
    )

    now = datetime.now(timezone.utc)

    if latest_otp:
        created_at = _utc_datetime(latest_otp.created_at)
        elapsed = (now - created_at).total_seconds()

        if elapsed < OTP_RESEND_COOLDOWN_SECONDS:
            remaining = int(
                OTP_RESEND_COOLDOWN_SECONDS - elapsed
            ) + 1

            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {remaining} seconds before requesting another OTP",
            )

    # Remove previous OTP records for this phone and purpose.
    (
        db.query(OTPVerification)
        .filter(
            OTPVerification.phone == data.phone,
            OTPVerification.purpose == "login",
        )
        .delete(synchronize_session=False)
    )

    otp = f"{secrets.randbelow(1_000_000):06d}"

    otp_record = OTPVerification(
        phone=data.phone,
        otp_hash=hash_password(otp),
        purpose="login",
        attempts=0,
        expires_at=now + timedelta(seconds=OTP_EXPIRY_SECONDS),
    )

    try:
        db.add(otp_record)
        db.commit()
    except Exception:
        db.rollback()
        raise

    # Development-only OTP delivery.
    # Production must use an SMS provider.
    if settings.ENVIRONMENT.lower() == "development":
        logger.warning(
            "SmartRide DEVELOPMENT OTP for %s: %s",
            data.phone,
            otp,
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="SMS delivery provider is not configured",
        )

    return OTPRequestResponse(
        message="OTP generated. Check the backend terminal in development mode.",
        expires_in_seconds=OTP_EXPIRY_SECONDS,
    )


@router.post(
    "/otp/verify",
    response_model=TokenResponse,
    summary="Verify mobile OTP and login",
)
def verify_otp(
    data: OTPVerify,
    db: Session = Depends(get_db),
):
    """Verify OTP and issue a JWT access token."""

    user = (
        db.query(User)
        .filter(User.phone == data.phone)
        .first()
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid phone number or OTP",
        )

    otp_record = (
        db.query(OTPVerification)
        .filter(
            OTPVerification.phone == data.phone,
            OTPVerification.purpose == "login",
        )
        .order_by(OTPVerification.created_at.desc())
        .with_for_update()
        .first()
    )

    if not otp_record or otp_record.verified_at is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP not found or already used. Request a new OTP.",
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Maximum OTP verification attempts exceeded",
        )

    now = datetime.now(timezone.utc)

    if _utc_datetime(otp_record.expires_at) <= now:
        db.delete(otp_record)
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP has expired. Request a new OTP.",
        )

    if not verify_password(data.otp, otp_record.otp_hash):
        otp_record.attempts += 1
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP",
        )

    otp_record.verified_at = now
    user.is_verified = True

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    access_token = create_access_token(str(user.id))

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user,
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get currently authenticated user",
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """Return the profile of the authenticated user."""
    return current_user
