from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import uuid

from app.database import get_db
from app import models
from app.schemas import DevotionalCreate, DevotionalResponse, DevotionalUpdate
from app.auth import get_current_user

router = APIRouter()

@router.post("/", response_model=DevotionalResponse)
def create_devotional(
    devotional: DevotionalCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Create a new devotional entry"""
    try:
        db_devotional = models.Devotional(
            scripture_verse=devotional.scripture_verse,
            reflection=devotional.reflection,
            prayer=devotional.prayer,
            user_id=current_user.id,
            created_at=datetime.utcnow()
        )
        
        db.add(db_devotional)
        db.commit()
        db.refresh(db_devotional)
        
        return db_devotional
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error creating devotional: {str(e)}"
        )

@router.post("/anonymous", response_model=DevotionalResponse)
def create_anonymous_devotional(
    devotional: DevotionalCreate, 
    db: Session = Depends(get_db)
):
    """Create a devotional entry without authentication (for testing)"""
    try:
        db_devotional = models.Devotional(
            scripture_verse=devotional.scripture_verse,
            reflection=devotional.reflection,
            prayer=devotional.prayer,
            user_id=None,  # Allow anonymous entries
            created_at=datetime.utcnow()
        )
        
        db.add(db_devotional)
        db.commit()
        db.refresh(db_devotional)
        
        return db_devotional
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error creating devotional: {str(e)}"
        )

@router.get("/", response_model=List[DevotionalResponse])
def get_devotionals(
    skip: int = 0, 
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get user's devotional entries"""
    devotionals = db.query(models.Devotional).filter(
        models.Devotional.user_id == current_user.id
    ).offset(skip).limit(limit).all()
    
    return devotionals

@router.get("/all", response_model=List[DevotionalResponse])
def get_all_devotionals(
    skip: int = 0, 
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get all devotional entries (for testing)"""
    devotionals = db.query(models.Devotional).offset(skip).limit(limit).all()
    return devotionals

@router.get("/{devotional_id}", response_model=DevotionalResponse)
def get_devotional(
    devotional_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get a specific devotional entry"""
    devotional = db.query(models.Devotional).filter(
        models.Devotional.id == devotional_id,
        models.Devotional.user_id == current_user.id
    ).first()
    
    if not devotional:
        raise HTTPException(
            status_code=404,
            detail="Devotional not found"
        )
    
    return devotional

@router.put("/{devotional_id}", response_model=DevotionalResponse)
def update_devotional(
    devotional_id: int,
    devotional_update: DevotionalUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Update a devotional entry"""
    db_devotional = db.query(models.Devotional).filter(
        models.Devotional.id == devotional_id,
        models.Devotional.user_id == current_user.id
    ).first()
    
    if not db_devotional:
        raise HTTPException(
            status_code=404,
            detail="Devotional not found"
        )
    
    # Update only provided fields
    update_data = devotional_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_devotional, field, value)
    
    try:
        db.commit()
        db.refresh(db_devotional)
        return db_devotional
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error updating devotional: {str(e)}"
        )

@router.delete("/{devotional_id}")
def delete_devotional(
    devotional_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Delete a devotional entry"""
    db_devotional = db.query(models.Devotional).filter(
        models.Devotional.id == devotional_id,
        models.Devotional.user_id == current_user.id
    ).first()
    
    if not db_devotional:
        raise HTTPException(
            status_code=404,
            detail="Devotional not found"
        )
    
    try:
        db.delete(db_devotional)
        db.commit()
        return {"message": "Devotional deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error deleting devotional: {str(e)}"
        )

@router.get("/stats/summary")
def get_devotional_stats(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's devotional statistics"""
    total_entries = db.query(models.Devotional).filter(
        models.Devotional.user_id == current_user.id
    ).count()
    
    # Get entries from this month
    from datetime import datetime, timedelta
    start_of_month = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    entries_this_month = db.query(models.Devotional).filter(
        models.Devotional.user_id == current_user.id,
        models.Devotional.created_at >= start_of_month
    ).count()
    
    return {
        "total_entries": total_entries,
        "entries_this_month": entries_this_month,
        "user_id": str(current_user.id),
        "username": current_user.username
    }