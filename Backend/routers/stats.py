from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import TimeLog

router = APIRouter()


@router.get("/stats/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    """Get dashboard statistics."""
    # Sum all duration_minutes from TimeLog table
    total_time = db.query(func.sum(TimeLog.duration_minutes)).scalar() or 0
    
    return {
        "total_time_tracked": int(total_time),
    }

