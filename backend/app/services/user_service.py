"""SmartRide user business logic."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import User
from app.repositories import user_repository
from app.schemas.user import UserCreate, UserUpdate


class UserService:

    def get_user(self, db: Session, user_id):
        user = user_repository.get(db, user_id)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        return user

    def register_user(self, db: Session, data: UserCreate):
        if data.phone:
            existing = user_repository.get_by_phone(db, data.phone)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number is already registered",
                )

        if data.email:
            existing = user_repository.get_by_email(db, data.email)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email is already registered",
                )

        user_data = data.model_dump(exclude_unset=True)
        return user_repository.create(db, user_data)

    def update_user(self, db: Session, user_id, data: UserUpdate):
        user = self.get_user(db, user_id)
        update_data = data.model_dump(exclude_unset=True, exclude_none=True)

        if "phone" in update_data:
            existing = user_repository.get_by_phone(db, update_data["phone"])
            if existing and existing.id != user.id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number is already registered",
                )

        if "email" in update_data:
            existing = user_repository.get_by_email(db, update_data["email"])
            if existing and existing.id != user.id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email is already registered",
                )

        return user_repository.update(db, user, update_data)

    def list_users(self, db: Session, skip: int = 0, limit: int = 100):
        return user_repository.get_multi(db, skip=skip, limit=limit)


user_service = UserService()