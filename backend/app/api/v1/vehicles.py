"""SmartRide vehicle management API endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models import User
from app.schemas.vehicle import (
    VehicleCreate,
    VehicleResponse,
    VehicleUpdate,
)
from app.services.vehicle_service import vehicle_service

router = APIRouter()


def require_rider(current_user: User) -> None:
    if current_user.role != "rider":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only registered riders can manage vehicles",
        )


@router.post(
    "/",
    response_model=VehicleResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new vehicle",
)
def register_vehicle(
    data: VehicleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_rider(current_user)

    return vehicle_service.register_vehicle(
        db=db,
        owner_id=current_user.id,
        data=data,
    )


@router.get(
    "/my",
    response_model=list[VehicleResponse],
    summary="Get my registered vehicles",
)
def get_my_vehicles(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_rider(current_user)

    return vehicle_service.get_owner_vehicles(
        db=db,
        owner_id=current_user.id,
    )


@router.patch(
    "/{vehicle_id}",
    response_model=VehicleResponse,
    summary="Update my vehicle",
)
def update_vehicle(
    vehicle_id: uuid.UUID,
    data: VehicleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return vehicle_service.update_vehicle(
        db=db,
        vehicle_id=vehicle_id,
        owner_id=current_user.id,
        data=data,
    )


@router.delete(
    "/{vehicle_id}",
    response_model=VehicleResponse,
    summary="Deactivate my vehicle",
)
def deactivate_vehicle(
    vehicle_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return vehicle_service.deactivate_vehicle(
        db=db,
        vehicle_id=vehicle_id,
        owner_id=current_user.id,
    )