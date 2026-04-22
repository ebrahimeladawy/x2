import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Users, Files, MessageSquare, CheckSquare, TrendingUp, BarChart3, Shield } from 'lucide-react';

export default function AdminDashboard() {
  const { users, tasks, files, getStats, getMonthlyReport } = useApp();
  const stats = getStats();
  const report = getMonthlyReport();
  const now = new Date();
  const monthName = format(now, 'MMMM yyyy', { locale: ar });

  const getUserName = (id: string) => users.find(u => u.id === id)?.displayName || 'غير معروف';

  const reportEntries = Object.entries(report)
    .map(([id, count]) => ({ id, name: getUserName(id), count }))
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...reportEntries.map(e => e.count), 1);

  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  const statCards = [
    { label: 'المستخدمون', value: stats.totalUsers, icon: Users, color: '#6366f1', bg: 'rgba(99,102,241,0.15)', sub: `${users.filter(u => u.banned).length} محظور` },
    { label: 'الملفات', value: stats.totalFiles, icon: Files, color: '#0ea5e9', bg: 'rgba(14,165,233,0.15)', sub: 'ملف مرفوع' },
    { label: 'الرسائل', value: stats.totalMessages, icon: MessageSquare, color: '#10b981', bg: 'rgba(16,185,129,0.15)', sub: 'رسالة مرسلة' },
    { label: 'المهام', value: stats.totalTasks, icon: CheckSquare, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', sub: `${stats.completedTasks} مكتمل` },
    { label: 'الإنجاز', value: `${stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%`, icon: TrendingUp, color: '#a855f7', bg: 'rgba(168,85,247,0.15)', sub: 'نسبة الإنجاز' },
  ];

  // Recent activity
  const recentTasks = [...tasks].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(circle at 80% 50%, #f59e0b, transparent)' }} />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center animate-pulse-glow" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
            <Shield className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black gradient-text">لوحة التحكم</h1>
            <p className="text-slate-400 text-sm">إحصائيات ومعلومات النظام الداخلي</p>
          </div>
          <div className="mr-auto text-right hidden md:block">
            <p className="text-slate-500 text-xs">آخر تحديث</p>
            <p className="text-white font-bold">{format(now, 'HH:mm:ss')}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass rounded-2xl p-4 card-hover animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <Icon className="w-5 h-5" style={{ color: card.color }} />
                </div>
                <span className="text-2xl font-black" style={{ color: card.color }}>{card.value}</span>
              </div>
              <p className="text-white font-bold text-sm">{card.label}</p>
              <p className="text-slate-500 text-xs mt-0.5">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Report */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.2)' }}>
            <BarChart3 className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-white font-bold">التقرير الشهري</h3>
            <p className="text-slate-500 text-xs">{monthName} - المهام المنجزة لكل مستخدم</p>
          </div>
        </div>
        <div className="space-y-4">
          {reportEntries.map((entry, i) => (
            <div key={entry.id} className="animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center gap-3 mb-1.5">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: getAvatarColor(entry.id) }}>
                  {getInitials(entry.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium text-sm">{entry.name}</span>
                    <span className="font-bold text-sm" style={{ color: getAvatarColor(entry.id) }}>{entry.count} مهمة</span>
                  </div>
                </div>
              </div>
              <div className="w-full h-2 rounded-full mr-11" style={{ background: '#1e293b' }}>
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${maxCount > 0 ? (entry.count / maxCount) * 100 : 0}%`,
                    background: `linear-gradient(90deg, ${getAvatarColor(entry.id)}, ${getAvatarColor(entry.id)}88)`,
                  }}
                />
              </div>
            </div>
          ))}
          {reportEntries.every(e => e.count === 0) && (
            <div className="text-center py-6">
              <p className="text-slate-500 text-sm">لا توجد مهام منجزة هذا الشهر</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="glass rounded-2xl p-5">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-indigo-400" />
          آخر نشاط في المهام
        </h3>
        <div className="space-y-2">
          {recentTasks.map(task => {
            const assignee = users.find(u => u.id === task.assignedTo);
            const creator = users.find(u => u.id === task.createdBy);
            return (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(15,23,42,0.6)' }}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.status === 'submitted' ? 'bg-green-400' : task.status === 'in_progress' ? 'bg-blue-400' : task.status === 'done' ? 'bg-purple-400' : 'bg-yellow-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${task.status === 'submitted' ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{creator?.displayName || '?'} → {assignee?.displayName || '?'}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full status-${task.status}`}>
                    {task.status === 'pending' ? 'معلق' : task.status === 'in_progress' ? 'جاري' : task.status === 'done' ? 'منتهي' : 'مُسلَّم'}
                  </span>
                  <p className="text-slate-600 text-xs mt-0.5">{format(new Date(task.updatedAt), 'dd/MM HH:mm')}</p>
                </div>
              </div>
            );
          })}
          {recentTasks.length === 0 && (
            <div className="text-center py-6">
              <p className="text-slate-500 text-sm">لا توجد مهام</p>
            </div>
          )}
        </div>
      </div>

      {/* System Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <h3 className="text-white font-bold mb-4">توزيع الملفات</h3>
          {Object.keys(files.reduce((acc: Record<string, number>, f) => {
            const ext = f.type.split('/')[0];
            acc[ext] = (acc[ext] || 0) + 1;
            return acc;
          }, {})).length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-4">لا توجد ملفات</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(files.reduce((acc: Record<string, number>, f) => {
                const ext = f.type.split('/')[0] || 'other';
                acc[ext] = (acc[ext] || 0) + 1;
                return acc;
              }, {})).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex-1 mr-3">
                    <div className="h-1.5 rounded-full" style={{ background: '#1e293b' }}>
                      <div className="h-full rounded-full" style={{ width: `${(count / files.length) * 100}%`, background: '#6366f1' }} />
                    </div>
                  </div>
                  <span className="text-white text-sm font-medium w-6 text-left">{count}</span>
                  <span className="text-slate-500 text-xs w-16 text-left">{type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="text-white font-bold mb-4">إحصائيات المستخدمين</h3>
          <div className="space-y-3">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: getAvatarColor(u.id) }}>
                  {getInitials(u.displayName)}
                </div>
                <span className="text-white text-sm flex-1 truncate">{u.displayName}</span>
                <span className="text-slate-500 text-xs">{tasks.filter(t => t.assignedTo === u.id).length} مهمة</span>
                {u.banned && <span className="text-xs text-red-400">محظور</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
