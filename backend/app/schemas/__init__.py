"""SmartRide Pydantic schemas."""

from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleResponse
from app.schemas.ride import (
    RideCreate,
    RideUpdate,
    RideResponse,
    RoutePointCreate,
    RoutePointResponse,
)
from app.schemas.booking import (
    BookingCreate,
    BookingStatusUpdate,
    BookingResponse,
)
from app.schemas.rider import (
    RiderProfileCreate,
    RiderProfileUpdate,
    RiderProfileResponse,
    RiderDocumentCreate,
    RiderDocumentStatusUpdate,
    RiderDocumentResponse,
)
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    WalletResponse,
    WalletTransactionResponse,
)
from app.schemas.communication import (
    NotificationCreate,
    NotificationResponse,
    ReviewCreate,
    ReviewResponse,
    SOSAlertCreate,
    SOSAlertResponse,
)
from app.schemas.support import (
    SupportTicketCreate,
    SupportTicketUpdate,
    SupportTicketResponse,
)
from app.schemas.promo import (
    PromoCodeCreate,
    PromoCodeResponse,
    PromoCodeUsageResponse,
)
from app.schemas.admin import (
    RideTrackingPointCreate,
    RideTrackingPointResponse,
    AdminAuditLogResponse,
    OTPRequest,
    OTPVerify,
    OTPVerificationResponse,
)

from app.schemas.auth import (
    OTPRequest as AuthOTPRequest,
    OTPVerify as AuthOTPVerify,
    OTPRequestResponse,
    TokenResponse,
)

__all__ = [name for name in globals() if not name.startswith("_")]
