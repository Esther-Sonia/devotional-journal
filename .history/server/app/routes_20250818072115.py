from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from datetime import datetime
from typing import List
import traceback

from app.database import get_db
from app import models
from app.schemas import DevotionalCreate, DevotionalResponse
from app.auth import get_current_user

router = APIRouter()

# Create a new devotional (now requires authentication)
@router.post("/devotionals/", response_model=DevotionalResponse)
def create_devotional(
    devotional_in: DevotionalCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        print(f"Creating devotional for user: {current_user.username}")
        
        db_devotional = models.Devotional(
            scripture_verse=devotional_in.scripture_verse,
            reflection=devotional_in.reflection,
            prayer=devotional_in.prayer,
            user_id=current_user.id
        )
        
        db.add(db_devotional)
        db.commit()
        db.refresh(db_devotional)
        
        print(f"Successfully created devotional with ID: {db_devotional.id}")
        return db_devotional
        
    except Exception as e:
        print(f"Error creating devotional: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# Get user's devotionals
@router.get("/devotionals/", response_model=List[DevotionalResponse])
def get_devotionals(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    devotionals = (
        db.query(models.Devotional)
        .filter(models.Devotional.user_id == current_user.id)
        .order_by(models.Devotional.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return devotionals

# Get a single devotional (user's own only)
@router.get("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def get_devotional(
    devotional_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db_devotional = (
        db.query(models.Devotional)
        .filter(
            models.Devotional.id == devotional_id,
            models.Devotional.user_id == current_user.id
        )
        .first()
    )
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")
    return db_devotional

# Update a devotional (user's own only)
@router.put("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def update_devotional(
    devotional_id: int,
    devotional_in: DevotionalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db_devotional = (
        db.query(models.Devotional)
        .filter(
            models.Devotional.id == devotional_id,
            models.Devotional.user_id == current_user.id
        )
        .first()
    )
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")

    db_devotional.scripture_verse = devotional_in.scripture_verse
    db_devotional.reflection = devotional_in.reflection
    db_devotional.prayer = devotional_in.prayer

    db.commit()
    db.refresh(db_devotional)
    return db_devotional

# Delete a devotional (user's own only)
@router.delete("/devotionals/{devotional_id}")
def delete_devotional(
    devotional_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db_devotional = (
        db.query(models.Devotional)
        .filter(
            models.Devotional.id == devotional_id,
            models.Devotional.user_id == current_user.id
        )
        .first()
    )
    if not db_devotional:
        raise HTTPException(status_code=404, detail="Devotional not found")

    db.delete(db_devotional)
    db.commit()
    return {"message": "Devotional deleted successfully"}

# ==================== REQUIREMENTS ====================

# Add these to your requirements.txt:
# python-jose[cryptography]
# passlib[bcrypt]
# python-multipart