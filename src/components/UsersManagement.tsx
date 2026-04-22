import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserPlus, Ban, Trash2, Shield, User, Search, Check, X, Eye, EyeOff } from 'lucide-react';

export default function UsersManagement() {
  const { users, currentUser, addUser, deleteUser, banUser, updateUser } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', displayName: '', role: 'user' as 'admin' | 'user' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filtered = users.filter(u =>
    u.displayName.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    setError('');
    if (!form.username.trim() || !form.password.trim() || !form.displayName.trim()) {
      setError('يرجى ملء جميع الحقول'); return;
    }
    if (form.password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
    const result = addUser({ username: form.username.trim(), password: form.password, displayName: form.displayName.trim(), role: form.role, banned: false });
    if (!result.success) { setError(result.message); return; }
    setSuccess('تم إضافة المستخدم بنجاح');
    setForm({ username: '', password: '', displayName: '', role: 'user' });
    setTimeout(() => { setSuccess(''); setShowAdd(false); }, 1500);
  };

  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <div className="p-4 md:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">إدارة المستخدمين</h1>
          <p className="text-slate-500 text-sm mt-0.5">{users.length} مستخدم • {users.filter(u => u.banned).length} محظور</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          <span className="hidden sm:inline">إضافة مستخدم</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="بحث عن مستخدم..."
          className="input-dark w-full rounded-xl px-4 py-3 pr-10 text-sm"
        />
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((user, i) => {
          const isSelf = user.id === currentUser?.id;
          return (
            <div
              key={user.id}
              className={`glass rounded-2xl p-4 animate-fade-in ${user.banned ? 'opacity-60' : ''}`}
              style={{ animationDelay: `${i * 60}ms`, border: isSelf ? '1px solid rgba(99,102,241,0.4)' : undefined }}
            >
              <div className="flex items-start gap-3">
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-sm"
                    style={{ background: getAvatarColor(user.id) }}>
                    {getInitials(user.displayName)}
                  </div>
                  {!user.banned && <div className="online-indicator" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-bold truncate">{user.displayName}</p>
                    {isSelf && <span className="text-xs text-indigo-400">(أنت)</span>}
                  </div>
                  <p className="text-slate-500 text-xs">@{user.username}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: user.role === 'admin' ? 'rgba(245,158,11,0.2)' : 'rgba(14,165,233,0.2)', color: user.role === 'admin' ? '#f59e0b' : '#0ea5e9' }}>
                      {user.role === 'admin' ? '👑 مدير' : '👤 مستخدم'}
                    </span>
                    {user.banned && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>محظور</span>
                    )}
                  </div>
                </div>
              </div>

              {!isSelf && (
                <div className="flex items-center gap-2 mt-4 pt-3" style={{ borderTop: '1px solid #1e293b' }}>
                  {/* Role Toggle */}
                  <button
                    onClick={() => updateUser(user.id, { role: user.role === 'admin' ? 'user' : 'admin' })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:scale-105"
                    style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {user.role === 'admin' ? 'تحويل لمستخدم' : 'ترقية لمدير'}
                  </button>

                  {/* Ban Toggle */}
                  <button
                    onClick={() => banUser(user.id, !user.banned)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:scale-105"
                    style={{
                      background: user.banned ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                      border: `1px solid ${user.banned ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                      color: user.banned ? '#10b981' : '#f59e0b'
                    }}
                  >
                    <Ban className="w-3.5 h-3.5" />
                    {user.banned ? 'رفع الحظر' : 'حظر'}
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من حذف ${user.displayName}؟`)) deleteUser(user.id);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:scale-105 mr-auto"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add User Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="overlay z-0" onClick={() => setShowAdd(false)} />
          <div className="modal relative w-full max-w-md glass rounded-3xl p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-black text-xl">إضافة مستخدم جديد</h3>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl animate-fade-in" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
                <p className="text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-xl animate-fade-in flex items-center gap-2" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981' }}>
                <Check className="w-4 h-4" />
                <p className="text-sm">{success}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">الاسم الظاهر *</label>
                <input type="text" value={form.displayName} onChange={e => setForm({ ...form, displayName: e.target.value })} className="input-dark w-full rounded-xl px-4 py-3 text-sm" placeholder="الاسم الكامل" />
              </div>
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">اسم المستخدم *</label>
                <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="input-dark w-full rounded-xl px-4 py-3 text-sm" placeholder="username" dir="ltr" />
              </div>
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">كلمة المرور *</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input-dark w-full rounded-xl px-4 py-3 pl-10 text-sm" placeholder="••••••••" dir="ltr" />
                  <button onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-slate-400 text-sm block mb-1.5">الصلاحية</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as any })} className="input-dark w-full rounded-xl px-3 py-3 text-sm">
                  <option value="user">مستخدم عادي</option>
                  <option value="admin">مدير</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleAdd} className="btn-primary flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                <UserPlus className="w-5 h-5" />
                إضافة المستخدم
              </button>
              <button onClick={() => setShowAdd(false)} className="px-5 py-3 rounded-xl text-slate-400 hover:text-white transition-colors text-sm" style={{ background: '#1e293b' }}>
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
