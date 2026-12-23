"""Review database repository."""

from sqlalchemy.orm import Session

from app.models import Review
from app.repositories.base import BaseRepository


class ReviewRepository(BaseRepository[Review]):

    def __init__(self):
        super().__init__(Review)

    def get_by_booking(self, db: Session, booking_id):
        return (
            db.query(Review)
            .filter(Review.booking_id == booking_id)
            .all()
        )

    def get_received_reviews(self, db: Session, reviewee_id):
        return (
            db.query(Review)
            .filter(Review.reviewee_id == reviewee_id)
            .all()
        )


review_repository = ReviewRepository()