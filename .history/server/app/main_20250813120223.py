from fastapi import FastAPI
from .database import Base, engine
from .routes import users, devotionals

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Devotional Journal API")

# Routes
app.include_router(users.router)
app.include_router(devotionals.router)

@app.get("/")
def root():
    return {"message": "Welcome to Devotional Journal API"}
