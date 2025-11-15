from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Goal, Project
from schemas import GoalCreate, Goal as GoalSchema
from typing import List

router = APIRouter()


@router.get("/goals", response_model=List[GoalSchema])
def get_goals(db: Session = Depends(get_db)):
    """Get all goals."""
    goals = db.query(Goal).all()
    return goals


@router.post("/goals", response_model=GoalSchema)
def create_goal(goal: GoalCreate, db: Session = Depends(get_db)):
    """Create a new goal."""
    # Verify project exists
    project = db.query(Project).filter(Project.id == goal.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    db_goal = Goal(
        title=goal.title,
        description=goal.description,
        target_date=goal.target_date,
        project_id=goal.project_id,
    )
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

