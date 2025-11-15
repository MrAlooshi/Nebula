from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import Task, SubTask, Bookmark, ChecklistItem, FileAttachment, Tag
from schemas import (
    TimeLogCreate,
    StatusUpdate,
    SubTaskCreate,
    SubTask,
    BookmarkCreate,
    Bookmark,
    ChecklistItemCreate,
    ChecklistItem as ChecklistItemSchema,
    Task as TaskSchema,
    TagCreate,
    Tag as TagSchema,
)
import shutil
import os
import uuid
from datetime import datetime

router = APIRouter()


@router.get("/tasks")
def get_tasks():
    """Get all tasks."""
    return {"message": "Get all tasks - stub endpoint"}


@router.post("/tasks")
def create_task():
    """Create a new task."""
    return {"message": "Create new task - stub endpoint"}


@router.get("/tasks/{task_id}", response_model=TaskSchema)
def get_task(task_id: int, db: Session = Depends(get_db)):
    """Get one task by ID with all relationships."""
    task = (
        db.query(Task)
        .options(
            joinedload(Task.subtasks),
            joinedload(Task.bookmarks),
            joinedload(Task.checklist_items),
            joinedload(Task.tags),
            joinedload(Task.file_attachments),
        )
        .filter(Task.id == task_id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/tasks/{task_id}/toggle-today")
def toggle_today(task_id: int):
    """Toggle is_today flag for a task."""
    return {"message": f"Toggle is_today for task {task_id} - stub endpoint"}


@router.post("/tasks/{task_id}/log-time")
def log_time(task_id: int, time_log: TimeLogCreate):
    """Log a completed time session (from Pomodoro timer)."""
    return {
        "message": f"Logged {time_log.duration_minutes} minutes for task {task_id} - stub endpoint"
    }


@router.put("/tasks/{task_id}/status")
def update_status(task_id: int, status_update: StatusUpdate):
    """Update a task's status (for Kanban board)."""
    return {
        "message": f"Updated task {task_id} status to {status_update.new_status} - stub endpoint"
    }


@router.post("/tasks/{task_id}/subtasks", response_model=SubTask)
def add_subtask(
    task_id: int, subtask: SubTaskCreate, db: Session = Depends(get_db)
):
    """Add a subtask to a task."""
    # Verify task exists
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_subtask = SubTask(title=subtask.title, task_id=task_id)
    db.add(db_subtask)
    db.commit()
    db.refresh(db_subtask)
    return db_subtask


@router.post("/tasks/{task_id}/bookmarks", response_model=Bookmark)
def add_bookmark(
    task_id: int, bookmark: BookmarkCreate, db: Session = Depends(get_db)
):
    """Add a bookmark to a task."""
    # Verify task exists
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_bookmark = Bookmark(
        url=bookmark.url,
        title=bookmark.title,
        description=bookmark.description,
        task_id=task_id,
    )
    db.add(db_bookmark)
    db.commit()
    db.refresh(db_bookmark)
    return db_bookmark


@router.post("/tasks/{task_id}/checklist-items", response_model=ChecklistItemSchema)
def add_checklist_item(
    task_id: int,
    checklist_item: ChecklistItemCreate,
    db: Session = Depends(get_db),
):
    """Add a checklist item to a task."""
    # Verify task exists
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_item = ChecklistItem(text=checklist_item.text, task_id=task_id)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.post("/tasks/{task_id}/upload-file")
def upload_file(
    task_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Upload a file and attach it to a task."""
    # Verify task exists
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1] if file.filename else ""
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    upload_path = os.path.join("uploads", unique_filename)
    storage_path = f"/uploads/{unique_filename}"

    # Save file
    try:
        with open(upload_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving file: {str(e)}")

    # Get file size
    file_size = os.path.getsize(upload_path)

    # Create FileAttachment record
    db_attachment = FileAttachment(
        filename=file.filename or unique_filename,
        file_path=storage_path,
        file_size=file_size,
        task_id=task_id,
    )
    db.add(db_attachment)
    db.commit()
    db.refresh(db_attachment)

    return {
        "id": db_attachment.id,
        "filename": db_attachment.filename,
        "file_path": db_attachment.file_path,
        "file_size": db_attachment.file_size,
        "task_id": db_attachment.task_id,
        "created_at": db_attachment.created_at.isoformat(),
    }


@router.post("/tasks/{task_id}/tags", response_model=TagSchema)
def add_tag(
    task_id: int,
    tag: TagCreate,
    db: Session = Depends(get_db),
):
    """Add a tag to a task (get or create the tag)."""
    # Verify task exists
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Get or create tag
    db_tag = db.query(Tag).filter(Tag.name == tag.name).first()
    if not db_tag:
        db_tag = Tag(name=tag.name)
        db.add(db_tag)
        db.commit()
        db.refresh(db_tag)

    # Associate tag with task if not already associated
    if db_tag not in task.tags:
        task.tags.append(db_tag)
        db.commit()

    return db_tag

