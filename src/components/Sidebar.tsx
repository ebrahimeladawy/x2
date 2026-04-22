import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, MessageSquare, CheckSquare, FolderOpen,
  Users, User, LogOut, ChevronLeft, Shield, X, Bell
} from 'lucide-react';

interface SidebarProps {
  onClose?: () => void;
  isMobile?: boolean;
}

export default function Sidebar({ onClose, isMobile }: SidebarProps) {
  const { currentUser, activePage, setActivePage, logout, tasks, messages, users } = useApp();

  const unreadMessages = messages.filter(m =>
    m.receiverId === currentUser?.id && !m.deleted
  ).length;

  const myPendingTasks = tasks.filter(t =>
    t.assignedTo === currentUser?.id && t.status !== 'submitted'
  ).length;

  const navItems = [
    { id: 'main', label: 'الرئيسية', icon: LayoutDashboard, badge: 0 },
    { id: 'chat', label: 'المراسلة', icon: MessageSquare, badge: unreadMessages },
    { id: 'tasks', label: 'المهام', icon: CheckSquare, badge: myPendingTasks },
    { id: 'files', label: 'الملفات', icon: FolderOpen, badge: 0 },
    { id: 'profile', label: 'حسابي', icon: User, badge: 0 },
    ...(currentUser?.role === 'admin' ? [
      { id: 'admin', label: 'لوحة التحكم', icon: Shield, badge: 0 },
      { id: 'users', label: 'المستخدمون', icon: Users, badge: 0 },
    ] : []),
  ];

  const navigate = (page: string) => {
    setActivePage(page as any);
    if (onClose) onClose();
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    const idx = id.charCodeAt(0) % colors.length;
    return colors[idx];
  };

  return (
    <div className="h-full flex flex-col" style={{ background: 'var(--bg-sidebar)', width: isMobile ? '280px' : '260px' }}>
      {/* Header */}
      <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid #1e293b' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center animate-pulse-glow" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="w-4 h-4">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-black text-white">منظومة الإدارة</h1>
            <p className="text-xs" style={{ color: '#475569' }}>v1.0 Professional</p>
          </div>
        </div>
        {isMobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* User Profile */}
      <div className="p-4" style={{ borderBottom: '1px solid #1e293b' }}>
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)' }}>
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: getAvatarColor(currentUser?.id || '') }}>
              {getInitials(currentUser?.displayName || 'U')}
            </div>
            <div className="online-indicator" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm truncate">{currentUser?.displayName}</p>
            <div className="flex items-center gap-1">
              {currentUser?.role === 'admin' ? (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>
                  👑 مدير
                </span>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(14,165,233,0.2)', color: '#0ea5e9' }}>
                  👤 مستخدم
                </span>
              )}
            </div>
          </div>
          <Bell className="w-4 h-4 text-slate-500 flex-shrink-0" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-1">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`nav-item w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all ${isActive ? 'active text-white' : 'text-slate-400 hover:text-white'}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : ''}`} />
              <span className="flex-1 text-right">{item.label}</span>
              {item.badge > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full text-xs font-bold text-white flex items-center justify-center" style={{ background: '#ef4444' }}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
              {isActive && <ChevronLeft className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
            </button>
          );
        })}
      </nav>

      {/* Stats Quick */}
      <div className="p-3" style={{ borderTop: '1px solid #1e293b' }}>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: 'مهامي', value: tasks.filter(t => t.assignedTo === currentUser?.id).length, color: '#6366f1' },
            { label: 'منجز', value: tasks.filter(t => t.assignedTo === currentUser?.id && t.status === 'submitted').length, color: '#10b981' },
            { label: 'الزملاء', value: users.filter(u => u.id !== currentUser?.id && !u.banned).length, color: '#0ea5e9' },
          ].map(stat => (
            <div key={stat.label} className="text-center p-2 rounded-xl" style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid #1e293b' }}>
              <p className="font-bold text-lg" style={{ color: stat.color }}>{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-[0.98]"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
        >
          <LogOut className="w-4 h-4" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
