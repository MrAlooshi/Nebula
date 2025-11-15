from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import init_db
from routers import tasks, stats, goals, reviews
import os

app = FastAPI()

# CORS
origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tasks.router, prefix="/api", tags=["tasks"])
app.include_router(stats.router, prefix="/api", tags=["stats"])
app.include_router(goals.router, prefix="/api", tags=["goals"])
app.include_router(reviews.router, prefix="/api", tags=["reviews"])


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    # Create uploads directory if it doesn't exist
    os.makedirs("uploads", exist_ok=True)
    init_db()

# Mount static files directory for file uploads
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/")
def read_root():
    return {"hello": "world"}
