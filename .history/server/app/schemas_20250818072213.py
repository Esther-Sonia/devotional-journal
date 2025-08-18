
# ==================== SCHEMAS UPDATE ====================

# Add these to your app/schemas.py
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
import uuid

# User schemas
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: uuid.UUID
    username: str
    email: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Update DevotionalResponse to include user info
class DevotionalResponse(BaseModel):
    id: int
    scripture_verse: str
    reflection: str
    prayer: str
    created_at: datetime
    user_id: uuid.UUID
    user: Optional[UserResponse] = None  # Include user info
    
    class Config:
        from_attributes = True