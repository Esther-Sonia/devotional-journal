from sqlalchemy import Column, String, Date, Text, TIMESTAMP, ForeignKey, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from .database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    # Relationship to devotionals
    devotionals = relationship("Devotional", back_populates="user")

class Devotional(Base):
    __tablename__ = "devotionals"

    id = Column(Integer, primary_key=True, index=True)
    scripture_verse = Column(Text, nullable=False)
    reflection = Column(Text, nullable=False)
    prayer = Column(Text, nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)  # Added this
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship to user
    user = relationship("User", back_populates="devotionals")

    def __repr__(self):
        return f"<Devotional(id={self.id}, scripture='{self.scripture_verse[:50]}...')>"