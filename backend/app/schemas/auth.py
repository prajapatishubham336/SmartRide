
"""SmartRide authentication schemas."""

from pydantic import BaseModel, Field

from app.schemas.user import UserResponse


class OTPRequest(BaseModel):
    phone: str = Field(
        min_length=10,
        max_length=16,
        pattern=r"^\+?[0-9]{10,15}$",
    )


class OTPVerify(BaseModel):
    phone: str = Field(
        min_length=10,
        max_length=16,
        pattern=r"^\+?[0-9]{10,15}$",
    )
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^[0-9]{6}$",
    )


class OTPRequestResponse(BaseModel):
    message: str
    expires_in_seconds: int


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse
