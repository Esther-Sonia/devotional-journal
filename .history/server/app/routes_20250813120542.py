from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import SessionLocal
from . import models, schemas

router = APIRouter()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/devotionals", response_model=schemas.DevotionalResponse)
def create_devotional(entry: schemas.DevotionalCreate, db: Session = Depends(get_db)):
    new_entry = models.DevotionalEntry(**entry.dict())
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@router.get("/devotionals", response_model=list[schemas.DevotionalResponse])
def list_devotionals(db: Session = Depends(get_db)):
    return db.query(models.DevotionalEntry).all()

@router.get("/devotionals/{id}", response_model=schemas.DevotionalResponse)
def get_devotional(id: int, db: Session = Depends(get_db)):
    entry = db.query(models.DevotionalEntry).filter(models.DevotionalEntry.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Devotional not found")
    return entry

@router.delete("/devotionals/{id}")
def delete_devotional(id: int, db: Session = Depends(get_db)):
    entry = db.query(models.DevotionalEntry).filter(models.DevotionalEntry.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Devotional not found")
    db.delete(entry)
    db.commit()
    return {"message": "Deleted successfully"}
