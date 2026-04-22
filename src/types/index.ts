export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password: string;
  displayName: string;
  role: UserRole;
  banned: boolean;
  createdAt: string;
  avatar?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  deleted?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  assignedTo: string;
  status: 'pending' | 'in_progress' | 'done' | 'submitted';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface UploadedFile {
  id: string;
  name: string;
  originalName: string;
  size: number;
  type: string;
  uploadedBy: string;
  uploadedAt: string;
  folder: string;
  dataUrl: string;
}

export interface DailyFolder {
  date: string;
  files: UploadedFile[];
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  messages: Message[];
  tasks: Task[];
  files: UploadedFile[];
  activeChat: string | null;
  activePage: 'login' | 'main' | 'admin' | 'chat' | 'tasks' | 'files' | 'profile' | 'users';
}
