from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, images, spills, drift, ais, suspects

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Oil Spill Detective API",
    description="AI-powered oil spill detection & ship attribution system",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(images.router)
app.include_router(spills.router)
app.include_router(drift.router)
app.include_router(ais.router)
app.include_router(suspects.router)

@app.get("/")
def root():
    return {"message": "Welcome to the Oil Spill Detective API"}
