import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Sidebar from './Sidebar';
import MainDashboard from './MainDashboard';
import ChatPage from './ChatPage';
import TasksPage from './TasksPage';
import FilesPage from './FilesPage';
import ProfilePage from './ProfilePage';
import AdminDashboard from './AdminDashboard';
import UsersManagement from './UsersManagement';
import { Menu } from 'lucide-react';

export default function MainLayout() {
  const { activePage, currentUser, tasks } = useApp();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const pendingTasks = tasks.filter(t => t.assignedTo === currentUser?.id && t.status !== 'submitted').length;

  const PAGE_TITLES: Record<string, string> = {
    main: 'الرئيسية',
    chat: 'المراسلة',
    tasks: 'إدارة المهام',
    files: 'مدير الملفات',
    profile: 'حسابي',
    admin: 'لوحة التحكم',
    users: 'إدارة المستخدمين',
  };

  const renderPage = () => {
    switch (activePage) {
      case 'main': return <MainDashboard />;
      case 'chat': return <ChatPage />;
      case 'tasks': return <TasksPage />;
      case 'files': return <FilesPage />;
      case 'profile': return <ProfilePage />;
      case 'admin': return currentUser?.role === 'admin' ? <AdminDashboard /> : <MainDashboard />;
      case 'users': return currentUser?.role === 'admin' ? <UsersManagement /> : <MainDashboard />;
      default: return <MainDashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0f172a' }}>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-shrink-0" style={{ borderLeft: '1px solid #1e293b' }}>
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {showMobileSidebar && (
        <>
          <div className="overlay md:hidden" onClick={() => setShowMobileSidebar(false)} />
          <div className="sidebar-mobile open md:hidden" style={{ zIndex: 50 }}>
            <Sidebar isMobile onClose={() => setShowMobileSidebar(false)} />
          </div>
        </>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex-shrink-0 flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #1e293b', background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMobileSidebar(true)}
              className="md:hidden p-2 rounded-xl hover:bg-slate-800 transition-colors text-slate-400"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-white font-bold">{PAGE_TITLES[activePage] || 'الرئيسية'}</h2>
          </div>
          <div className="flex items-center gap-2">
            {pendingTasks > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <div className="notification-dot w-1.5 h-1.5" />
                <span className="text-red-400 text-xs font-medium">{pendingTasks} مهمة</span>
              </div>
            )}
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
              style={{ background: currentUser?.role === 'admin' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
              {(currentUser?.displayName || 'U').split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto" style={{ background: '#0f172a' }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
