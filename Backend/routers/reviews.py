from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import ReviewNote
from schemas import ReviewNoteCreate, ReviewNote as ReviewNoteSchema
from typing import List
from datetime import datetime

router = APIRouter()


@router.get("/reviews", response_model=List[ReviewNoteSchema])
def get_reviews(db: Session = Depends(get_db)):
    """Get all review notes, ordered by review_date descending."""
    reviews = db.query(ReviewNote).order_by(desc(ReviewNote.review_date)).all()
    return reviews


@router.post("/reviews", response_model=ReviewNoteSchema)
def create_review(review: ReviewNoteCreate, db: Session = Depends(get_db)):
    """Create a new review note."""
    # If review_date is not provided, use current date
    review_date = review.review_date if review.review_date else datetime.now()

    db_review = ReviewNote(
        title=review.title,
        content=review.content,
        review_date=review_date,
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review

