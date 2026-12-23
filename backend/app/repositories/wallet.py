
"""Wallet and wallet transaction repositories."""

from sqlalchemy.orm import Session

from app.models import Wallet, WalletTransaction
from app.repositories.base import BaseRepository


class WalletRepository(BaseRepository[Wallet]):

    def __init__(self):
        super().__init__(Wallet)

    def get_by_user(self, db: Session, user_id):
        return (
            db.query(Wallet)
            .filter(Wallet.user_id == user_id)
            .first()
        )


class WalletTransactionRepository(BaseRepository[WalletTransaction]):

    def __init__(self):
        super().__init__(WalletTransaction)

    def get_by_wallet(self, db: Session, wallet_id, skip=0, limit=100):
        return (
            db.query(WalletTransaction)
            .filter(WalletTransaction.wallet_id == wallet_id)
            .order_by(WalletTransaction.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )


wallet_repository = WalletRepository()
wallet_transaction_repository = WalletTransactionRepository()
