
"""SmartRide ride management API endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.ride import RideCreate, RideUpdate, RideResponse
from app.services.ride_service import ride_service
from datetime import date
from app.schemas.ride import RideSearchResponse

router = APIRouter()


def require_rider(current_user: User):
    """Allow only rider accounts to manage rides."""
    if current_user.role != "rider":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only riders can manage rides.",
        )


@router.post(
    "/",
    response_model=RideResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ride(
    ride_data: RideCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new scheduled ride."""
    require_rider(current_user)

    return ride_service.create_ride(
        db=db,
        rider_id=current_user.id,
        data=ride_data,
    )


@router.get(
    "/my",
    response_model=list[RideResponse],
)
def get_my_rides(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get rides posted by the logged-in rider."""
    require_rider(current_user)

    return ride_service.get_rider_rides(
        db=db,
        rider_id=current_user.id,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/search",
    response_model=list[RideSearchResponse],
)
def search_rides(
    origin: str | None = Query(default=None, min_length=2, max_length=255),
    destination: str | None = Query(default=None, min_length=2, max_length=255),
    pickup_latitude: float | None = Query(default=None, ge=-90, le=90),
    pickup_longitude: float | None = Query(default=None, ge=-180, le=180),
    drop_latitude: float | None = Query(default=None, ge=-90, le=90),
    drop_longitude: float | None = Query(default=None, ge=-180, le=180),
    departure_date: date | None = None,
    vehicle_type: str | None = Query(
        default=None,
        pattern="^(bike|auto|four_wheeler)$",
    ),
    passenger_count: int = Query(default=1, ge=1, le=20),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search available scheduled rides for passengers."""

    if current_user.role != "passenger":
        raise HTTPException(
            status_code=403,
            detail="Only passengers can search for rides.",
        )

    return ride_service.search_rides(
        db=db,
        origin=origin,
        destination=destination,
        pickup_latitude=pickup_latitude,
        pickup_longitude=pickup_longitude,
        drop_latitude=drop_latitude,
        drop_longitude=drop_longitude,
        departure_date=departure_date,
        vehicle_type=vehicle_type,
        passenger_count=passenger_count,
        skip=skip,
        limit=limit,
    )



@router.get(
    "/{ride_id}",
    response_model=RideResponse,
)
def get_ride(
    ride_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get ride details."""
    return ride_service.get_ride(
        db=db,
        ride_id=ride_id,
    )


@router.patch(
    "/{ride_id}",
    response_model=RideResponse,
)
def update_ride(
    ride_id: uuid.UUID,
    ride_data: RideUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a scheduled ride."""
    require_rider(current_user)

    return ride_service.update_ride(
        db=db,
        rider_id=current_user.id,
        ride_id=ride_id,
        data=ride_data,
    )


@router.post(
    "/{ride_id}/start",
    response_model=RideResponse,
)
def start_ride(
    ride_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Start a scheduled ride."""
    require_rider(current_user)

    return ride_service.start_ride(
        db=db,
        rider_id=current_user.id,
        ride_id=ride_id,
    )


@router.post(
    "/{ride_id}/complete",
    response_model=RideResponse,
)
def complete_ride(
    ride_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Complete an active ride."""
    require_rider(current_user)

    return ride_service.complete_ride(
        db=db,
        rider_id=current_user.id,
        ride_id=ride_id,
    )


@router.post(
    "/{ride_id}/cancel",
    response_model=RideResponse,
)
def cancel_ride(
    ride_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel a scheduled ride."""
    require_rider(current_user)

    return ride_service.cancel_ride(
        db=db,
        rider_id=current_user.id,
        ride_id=ride_id,
    )
