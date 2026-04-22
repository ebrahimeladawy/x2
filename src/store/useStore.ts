import { useState, useEffect, useCallback } from 'react';
import { User, Message, Task, UploadedFile, AppState } from '../types';
import { format } from 'date-fns';

const STORAGE_KEYS = {
  users: 'app_users',
  messages: 'app_messages',
  tasks: 'app_tasks',
  files: 'app_files',
  currentUser: 'app_current_user',
};

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

const DEFAULT_ADMIN: User = {
  id: 'admin-001',
  username: 'admin',
  password: 'admin123',
  displayName: 'المدير العام',
  role: 'admin',
  banned: false,
  createdAt: new Date().toISOString(),
};

const DEFAULT_USER: User = {
  id: 'user-001',
  username: 'user1',
  password: 'user123',
  displayName: 'أحمد محمد',
  role: 'user',
  banned: false,
  createdAt: new Date().toISOString(),
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}

export function useStore() {
  const [users, setUsersRaw] = useState<User[]>(() => {
    const stored = loadFromStorage<User[]>(STORAGE_KEYS.users, []);
    if (stored.length === 0) {
      const defaults = [DEFAULT_ADMIN, DEFAULT_USER];
      saveToStorage(STORAGE_KEYS.users, defaults);
      return defaults;
    }
    return stored;
  });

  const [messages, setMessagesRaw] = useState<Message[]>(() =>
    loadFromStorage<Message[]>(STORAGE_KEYS.messages, [])
  );

  const [tasks, setTasksRaw] = useState<Task[]>(() =>
    loadFromStorage<Task[]>(STORAGE_KEYS.tasks, [])
  );

  const [files, setFilesRaw] = useState<UploadedFile[]>(() =>
    loadFromStorage<UploadedFile[]>(STORAGE_KEYS.files, [])
  );

  const [currentUser, setCurrentUserRaw] = useState<User | null>(() =>
    loadFromStorage<User | null>(STORAGE_KEYS.currentUser, null)
  );

  const [activePage, setActivePage] = useState<'login' | 'main' | 'admin' | 'chat' | 'tasks' | 'files' | 'profile' | 'users'>(() => {
    const stored = loadFromStorage<User | null>(STORAGE_KEYS.currentUser, null);
    return stored ? 'main' : 'login';
  });

  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const setUsers = useCallback((val: User[] | ((prev: User[]) => User[])) => {
    setUsersRaw(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      saveToStorage(STORAGE_KEYS.users, next);
      return next;
    });
  }, []);

  const setMessages = useCallback((val: Message[] | ((prev: Message[]) => Message[])) => {
    setMessagesRaw(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      saveToStorage(STORAGE_KEYS.messages, next);
      return next;
    });
  }, []);

  const setTasks = useCallback((val: Task[] | ((prev: Task[]) => Task[])) => {
    setTasksRaw(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      saveToStorage(STORAGE_KEYS.tasks, next);
      return next;
    });
  }, []);

  const setFiles = useCallback((val: UploadedFile[] | ((prev: UploadedFile[]) => UploadedFile[])) => {
    setFilesRaw(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      saveToStorage(STORAGE_KEYS.files, next);
      return next;
    });
  }, []);

  const setCurrentUser = useCallback((user: User | null) => {
    setCurrentUserRaw(user);
    saveToStorage(STORAGE_KEYS.currentUser, user);
  }, []);

  // Sync currentUser with latest users data
  useEffect(() => {
    if (currentUser) {
      const fresh = users.find(u => u.id === currentUser.id);
      if (fresh && JSON.stringify(fresh) !== JSON.stringify(currentUser)) {
        setCurrentUserRaw(fresh);
        saveToStorage(STORAGE_KEYS.currentUser, fresh);
      }
    }
  }, [users]);

  // Login
  const login = useCallback((username: string, password: string): { success: boolean; message: string } => {
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return { success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' };
    if (user.banned) return { success: false, message: 'هذا الحساب محظور. تواصل مع المدير.' };
    setCurrentUser(user);
    setActivePage('main');
    return { success: true, message: 'تم تسجيل الدخول بنجاح' };
  }, [users, setCurrentUser]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActivePage('login');
    setActiveChat(null);
  }, [setCurrentUser]);

  // Users management
  const addUser = useCallback((data: Omit<User, 'id' | 'createdAt'>): { success: boolean; message: string } => {
    if (users.find(u => u.username === data.username)) {
      return { success: false, message: 'اسم المستخدم موجود بالفعل' };
    }
    const newUser: User = { ...data, id: generateId(), createdAt: new Date().toISOString() };
    setUsers(prev => [...prev, newUser]);
    return { success: true, message: 'تم إضافة المستخدم بنجاح' };
  }, [users, setUsers]);

  const updateUser = useCallback((id: string, data: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...data } : u));
  }, [setUsers]);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  }, [setUsers]);

  const banUser = useCallback((id: string, banned: boolean) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, banned } : u));
  }, [setUsers]);

  // Messages
  const sendMessage = useCallback((receiverId: string, content: string, fileData?: { url: string; name: string; type: string; size: number }) => {
    if (!currentUser) return;
    const msg: Message = {
      id: generateId(),
      senderId: currentUser.id,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
      ...(fileData ? { fileUrl: fileData.url, fileName: fileData.name, fileType: fileData.type, fileSize: fileData.size } : {}),
    };
    setMessages(prev => [...prev, msg]);
  }, [currentUser, setMessages]);

  const deleteMessage = useCallback((msgId: string) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, deleted: true, content: 'تم حذف هذه الرسالة' } : m));
  }, [setMessages]);

  const getConversation = useCallback((userId1: string, userId2: string) => {
    return messages.filter(m =>
      (m.senderId === userId1 && m.receiverId === userId2) ||
      (m.senderId === userId2 && m.receiverId === userId1)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [messages]);

  // Tasks
  const addTask = useCallback((data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!currentUser) return;
    const task: Task = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, task]);
  }, [currentUser, setTasks]);

  const updateTask = useCallback((id: string, data: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t));
  }, [setTasks]);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, [setTasks]);

  const completeTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t =>
      t.id === id
        ? { ...t, status: 'submitted' as const, completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        : t
    ));
  }, [setTasks]);

  // Files
  const uploadFile = useCallback((file: File, dataUrl: string) => {
    if (!currentUser) return;
    const today = format(new Date(), 'yyyy-MM-dd');
    const uploaded: UploadedFile = {
      id: generateId(),
      name: `${generateId()}_${file.name}`,
      originalName: file.name,
      size: file.size,
      type: file.type,
      uploadedBy: currentUser.id,
      uploadedAt: new Date().toISOString(),
      folder: today,
      dataUrl,
    };
    setFiles(prev => [...prev, uploaded]);
    return uploaded;
  }, [currentUser, setFiles]);

  const getFilesByFolder = useCallback(() => {
    const folders: Record<string, UploadedFile[]> = {};
    files.forEach(f => {
      if (!folders[f.folder]) folders[f.folder] = [];
      folders[f.folder].push(f);
    });
    return folders;
  }, [files]);

  // Stats
  const getStats = useCallback(() => {
    const totalUsers = users.filter(u => !u.banned).length;
    const totalFiles = files.length;
    const totalMessages = messages.filter(m => !m.deleted).length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'submitted' || t.status === 'done').length;
    return { totalUsers, totalFiles, totalMessages, totalTasks, completedTasks };
  }, [users, files, messages, tasks]);

  const getMonthlyReport = useCallback(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const monthTasks = tasks.filter(t => {
      const d = new Date(t.updatedAt);
      return d.getMonth() === month && d.getFullYear() === year && (t.status === 'submitted' || t.status === 'done');
    });
    const report: Record<string, number> = {};
    users.forEach(u => { report[u.id] = 0; });
    monthTasks.forEach(t => {
      report[t.assignedTo] = (report[t.assignedTo] || 0) + 1;
    });
    return report;
  }, [tasks, users]);

  return {
    currentUser, users, messages, tasks, files,
    activePage, setActivePage, activeChat, setActiveChat,
    sidebarOpen, setSidebarOpen,
    login, logout,
    addUser, updateUser, deleteUser, banUser,
    sendMessage, deleteMessage, getConversation,
    addTask, updateTask, deleteTask, completeTask,
    uploadFile, getFilesByFolder,
    getStats, getMonthlyReport,
  };
}
