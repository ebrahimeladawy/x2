import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Plus, CheckCircle, Clock, Circle, Send, Trash2, User, AlertCircle, ChevronDown } from 'lucide-react';

const PRIORITY_LABELS = { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' };
const STATUS_LABELS = { pending: 'معلق', in_progress: 'جاري', done: 'منتهي', submitted: 'مُسلَّم' };
const STATUS_ICONS = { pending: Circle, in_progress: Clock, done: CheckCircle, submitted: Send };

export default function TasksPage() {
  const { currentUser, users, tasks, addTask, updateTask, deleteTask, completeTask } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'mine' | 'assigned'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', assignedTo: '', priority: 'medium' as 'low' | 'medium' | 'high', status: 'pending' as const
  });

  const isAdmin = currentUser?.role === 'admin';

  const filteredTasks = tasks.filter(t => {
    if (filter === 'mine') return t.assignedTo === currentUser?.id;
    if (filter === 'assigned') return t.createdBy === currentUser?.id;
    return true;
  }).filter(t => statusFilter === 'all' || t.status === statusFilter);

  const handleAdd = () => {
  if (currentUser?.role !== 'admin') return;
    addTask({
      title: form.title,
      description: form.description,
      assignedTo: form.assignedTo,
      createdBy: currentUser!.id,
      status: 'pending',
      priority: form.priority,
    });
    setForm({ title: '', description: '', assignedTo: '', priority: 'medium', status: 'pending' });
    setShowAddModal(false);
  };

  const handleComplete = async (taskId: string) => {
    setCompletingId(taskId);
    await new Promise(r => setTimeout(r, 600));
    completeTask(taskId);
    setCompletingId(null);
  };

  const handleStatusChange = (taskId: string, newStatus: string) => {
    updateTask(taskId, { status: newStatus as any });
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.displayName || 'غير معروف';
  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  const stats = [
    { label: 'الكل', count: tasks.length, color: '#6366f1' },
    { label: 'معلق', count: tasks.filter(t => t.status === 'pending').length, color: '#f59e0b' },
    { label: 'جاري', count: tasks.filter(t => t.status === 'in_progress').length, color: '#3b82f6' },
    { label: 'مُسلَّم', count: tasks.filter(t => t.status === 'submitted').length, color: '#10b981' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">إدارة المهام</h1>
          <p className="text-slate-500 text-sm mt-0.5">تتبع وإدارة جميع المهام والمشاريع</p>
        </div>
        {currentUser?.role === 'admin' && (
  <button onClick={() => setShowAddModal(true)} className="btn-primary px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2">
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">مهمة جديدة</span>
        </button>)}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {stats.map(s => (
          <div key={s.label} className="glass rounded-xl p-3 text-center">
            <p className="text-2xl font-black" style={{ color: s.color }}>{s.count}</p>
            <p className="text-slate-500 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[['all', 'الكل'], ['mine', 'مهامي'], ['assigned', 'أسندتها']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val as any)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filter === val ? 'text-white' : 'text-slate-400 hover:text-white'}`}
            style={{ background: filter === val ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(30,41,59,0.8)', border: '1px solid', borderColor: filter === val ? '#6366f1' : '#334155' }}
          >
            {label}
          </button>
        ))}
        <div className="mr-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input-dark rounded-xl px-3 py-1.5 text-sm"
          >
            <option value="all">جميع الحالات</option>
            <option value="pending">معلق</option>
            <option value="in_progress">جاري</option>
            <option value="done">منتهي</option>
            <option value="submitted">مُسلَّم</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <AlertCircle className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">لا توجد مهام</p>
          </div>
        ) : filteredTasks.map(task => {
          const StatusIcon = STATUS_ICONS[task.status];
          const isCompleting = completingId === task.id;
          const isDone = task.status === 'submitted' || task.status === 'done';
          const assignee = users.find(u => u.id === task.assignedTo);
          const creator = users.find(u => u.id === task.createdBy);
          const canChangeStatus = task.assignedTo === currentUser?.id || isAdmin;
          const canDelete = task.createdBy === currentUser?.id || isAdmin;

          return (
            <div
              key={task.id}
              className={`glass rounded-2xl p-4 card-hover animate-fade-in ${isCompleting ? 'scale-95 opacity-50' : ''} transition-all duration-500`}
            >
              <div className="flex items-start gap-3">
                {/* Status Icon */}
                <button
                  onClick={() => !isDone && handleComplete(task.id)}
                  className={`mt-0.5 flex-shrink-0 transition-all ${!isDone ? 'hover:scale-110' : 'cursor-default'}`}
                >
                  <StatusIcon className={`w-6 h-6 ${task.status === 'submitted' ? 'text-green-400' : task.status === 'in_progress' ? 'text-blue-400' : 'text-slate-600'}`} />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className={`font-bold text-sm md:text-base leading-snug transition-all duration-500 ${isDone ? 'task-done text-slate-500' : 'text-white'}`}>
                        {task.title}
                        {isCompleting && <span className="text-xs text-green-400 mr-2 animate-pulse">جاري الحفظ...</span>}
                      </p>
                      {task.description && (
                        <p className="text-slate-500 text-xs mt-1 leading-relaxed">{task.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium priority-${task.priority}`}>
                        {PRIORITY_LABELS[task.priority]}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    {/* Assignee */}
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: getAvatarColor(task.assignedTo) }}>
                        {getInitials(getUserName(task.assignedTo))}
                      </div>
                      <span className="text-slate-400 text-xs">{getUserName(task.assignedTo)}</span>
                    </div>

                    {/* Creator */}
                    {task.createdBy !== task.assignedTo && (
                      <div className="flex items-center gap-1 text-slate-600 text-xs">
                        <User className="w-3 h-3" />
                        <span>من: {getUserName(task.createdBy)}</span>
                      </div>
                    )}

                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium status-${task.status}`}>
                      {STATUS_LABELS[task.status]}
                    </span>

                    <span className="text-slate-600 text-xs mr-auto">
                      {format(new Date(task.createdAt), 'dd/MM/yyyy')}
                    </span>
                  </div>

                  {/* Status Change & Actions */}
                  {(canChangeStatus || canDelete) && (
                    <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #1e293b' }}>
                      {canChangeStatus && !isDone && (
                        <select
                          value={task.status}
                          onChange={e => handleStatusChange(task.id, e.target.value)}
                          className="input-dark rounded-lg px-2 py-1 text-xs flex-1"
                        >
                          <option value="pending">معلق</option>
                          <option value="in_progress">جاري العمل</option>
                          <option value="done">تم الانتهاء</option>
                          <option value="submitted">مُسلَّم للمقدم</option>
                        </select>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 rounded-lg transition-all hover:scale-110"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="overlay z-0" onClick={() => setShowAddModal(false)} />
          <div className="modal relative w-full max-w-lg glass rounded-3xl p-6 animate-slide-up">
            <h3 className="text-white font-black text-xl mb-5">إضافة مهمة جديدة</h3>
            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">عنوان المهمة *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input-dark w-full rounded-xl px-4 py-3 text-sm"
                  placeholder="أدخل عنوان المهمة"
                />
              </div>
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">التفاصيل</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="input-dark w-full rounded-xl px-4 py-3 text-sm resize-none"
                  rows={3}
                  placeholder="وصف تفصيلي للمهمة..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 text-sm block mb-1.5">الشخص المسؤول *</label>
                  <select
                    value={form.assignedTo}
                    onChange={e => setForm({ ...form, assignedTo: e.target.value })}
                    className="input-dark w-full rounded-xl px-3 py-3 text-sm"
                  >
                    <option value="">اختر شخصاً</option>
                    {users.filter(u => !u.banned && u.role !== 'admin').map(u => (
                      <option key={u.id} value={u.id}>{u.displayName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-sm block mb-1.5">الأولوية</label>
                  <select
                    value={form.priority}
                    onChange={e => setForm({ ...form, priority: e.target.value as any })}
                    className="input-dark w-full rounded-xl px-3 py-3 text-sm"
                  >
                    <option value="low">منخفضة</option>
                    <option value="medium">متوسطة</option>
                    <option value="high">عالية</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleAdd} className="btn-primary flex-1 py-3 rounded-xl font-bold text-sm">
                إضافة المهمة
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 rounded-xl font-bold text-sm text-slate-400 hover:text-white transition-colors"
                style={{ background: '#1e293b' }}
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
