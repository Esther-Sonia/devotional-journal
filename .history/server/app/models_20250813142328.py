from sqlalchemy import Column, String, Date, Text, TIMESTAMP, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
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

class Devotional(Base):
    __tablename__ = "devotionals"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    entry_date = Column(Date, nullable=False)
    verse = Column(Text)
    reflection = Column(Text)
    prayer = Column(Text)
    mood = Column(String)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
