from fastapi import APIRouter, Depends, HTTPException, traceback
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from app.database import get_db
from app import models
from app.schemas import DevotionalCreate, DevotionalResponse
router = APIRouter()

# Create a new devotional
@router.post("/devotionals/", response_model=DevotionalResponse)
def create_devotional(devotional_in: DevotionalCreate, db: Session = Depends(get_db)):
    try:
        db_devotional = models.Devotional(
            scripture_verse=devotional_in.scripture_verse,
            reflection=devotional_in.reflection,
            prayer=devotional_in.prayer
        )
        db.add(db_devotional)
        db.commit()
        db.refresh(db_devotional)
        return db_devotional
    except Exception as e:
        print(f"Error creating devotional: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
# Get all devotionals
@router.get("/devotionals/", response_model=List[DevotionalResponse])
def get_devotionals(db: Session = Depends(get_db)):
    return db.query(models.Devotional).order_by(models.Devotional.created_at.desc()).all()

# Get a single devotional by ID
@router.get("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def get_devotional(devotional_id: int, db: Session = Depends(get_db)):
    db_devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")
    return db_devotional

# Update a devotional
@router.put("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def update_devotional(
    devotional_id: int,
    devotional_in: DevotionalCreate,
    db: Session = Depends(get_db)
):
    db_devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")

    db_devotional.scripture_verse = devotional_in.scripture_verse
    db_devotional.reflection = devotional_in.reflection
    db_devotional.prayer = devotional_in.prayer

    db.commit()
    db.refresh(db_devotional)
    return db_devotional

# Delete a devotional
@router.delete("/devotionals/{devotional_id}")
def delete_devotional(devotional_id: int, db: Session = Depends(get_db)):
    db_devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")

    db.delete(db_devotional)
    db.commit()
    return {"message": "Devotional deleted successfully"}