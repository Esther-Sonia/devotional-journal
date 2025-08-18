from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from datetime import datetime
from typing import List
import traceback

from app.database import get_db
from app import models
from app.schemas import DevotionalCreate, DevotionalResponse

router = APIRouter()

def get_or_create_test_user(db: Session):
    """Get or create a test user for development purposes"""
    try:
        test_user = db.query(models.User).filter(models.User.username == "testuser").first()
        if not test_user:
            print("Creating test user...")
            test_user = models.User(
                username="testuser",
                email="test@example.com",
                password_hash="test_hash_placeholder"  # In production, use proper password hashing
            )
            db.add(test_user)
            db.commit()
            db.refresh(test_user)
            print(f"Test user created with ID: {test_user.id}")
        return test_user
    except Exception as e:
        print(f"Error creating test user: {e}")
        db.rollback()
        raise

# Create a new devotional
@router.post("/devotionals/", response_model=DevotionalResponse)
def create_devotional(
    devotional_in: DevotionalCreate, 
    db: Session = Depends(get_db)
):
    try:
        print(f"Received devotional data: {devotional_in.dict()}")
        
        # Get or create test user
        test_user = get_or_create_test_user(db)
        
        # Create the devotional
        db_devotional = models.Devotional(
            scripture_verse=devotional_in.scripture_verse,
            reflection=devotional_in.reflection,
            prayer=devotional_in.prayer,
            user_id=test_user.id
        )
        
        db.add(db_devotional)
        db.commit()
        db.refresh(db_devotional)
        
        print(f"Successfully created devotional with ID: {db_devotional.id}")
        return db_devotional
        
    except IntegrityError as e:
        print(f"Database integrity error: {e}")
        traceback.print_exc()
        db.rollback()
        raise HTTPException(
            status_code=400, 
            detail="Database constraint violation. Please check your data."
        )
    except SQLAlchemyError as e:
        print(f"Database error: {e}")
        traceback.print_exc()
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail="Database error occurred. Please try again."
        )
    except Exception as e:
        print(f"Unexpected error creating devotional: {e}")
        traceback.print_exc()
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail=f"Internal server error: {str(e)}"
        )

# Get all devotionals
@router.get("/devotionals/", response_model=List[DevotionalResponse])
def get_devotionals(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    try:
        devotionals = (
            db.query(models.Devotional)
            .order_by(models.Devotional.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return devotionals
    except SQLAlchemyError as e:
        print(f"Database error fetching devotionals: {e}")
        raise HTTPException(
            status_code=500, 
            detail="Error fetching devotionals from database"
        )
    except Exception as e:
        print(f"Unexpected error fetching devotionals: {e}")
        raise HTTPException(
            status_code=500, 
            detail="Internal server error"
        )

# Get a single devotional by ID
@router.get("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def get_devotional(devotional_id: int, db: Session = Depends(get_db)):
    try:
        db_devotional = (
            db.query(models.Devotional)
            .filter(models.Devotional.id == devotional_id)
            .first()
        )
        if not db_devotional:
            raise HTTPException(
                status_code=404, 
                detail=f"Devotional with ID {devotional_id} not found"
            )
        return db_devotional
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except SQLAlchemyError as e:
        print(f"Database error fetching devotional {devotional_id}: {e}")
        raise HTTPException(
            status_code=500, 
            detail="Error fetching devotional from database"
        )
    except Exception as e:
        print(f"Unexpected error fetching devotional {devotional_id}: {e}")
        raise HTTPException(
            status_code=500, 
            detail="Internal server error"
        )

# Update a devotional
@router.put("/devotionals/{devotional_id}", response_model=DevotionalResponse)
def update_devotional(
    devotional_id: int,
    devotional_in: DevotionalCreate,
    db: Session = Depends(get_db)
):
    try:
        db_devotional = (
            db.query(models.Devotional)
            .filter(models.Devotional.id == devotional_id)
            .first()
        )
        if not db_devotional:
            raise HTTPException(
                status_code=404, 
                detail=f"Devotional with ID {devotional_id} not found"
            )

        # Update fields
        db_devotional.scripture_verse = devotional_in.scripture_verse
        db_devotional.reflection = devotional_in.reflection
        db_devotional.prayer = devotional_in.prayer

        db.commit()
        db.refresh(db_devotional)
        
        print(f"Successfully updated devotional with ID: {devotional_id}")
        return db_devotional
        
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except IntegrityError as e:
        print(f"Database integrity error updating devotional {devotional_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=400, 
            detail="Database constraint violation. Please check your data."
        )
    except SQLAlchemyError as e:
        print(f"Database error updating devotional {devotional_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail="Error updating devotional in database"
        )
    except Exception as e:
        print(f"Unexpected error updating devotional {devotional_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail="Internal server error"
        )

# Delete a devotional
@router.delete("/devotionals/{devotional_id}")
def delete_devotional(devotional_id: int, db: Session = Depends(get_db)):
    try:
        db_devotional = (
            db.query(models.Devotional)
            .filter(models.Devotional.id == devotional_id)
            .first()
        )
        if not db_devotional:
            raise HTTPException(
                status_code=404, 
                detail=f"Devotional with ID {devotional_id} not found"
            )

        db.delete(db_devotional)
        db.commit()
        
        print(f"Successfully deleted devotional with ID: {devotional_id}")
        return {"message": f"Devotional with ID {devotional_id} deleted successfully"}
        
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except SQLAlchemyError as e:
        print(f"Database error deleting devotional {devotional_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail="Error deleting devotional from database"
        )
    except Exception as e:
        print(f"Unexpected error deleting devotional {devotional_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail="Internal server error"
        )

# Health check endpoint for testing
@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        # Test database connection
        result = db.execute("SELECT 1").scalar()
        
        # Count devotionals
        devotional_count = db.query(models.Devotional).count()
        user_count = db.query(models.User).count()
        
        return {
            "status": "healthy",
            "database": "connected",
            "devotionals_count": devotional_count,
            "users_count": user_count,
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        print(f"Health check failed: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Service unhealthy: {str(e)}"
        )

# Test endpoint for debugging
@router.get("/test")
def test_endpoint():
    return {
        "message": "API is working!",
        "timestamp": datetime.utcnow(),
        "version": "1.0.0"
    }