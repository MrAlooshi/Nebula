// TypeScript interfaces matching the backend schemas

export interface SubTask {
  id: number;
  title: string;
  completed: boolean;
  task_id: number;
  created_at: string;
}

export interface Bookmark {
  id: number;
  url: string;
  title?: string;
  description?: string;
  task_id: number;
  created_at: string;
}

export interface ChecklistItem {
  id: number;
  text: string;
  checked: boolean;
  task_id: number;
  created_at: string;
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
  created_at: string;
}

export interface FileAttachment {
  id: number;
  filename: string;
  file_path: string;
  file_size?: number;
  task_id: number;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  is_today: boolean;
  status: string;
  project_id?: number;
  created_at: string;
  updated_at?: string;
  subtasks?: SubTask[];
  bookmarks?: Bookmark[];
  checklist_items?: ChecklistItem[];
  tags?: Tag[];
  file_attachments?: FileAttachment[];
}

export interface Project {
  id: number;
  title: string;
  description?: string;
  created_at: string;
  updated_at?: string;
  tasks?: Task[];
}

export interface Goal {
  id: number;
  title: string;
  description?: string;
  target_date?: string;
  completed: boolean;
  project_id: number;
  created_at: string;
  updated_at?: string;
}

export interface ReviewNote {
  id: number;
  title: string;
  content?: string;
  review_date: string;
  created_at: string;
  updated_at?: string;
}

