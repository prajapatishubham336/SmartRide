
"""Import all models for SQLAlchemy and Alembic."""

from app.db.session import Base

from app.models import (
    User,
    Vehicle,
    Ride,
    Booking,
    RideRoutePoint,
    RiderProfile,
    Payment,
    Wallet,
    WalletTransaction,
    Notification,
    Review,
    SOSAlert,
    SupportTicket,
    PromoCode,
    RiderDocument,
    RideTrackingPoint,
    PromoCodeUsage,
    AdminAuditLog,
    OTPVerification,
    WalletTopUp,
)

__all__ = [
    "Base",
    "User",
    "Vehicle",
    "Ride",
    "Booking",
    "RideRoutePoint",
    "RiderProfile",
    "Payment",
    "Wallet",
    "WalletTransaction",
    "Notification",
    "Review",
    "SOSAlert",
    "SupportTicket",
    "PromoCode",
    "RiderDocument",
    "RideTrackingPoint",
    "PromoCodeUsage",
    "AdminAuditLog",
    "OTPVerification",
    "WalletTopUp",
]
