"""SmartRide health check endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from redis import Redis
from redis.exceptions import RedisError

from app.db.session import get_db
from app.core.config import settings


router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    return {
        "status": "success",
        "application": settings.PROJECT_NAME,
        "message": "SmartRide API is running",
    }


@router.get("/health/database")
def database_health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
        }

    except Exception:
        return {
            "status": "unhealthy",
            "database": "disconnected",
        }


@router.get("/health/redis")
def redis_health():
    client = None

    try:
        client = Redis.from_url(
            settings.REDIS_URL,
            socket_connect_timeout=2,
        )

        client.ping()

        return {
            "status": "healthy",
            "redis": "connected",
        }

    except RedisError:
        return {
            "status": "unhealthy",
            "redis": "disconnected",
        }

    finally:
        if client is not None:
            client.close()