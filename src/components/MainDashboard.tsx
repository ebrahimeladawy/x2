import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { MessageSquare, CheckSquare, FolderOpen, Users, TrendingUp, Clock, ArrowLeft } from 'lucide-react';

export default function MainDashboard() {
  const { currentUser, tasks, messages, files, users, setActivePage } = useApp();
  const now = new Date();

  const myTasks = tasks.filter(t => t.assignedTo === currentUser?.id);
  const pendingTasks = myTasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const doneTasks = myTasks.filter(t => t.status === 'submitted' || t.status === 'done');
  const myMessages = messages.filter(m => m.receiverId === currentUser?.id && !m.deleted);
  const recentTasks = tasks.filter(t => t.assignedTo === currentUser?.id).slice(-3).reverse();

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'مساء الخير';
    return 'مساء النور';
  };

  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  const stats = [
    { label: 'مهامي', value: myTasks.length, sub: `${pendingTasks.length} قيد التنفيذ`, icon: CheckSquare, color: '#6366f1', bg: 'rgba(99,102,241,0.15)', page: 'tasks' },
    { label: 'منجز', value: doneTasks.length, sub: 'مهمة مكتملة', icon: TrendingUp, color: '#10b981', bg: 'rgba(16,185,129,0.15)', page: 'tasks' },
    { label: 'الرسائل', value: myMessages.length, sub: 'رسالة واردة', icon: MessageSquare, color: '#0ea5e9', bg: 'rgba(14,165,233,0.15)', page: 'chat' },
    { label: 'الملفات', value: files.length, sub: 'ملف مرفوع', icon: FolderOpen, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', page: 'files' },
  ];

  const completionPercent = myTasks.length > 0 ? Math.round((doneTasks.length / myTasks.length) * 100) : 0;

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(circle at 20% 50%, #6366f1, transparent 60%)' }} />
        <div className="relative flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg"
              style={{ background: getAvatarColor(currentUser?.id || '') }}>
              {getInitials(currentUser?.displayName || 'U')}
            </div>
            <div className="online-indicator" style={{ width: '14px', height: '14px' }} />
          </div>
          <div>
            <p className="text-slate-400 text-sm">{greeting()} 👋</p>
            <h1 className="text-2xl font-black text-white">{currentUser?.displayName}</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {format(now, 'EEEE، d MMMM yyyy', { locale: ar })}
            </p>
          </div>
          <div className="mr-auto text-left hidden md:block">
            <div className="text-3xl font-mono font-bold gradient-text">
              {format(now, 'HH:mm')}
            </div>
            <p className="text-slate-500 text-xs">الوقت الحالي</p>
          </div>
        </div>

        {/* Progress */}
        <div className="relative mt-5 p-4 rounded-xl" style={{ background: 'rgba(15,23,42,0.5)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">نسبة إنجازي</span>
            <span className="text-white font-bold">{completionPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full" style={{ background: '#1e293b' }}>
            <div className="progress-bar rounded-full transition-all duration-1000" style={{ width: `${completionPercent}%` }} />
          </div>
          <p className="text-slate-500 text-xs mt-1">{doneTasks.length} من {myTasks.length} مهمة مكتملة</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => setActivePage(stat.page as any)}
              className="glass rounded-2xl p-4 text-right card-hover animate-fade-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <span className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</span>
              </div>
              <p className="text-white font-bold text-sm">{stat.label}</p>
              <p className="text-slate-500 text-xs mt-0.5">{stat.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Tasks */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              آخر مهامي
            </h3>
            <button onClick={() => setActivePage('tasks')} className="text-indigo-400 text-sm flex items-center gap-1 hover:text-indigo-300">
              عرض الكل <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {recentTasks.length === 0 ? (
              <div className="text-center py-6">
                <CheckSquare className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">لا توجد مهام حتى الآن</p>
              </div>
            ) : recentTasks.map(task => (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(15,23,42,0.6)' }}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.status === 'submitted' ? 'bg-green-400' : task.status === 'in_progress' ? 'bg-blue-400' : 'bg-yellow-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${task.status === 'submitted' ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</p>
                  <p className="text-xs text-slate-500">{format(new Date(task.updatedAt), 'dd/MM HH:mm')}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium status-${task.status}`}>
                  {task.status === 'pending' ? 'معلق' : task.status === 'in_progress' ? 'جاري' : 'مكتمل'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Online Users */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              الزملاء
            </h3>
            {currentUser?.role === 'admin' && (
              <button onClick={() => setActivePage('users' as any)} className="text-cyan-400 text-sm flex items-center gap-1 hover:text-cyan-300">
                إدارة <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="space-y-2">
            {users.filter(u => u.id !== currentUser?.id && !u.banned).map(user => (
              <button
                key={user.id}
                onClick={() => { setActivePage('chat'); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800 transition-all group"
                style={{ background: 'rgba(15,23,42,0.6)' }}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs"
                    style={{ background: getAvatarColor(user.id) }}>
                    {getInitials(user.displayName)}
                  </div>
                  <div className="online-indicator" />
                </div>
                <div className="flex-1 text-right min-w-0">
                  <p className="text-white font-medium text-sm truncate">{user.displayName}</p>
                  <p className="text-slate-500 text-xs">@{user.username}</p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: user.role === 'admin' ? 'rgba(245,158,11,0.2)' : 'rgba(14,165,233,0.2)', color: user.role === 'admin' ? '#f59e0b' : '#0ea5e9' }}>
                  {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
