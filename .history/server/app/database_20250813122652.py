from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv
from urllib.parse import quote_plus

load_dotenv()

# Escape password for special characters
password = os.getenv("DB_PASSWORD")  # store only password in env
user = os.getenv("DB_USER", "postgres")
host = os.getenv("DB_HOST")  # e.g., db.xshopzzbpafezkpxkvsa.supabase.co
db_name = os.getenv("DB_NAME", "postgres")

# Build URL safely
DATABASE_URL = f"postgresql://{user}:{quote_plus(password)}@{host}:5432/{db_name}?sslmode=require"

# SQLAlchemy engine
engine = create_engine(
    DATABASE_URL,
    connect_args={"options": "-c timezone=utc"}  # optional
)

# Session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()
