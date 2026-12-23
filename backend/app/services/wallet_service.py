
"""SmartRide wallet service."""

import uuid
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import User, Wallet, WalletTransaction
from app.repositories.wallet import (
    wallet_repository,
    wallet_transaction_repository,
)


class WalletService:

    def get_or_create_wallet(
        self,
        db: Session,
        user: User,
    ) -> Wallet:
        wallet = wallet_repository.get_by_user(db, user.id)

        if wallet:
            return wallet

        wallet = Wallet(user_id=user.id)

        try:
            db.add(wallet)
            db.commit()
            db.refresh(wallet)
            return wallet
        except Exception:
            db.rollback()
            wallet = wallet_repository.get_by_user(db, user.id)
            if wallet:
                return wallet
            raise

    def get_balance(self, db: Session, user: User) -> Wallet:
        return self.get_or_create_wallet(db, user)

    def get_transactions(
        self,
        db: Session,
        user: User,
        skip: int = 0,
        limit: int = 100,
    ) -> list[WalletTransaction]:

        wallet = wallet_repository.get_by_user(db, user.id)

        if wallet is None:
            return []

        return wallet_transaction_repository.get_by_wallet(
            db,
            wallet.id,
            skip=skip,
            limit=limit,
        )

    def credit_wallet(
        self,
        db: Session,
        user_id: uuid.UUID,
        amount: Decimal,
        *,
        reference: str | None = None,
        description: str | None = None,
        payment_id: uuid.UUID | None = None,
    ) -> Wallet:

        amount = Decimal(str(amount))

        if amount <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Credit amount must be greater than zero",
            )

        try:
            wallet = (
                db.query(Wallet)
                .filter(Wallet.user_id == user_id)
                .with_for_update()
                .first()
            )

            if wallet is None:
                wallet = Wallet(user_id=user_id)
                db.add(wallet)
                db.flush()

            if wallet.status != "active":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Wallet is not active",
                )

            wallet.balance += amount
            wallet.total_credited += amount

            transaction = WalletTransaction(
                wallet_id=wallet.id,
                payment_id=payment_id,
                transaction_type="credit",
                amount=amount,
                balance_after=wallet.balance,
                reference=reference,
                description=description,
                status="completed",
            )

            db.add(transaction)
            db.commit()
            db.refresh(wallet)
            return wallet

        except Exception:
            db.rollback()
            raise


wallet_service = WalletService()
