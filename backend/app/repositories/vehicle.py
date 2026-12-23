
"""Vehicle database repository."""

from sqlalchemy.orm import Session

from app.models import Vehicle
from app.repositories.base import BaseRepository


class VehicleRepository(BaseRepository[Vehicle]):

    def __init__(self):
        super().__init__(Vehicle)

    def get_by_registration(self, db: Session, registration_number: str):
        return (
            db.query(Vehicle)
            .filter(Vehicle.registration_number == registration_number)
            .first()
        )

    def get_by_owner(self, db: Session, owner_id):
        return (
            db.query(Vehicle)
            .filter(Vehicle.owner_id == owner_id)
            .all()
        )


vehicle_repository = VehicleRepository()
