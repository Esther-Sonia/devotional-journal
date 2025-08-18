from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from .database import SessionLocal
from . import models, schemas
import traceback

router = APIRouter()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Simplified function to get current logged-in user (for testing)
def get_current_user():
    # For now, return a dummy user - REPLACE THIS WITH REAL AUTH
    return {"id": 1, "username": "testuser"}

@router.post("/devotionals", response_model=schemas.DevotionalResponse)
def create_devotional(
    entry: schemas.DevotionalCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        print(f"Received entry data: {entry}")
        print(f"Current user: {current_user}")
        
        # Create the new entry
        entry_data = entry.dict()
        entry_data['user_id'] = current_user["id"]
        
        print(f"Entry data with user_id: {entry_data}")
        
        new_entry = models.DevotionalEntry(**entry_data)
        print(f"Created model instance: {new_entry}")
        
        db.add(new_entry)
        db.commit()
        db.refresh(new_entry)
        
        print(f"Saved entry: {new_entry}")
        return new_entry
        
    except Exception as e:
        print(f"Error creating devotional: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/devotionals", response_model=list[schemas.DevotionalResponse])
def list_devotionals(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        entries = db.query(models.DevotionalEntry)\
                   .filter(models.DevotionalEntry.user_id == current_user["id"])\
                   .all()
        return entries
    except Exception as e:
        print(f"Error listing devotionals: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/devotionals/{id}", response_model=schemas.DevotionalResponse)
def get_devotional(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        entry = db.query(models.DevotionalEntry)\
                  .filter(models.DevotionalEntry.id == id, 
                         models.DevotionalEntry.user_id == current_user["id"])\
                  .first()
        if not entry:
            raise HTTPException(status_code=404, detail="Devotional not found")
        return entry
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting devotional: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.delete("/devotionals/{id}")
def delete_devotional(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        entry = db.query(models.DevotionalEntry)\
                  .filter(models.DevotionalEntry.id == id, 
                         models.DevotionalEntry.user_id == current_user["id"])\
                  .first()
        if not entry:
            raise HTTPException(status_code=404, detail="Devotional not found")
        db.delete(entry)
        db.commit()
        return {"message": "Deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting devotional: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")