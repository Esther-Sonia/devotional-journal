from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from pydantic import BaseModel

from .database import get_db
from . import models

router = APIRouter()

# Pydantic models for request/response
class DevotionalCreate(BaseModel):
    scripture_verse: str
    reflection: str
    prayer: str

class DevotionalResponse(BaseModel):
    id: int
    scripture_verse: str
    reflection: str
    prayer: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Create a new devotional entry
@router.post("/devotionals/", response_model=DevotionalResponse)
def create_devotional(
    devotional: DevotionalCreate, 
    db: Session = Depends(get_db)
):
    # Create new devotional entry
    db_devotional = models.Devotional(
        scripture_verse=devotional.scripture_verse,
        reflection=devotional.reflection,
        prayer=devotional.prayer,
        created_at=datetime.utcnow()
    )
    
    db.add(db_devotional)
    db.commit()
    db.refresh(db_devotional)
    
    return db_devotional

# Get all devotional entries
@router.get("/devotionals/", response_model=List[DevotionalResponse])
def get_devotionals(db: Session = Depends(get_db)):
    devotionals = db.query(models.Devotional).order_by(models.Devotional.created_at.desc()).all()
    return devotionals

# Get a specific devotional entry
@router.get("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def get_devotional(devotional_id: int, db: Session = Depends(get_db)):
    devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")
    return devotional

# Update a devotional entry
@router.put("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def update_devotional(
    devotional_id: int,
    devotional: DevotionalCreate,
    db: Session = Depends(get_db)
):
    db_devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")
    
    db_devotional.scripture_verse = devotional.scripture_verse
    db_devotional.reflection = devotional.reflection
    db_devotional.prayer = devotional.prayer
    
    db.commit()
    db.refresh(db_devotional)
    
    return db_devotional

# Delete a devotional entry
@router.delete("/devotionals/{devotional_id}")
def delete_devotional(devotional_id: int, db: Session = Depends(get_db)):
    db_devotional = db.query(models.Devotional).filter(models.Devotional.id == devotional_id).first()
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")
    
    db.delete(db_devotional)
    db.commit()
    
    return {"message": "Devotional deleted successfully"}