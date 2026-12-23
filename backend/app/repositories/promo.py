"""Promo code and promo usage repositories."""

from sqlalchemy.orm import Session

from app.models import PromoCode, PromoCodeUsage
from app.repositories.base import BaseRepository


class PromoRepository(BaseRepository[PromoCode]):

    def __init__(self):
        super().__init__(PromoCode)

    def get_by_code(self, db: Session, code: str):
        return (
            db.query(PromoCode)
            .filter(PromoCode.code == code)
            .first()
        )


class PromoUsageRepository(BaseRepository[PromoCodeUsage]):

    def __init__(self):
        super().__init__(PromoCodeUsage)

    def get_by_user(self, db: Session, user_id):
        return (
            db.query(PromoCodeUsage)
            .filter(PromoCodeUsage.user_id == user_id)
            .all()
        )


promo_repository = PromoRepository()
promo_usage_repository = PromoUsageRepository()