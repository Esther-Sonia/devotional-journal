from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import Optional
import uuid

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: uuid.UUID
    username: str
    email: EmailStr
    created_at: datetime
    class Config:
        orm_mode = True

class DevotionalCreate(BaseModel):
    entry_date: date
    verse: Optional[str]
    reflection: Optional[str]
    prayer: Optional[str]
    mood: Optional[str]

class DevotionalOut(DevotionalCreate):
    id: uuid.UUID
    created_at: datetime
    class Config:
        orm_mode = True
