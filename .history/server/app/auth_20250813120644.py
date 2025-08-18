from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import SessionLocal
from . import models, schemas
from .auth import get_current_user  # function in auth.py to get logged-in user from JWT

router = APIRouter()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/devotionals", response_model=schemas.DevotionalResponse)
def create_devotional(
    entry: schemas.DevotionalCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ensures user is logged in
):
    new_entry = models.DevotionalEntry(**entry.dict(), user_id=current_user["id"])
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@router.get("/devotionals", response_model=list[schemas.DevotionalResponse])
def list_devotionals(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return db.query(models.DevotionalEntry)\
             .filter(models.DevotionalEntry.user_id == current_user["id"])\
             .all()

@router.get("/devotionals/{id}", response_model=schemas.DevotionalResponse)
def get_devotional(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    entry = db.query(models.DevotionalEntry)\
              .filter(models.DevotionalEntry.id == id, models.DevotionalEntry.user_id == current_user["id"])\
              .first()
    if not entry:
        raise HTTPException(status_code=404, detail="Devotional not found")
    return entry

@router.delete("/devotionals/{id}")
def delete_devotional(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    entry = db.query(models.DevotionalEntry)\
              .filter(models.DevotionalEntry.id == id, models.DevotionalEntry.user_id == current_user["id"])\
              .first()
    if not entry:
        raise HTTPException(status_code=404, detail="Devotional not found")
    db.delete(entry)
    db.commit()
    return {"message": "Deleted successfully"}
