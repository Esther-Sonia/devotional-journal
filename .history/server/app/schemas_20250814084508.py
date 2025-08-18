from pydantic import BaseModel
from datetime import datetime
from typing import Optional
import uuid

# ------------------ Devotionals ------------------ #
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
    user_id: uuid.UUID  # Changed to UUID to match your User model
    
    class Config:
        from_attributes = True