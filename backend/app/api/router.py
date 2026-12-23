
"""SmartRide API router configuration."""

from fastapi import APIRouter

from app.api.v1.health import router as health_router
from app.api.v1.users import router as users_router
from app.api.v1.auth import router as auth_router
from app.api.v1.vehicles import router as vehicles_router
from app.api.v1.rides import router as rides_router
from app.api.v1.bookings import router as bookings_router
from app.api.v1.payments import router as payments_router
from app.api.v1.wallet import router as wallet_router

api_router = APIRouter()

api_router.include_router(health_router, tags=["Health"])
api_router.include_router(users_router, prefix="/users", tags=["Users"])
api_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
api_router.include_router(vehicles_router, prefix="/vehicles", tags=["Vehicles"])
api_router.include_router(rides_router, prefix="/rides", tags=["Rides"])
api_router.include_router(bookings_router, prefix="/bookings", tags=["Bookings"])
api_router.include_router(payments_router, prefix="/payments", tags=["Payments"])
api_router.include_router(wallet_router, prefix="/wallet", tags=["Wallet"])
