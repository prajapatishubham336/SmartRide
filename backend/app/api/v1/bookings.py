"""SmartRide passenger booking API routes."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import Ride
from app.schemas.booking import BookingCreate, BookingResponse
from app.services.booking_service import booking_service
from app.models import Booking, Ride, User, Vehicle

router = APIRouter()


@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a booking as a passenger."""
    return booking_service.create_booking(db, current_user.id, data)


@router.get("/my", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get enriched bookings belonging to the logged-in passenger."""

    if current_user.role != "passenger":
        raise HTTPException(
            status_code=403,
            detail="Only passengers can view their bookings",
        )

    rows = (
        db.query(
            Booking,
            User.full_name,
            Vehicle.vehicle_type,
            Vehicle.manufacturer,
            Vehicle.model,
            Ride.departure_time,
        )
        .join(Ride, Booking.ride_id == Ride.id)
        .join(User, Ride.rider_id == User.id)
        .join(Vehicle, Ride.vehicle_id == Vehicle.id)
        .filter(Booking.passenger_id == current_user.id)
        .order_by(Booking.requested_at.desc())
        .all()
    )

    results = []

    for booking, rider_name, vehicle_type, manufacturer, model, departure_time in rows:
        item = {
            "id": booking.id,
            "ride_id": booking.ride_id,
            "passenger_id": booking.passenger_id,
            "pickup_location": booking.pickup_location,
            "drop_location": booking.drop_location,
            "passenger_count": booking.passenger_count,
            "total_fare": booking.total_fare,
            "status": booking.status,
            "payment_status": booking.payment_status,
            "booking_reference": booking.booking_reference,
            "requested_at": booking.requested_at,
            "rider_name": rider_name,
            "vehicle_type": vehicle_type,
            "vehicle_manufacturer": manufacturer,
            "vehicle_model": model,
            "departure_time": departure_time,
        }
        results.append(item)

    return results


@router.get("/ride/{ride_id}", response_model=list[BookingResponse])
def get_ride_bookings(
    ride_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get bookings for a ride owned by the logged-in rider."""
    if current_user.role != "rider":
        raise HTTPException(
            status_code=403,
            detail="Only riders can view ride bookings",
        )

    return booking_service.get_ride_bookings(
        db, ride_id, current_user.id
    )


@router.post("/{booking_id}/accept", response_model=BookingResponse)
def accept_booking(
    booking_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Accept a passenger booking as the ride owner."""
    if current_user.role != "rider":
        raise HTTPException(
            status_code=403,
            detail="Only riders can accept bookings",
        )

    return booking_service.accept_booking(
        db, booking_id, current_user.id
    )


@router.post("/{booking_id}/reject", response_model=BookingResponse)
def reject_booking(
    booking_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Reject a passenger booking as the ride owner."""
    if current_user.role != "rider":
        raise HTTPException(
            status_code=403,
            detail="Only riders can reject bookings",
        )

    return booking_service.reject_booking(
        db, booking_id, current_user.id
    )


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Cancel a booking as the passenger who created it."""
    if current_user.role != "passenger":
        raise HTTPException(
            status_code=403,
            detail="Only passengers can cancel bookings",
        )

    return booking_service.cancel_booking(
        db, booking_id, current_user.id
    )


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get booking details for its passenger or ride owner."""
    booking = booking_service.get_booking(db, booking_id)

    if booking.passenger_id == current_user.id:
        return booking

    ride = db.get(Ride, booking.ride_id)

    if ride and ride.rider_id == current_user.id:
        return booking

    raise HTTPException(
        status_code=403,
        detail="You are not allowed to view this booking",
    )