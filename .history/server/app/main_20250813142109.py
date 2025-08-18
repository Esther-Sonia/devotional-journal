from fastapi import FastAPI
from . import models
from .database import engine
from .routes import router as devotional_router
from .auth import router as auth_router


models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(devotional_router, tags=["Devotionals"])
