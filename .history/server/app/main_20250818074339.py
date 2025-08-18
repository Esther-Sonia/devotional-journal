from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app import models
from app.routes import router as devotional_router
from app.auth import router as auth_router

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Devotional Journal API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(devotional_router, prefix="/devotionals", tags=["devotionals"])
app.include_router(auth_router, prefix="/auth", tags=["authentication"])

@app.get("/")
def read_root():
    return {"message": "Devotional Journal API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

# Test endpoint to verify server is working
@app.get("/test")
def test_endpoint():
    return {"message": "Server is working!", "endpoints": ["/devotionals", "/auth"]}