"""Reusable SQLAlchemy repository with common CRUD operations."""

from typing import Any, Generic, TypeVar

from sqlalchemy.orm import Session

ModelType = TypeVar("ModelType")


class BaseRepository(Generic[ModelType]):
    """Common database operations for all SmartRide repositories."""

    def __init__(self, model: type[ModelType]):
        self.model = model

    def get(self, db: Session, record_id: Any):
        return db.get(self.model, record_id)

    def get_multi(
        self,
        db: Session,
        *,
        skip: int = 0,
        limit: int = 100,
        filters: dict | None = None,
    ):
        query = db.query(self.model)

        if filters:
            query = query.filter_by(**filters)

        return query.offset(skip).limit(limit).all()

    def create(self, db: Session, data: dict):
        record = self.model(**data)
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    def update(self, db: Session, record, data: dict):
        for key, value in data.items():
            if hasattr(record, key):
                setattr(record, key, value)

        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    def delete(self, db: Session, record) -> bool:
        if record is None:
            return False

        db.delete(record)
        db.commit()
        return True

    def count(self, db: Session, filters: dict | None = None) -> int:
        query = db.query(self.model)

        if filters:
            query = query.filter_by(**filters)

        return query.count()