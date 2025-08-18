from pydantic import BaseModel
from datetime import datetime
from typing import Optional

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
    user_id: int
    
    class Config:
        from_attributes = True