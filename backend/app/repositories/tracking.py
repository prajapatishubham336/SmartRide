"""Ride tracking database repository."""

from sqlalchemy.orm import Session

from app.models import RideTrackingPoint
from app.repositories.base import BaseRepository


class TrackingRepository(BaseRepository[RideTrackingPoint]):

    def __init__(self):
        super().__init__(RideTrackingPoint)

    def get_by_ride(self, db: Session, ride_id, skip=0, limit=500):
        return (
            db.query(RideTrackingPoint)
            .filter(RideTrackingPoint.ride_id == ride_id)
            .order_by(RideTrackingPoint.recorded_at.asc())
            .offset(skip)
            .limit(limit)
            .all()
        )


tracking_repository = TrackingRepository()