"""SmartRide repository exports."""

from app.repositories.user import user_repository
from app.repositories.vehicle import vehicle_repository
from app.repositories.ride import ride_repository
from app.repositories.booking import booking_repository
from app.repositories.rider import (
    rider_repository,
    rider_document_repository,
)
from app.repositories.payment import payment_repository
from app.repositories.wallet import (
    wallet_repository,
    wallet_transaction_repository,
)
from app.repositories.notification import notification_repository
from app.repositories.review import review_repository
from app.repositories.support import support_repository
from app.repositories.promo import (
    promo_repository,
    promo_usage_repository,
)
from app.repositories.safety import safety_repository
from app.repositories.tracking import tracking_repository
from app.repositories.admin import admin_repository

__all__ = [
    "user_repository",
    "vehicle_repository",
    "ride_repository",
    "booking_repository",
    "rider_repository",
    "rider_document_repository",
    "payment_repository",
    "wallet_repository",
    "wallet_transaction_repository",
    "notification_repository",
    "review_repository",
    "support_repository",
    "promo_repository",
    "promo_usage_repository",
    "safety_repository",
    "tracking_repository",
    "admin_repository",
]