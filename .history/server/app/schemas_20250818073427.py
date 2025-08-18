from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
import uuid

# Base schemas
class DevotionalBase(BaseModel):
    scripture_verse: str
    reflection: str
    prayer: str

# Devotional schemas
class DevotionalCreate(DevotionalBase):
    """Schema for creating a new devotional entry"""
    pass

class DevotionalUpdate(DevotionalBase):
    """Schema for updating a devotional entry"""
    scripture_verse: Optional[str] = None
    reflection: Optional[str] = None
    prayer: Optional[str] = None

class DevotionalResponse(BaseModel):
    """Schema for devotional response"""
    id: int
    scripture_verse: str
    reflection: str
    prayer: str
    created_at: datetime
    user_id: Optional[uuid.UUID] = None
    user: Optional["UserResponse"] = None  # Forward reference for user info
    
    class Config:
        from_attributes = True

# User schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    """Schema for creating a new user"""
    password: str

class UserUpdate(BaseModel):
    """Schema for updating user information"""
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class UserLogin(BaseModel):
    """Schema for user login - accepts username or email"""
    username: str  # Can be username or email
    password: str

class UserResponse(BaseModel):
    """Schema for user response"""
    id: uuid.UUID
    username: str
    email: str
    created_at: datetime
    is_active: Optional[bool] = True
    
    class Config:
        from_attributes = True

# Authentication schemas
class Token(BaseModel):
    """Schema for authentication token"""
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    """Schema for token data"""
    username: Optional[str] = None
    user_id: Optional[uuid.UUID] = None

# Error schemas
class ErrorResponse(BaseModel):
    """Schema for error responses"""
    detail: str
    error_code: Optional[str] = None

# Success schemas
class MessageResponse(BaseModel):
    """Schema for success messages"""
    message: str
    success: bool = True

# Statistics schemas (optional - for future use)
class DevotionalStats(BaseModel):
    """Schema for devotional statistics"""
    total_entries: int
    entries_this_month: int
    current_streak: int
    longest_streak: int

# Update forward references
DevotionalResponse.model_rebuild()