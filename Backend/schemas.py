from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# Project Schemas
class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_today: bool = False
    status: str = "pending"
    project_id: Optional[int] = None


class TaskCreate(TaskBase):
    pass


class FileAttachment(BaseModel):
    id: int
    filename: str
    file_path: str
    file_size: Optional[int] = None
    task_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class Task(TaskBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    subtasks: List['SubTask'] = []
    bookmarks: List['Bookmark'] = []
    checklist_items: List['ChecklistItem'] = []
    tags: List['Tag'] = []
    file_attachments: List['FileAttachment'] = []

    class Config:
        from_attributes = True


class Project(ProjectBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    tasks: List[Task] = []

    class Config:
        from_attributes = True


# TimeLog Schemas
class TimeLogCreate(BaseModel):
    duration_minutes: int


# Status Update Schema
class StatusUpdate(BaseModel):
    new_status: str


# SubTask Schemas
class SubTaskBase(BaseModel):
    title: str


class SubTaskCreate(SubTaskBase):
    pass


class SubTask(SubTaskBase):
    id: int
    completed: bool
    task_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Bookmark Schemas
class BookmarkBase(BaseModel):
    url: str
    title: Optional[str] = None
    description: Optional[str] = None


class BookmarkCreate(BookmarkBase):
    pass


class Bookmark(BookmarkBase):
    id: int
    task_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ChecklistItem Schemas
class ChecklistItemBase(BaseModel):
    text: str


class ChecklistItemCreate(ChecklistItemBase):
    pass


class ChecklistItem(ChecklistItemBase):
    id: int
    checked: bool
    task_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Tag Schemas
class TagCreate(BaseModel):
    name: str


class Tag(BaseModel):
    id: int
    name: str
    color: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Goal Schemas
class GoalBase(BaseModel):
    title: str
    description: Optional[str] = None
    target_date: Optional[datetime] = None
    project_id: int


class GoalCreate(GoalBase):
    pass


class Goal(GoalBase):
    id: int
    completed: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ReviewNote Schemas
class ReviewNoteBase(BaseModel):
    title: str
    content: Optional[str] = None
    review_date: datetime


class ReviewNoteCreate(ReviewNoteBase):
    pass


class ReviewNote(ReviewNoteBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

