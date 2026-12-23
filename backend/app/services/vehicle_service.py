"""SmartRide vehicle business logic."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import User
from app.repositories import user_repository, vehicle_repository
from app.schemas.vehicle import VehicleCreate, VehicleUpdate


class VehicleService:

    def register_vehicle(
        self,
        db: Session,
        owner_id,
        data: VehicleCreate,
    ):
        owner = user_repository.get(db, owner_id)

        if not owner or not owner.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active vehicle owner not found",
            )

        if owner.role != "rider":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only registered riders can add vehicles",
            )

        existing = vehicle_repository.get_by_registration(
            db,
            data.registration_number,
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Vehicle registration number already exists",
            )

        vehicle_data = data.model_dump(exclude_unset=True)
        vehicle_data["owner_id"] = owner_id

        return vehicle_repository.create(db, vehicle_data)

    def get_vehicle(self, db: Session, vehicle_id):
        vehicle = vehicle_repository.get(db, vehicle_id)

        if not vehicle:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vehicle not found",
            )

        return vehicle

    def get_owner_vehicles(self, db: Session, owner_id):
        owner = user_repository.get(db, owner_id)

        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vehicle owner not found",
            )

        return vehicle_repository.get_by_owner(db, owner_id)

    def update_vehicle(
        self,
        db: Session,
        vehicle_id,
        owner_id,
        data: VehicleUpdate,
    ):
        vehicle = self.get_vehicle(db, vehicle_id)

        if vehicle.owner_id != owner_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot update another rider's vehicle",
            )

        update_data = data.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

        if "registration_number" in update_data:
            existing = vehicle_repository.get_by_registration(
                db,
                update_data["registration_number"],
            )

            if existing and existing.id != vehicle.id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Vehicle registration number already exists",
                )

        return vehicle_repository.update(db, vehicle, update_data)

    def deactivate_vehicle(self, db: Session, vehicle_id, owner_id):
        vehicle = self.get_vehicle(db, vehicle_id)

        if vehicle.owner_id != owner_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot deactivate another rider's vehicle",
            )

        return vehicle_repository.update(
            db,
            vehicle,
            {"is_active": False},
        )


vehicle_service = VehicleService()