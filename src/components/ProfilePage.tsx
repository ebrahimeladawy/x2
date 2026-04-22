import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Lock, Save, Check, Eye, EyeOff } from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, updateUser } = useApp();
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');

  const getAvatarColor = (id: string) => {
    const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];
    return colors[id.charCodeAt(0) % colors.length];
  };
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  const handleSaveName = () => {
    if (!displayName.trim()) return;
    updateUser(currentUser!.id, { displayName: displayName.trim() });
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleSavePass = () => {
    setPassError('');
    if (oldPass !== currentUser?.password) { setPassError('كلمة المرور القديمة غير صحيحة'); return; }
    if (newPass.length < 6) { setPassError('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل'); return; }
    if (newPass !== confirmPass) { setPassError('كلمات المرور الجديدة غير متطابقة'); return; }
    updateUser(currentUser!.id, { password: newPass });
    setOldPass(''); setNewPass(''); setConfirmPass('');
    setPassSaved(true);
    setTimeout(() => setPassSaved(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-white">حسابي الشخصي</h1>
        <p className="text-slate-500 text-sm mt-0.5">إدارة معلوماتك وإعدادات الحساب</p>
      </div>

      {/* Avatar Card */}
      <div className="glass rounded-2xl p-6 flex items-center gap-5">
        <div className="relative">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg animate-float"
            style={{ background: getAvatarColor(currentUser?.id || '') }}
          >
            {getInitials(currentUser?.displayName || 'U')}
          </div>
          <div className="online-indicator" style={{ width: '14px', height: '14px', bottom: '-2px', left: '-2px' }} />
        </div>
        <div>
          <h2 className="text-white font-black text-xl">{currentUser?.displayName}</h2>
          <p className="text-slate-400 text-sm">@{currentUser?.username}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs px-3 py-1 rounded-full font-medium"
              style={{ background: currentUser?.role === 'admin' ? 'rgba(245,158,11,0.2)' : 'rgba(14,165,233,0.2)', color: currentUser?.role === 'admin' ? '#f59e0b' : '#0ea5e9' }}>
              {currentUser?.role === 'admin' ? '👑 مدير النظام' : '👤 مستخدم'}
            </span>
          </div>
        </div>
      </div>

      {/* Edit Display Name */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.2)' }}>
            <User className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="text-white font-bold">تعديل الاسم</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-slate-400 text-sm block mb-1.5">الاسم الظاهر</label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="input-dark w-full rounded-xl px-4 py-3 text-sm"
              placeholder="أدخل اسمك"
            />
          </div>
          <div>
            <label className="text-slate-400 text-sm block mb-1.5">اسم المستخدم</label>
            <input
              type="text"
              value={currentUser?.username}
              disabled
              className="w-full rounded-xl px-4 py-3 text-sm cursor-not-allowed"
              style={{ background: '#0f172a', border: '1px solid #1e293b', color: '#475569' }}
              dir="ltr"
            />
            <p className="text-slate-600 text-xs mt-1">اسم المستخدم لا يمكن تغييره</p>
          </div>
          <button
            onClick={handleSaveName}
            className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${nameSaved ? 'btn-success' : 'btn-primary'}`}
          >
            {nameSaved ? <><Check className="w-5 h-5" /> تم الحفظ</> : <><Save className="w-5 h-5" /> حفظ الاسم</>}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.2)' }}>
            <Lock className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="text-white font-bold">تغيير كلمة المرور</h3>
        </div>

        {passError && (
          <div className="mb-4 p-3 rounded-xl animate-fade-in" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
            <p className="text-sm">{passError}</p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-slate-400 text-sm block mb-1.5">كلمة المرور الحالية</label>
            <div className="relative">
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPass}
                onChange={e => setOldPass(e.target.value)}
                className="input-dark w-full rounded-xl px-4 py-3 pl-10 text-sm"
                placeholder="••••••••"
                dir="ltr"
              />
              <button onClick={() => setShowOld(!showOld)} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-sm block mb-1.5">كلمة المرور الجديدة</label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                className="input-dark w-full rounded-xl px-4 py-3 pl-10 text-sm"
                placeholder="••••••••"
                dir="ltr"
              />
              <button onClick={() => setShowNew(!showNew)} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-sm block mb-1.5">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              className="input-dark w-full rounded-xl px-4 py-3 text-sm"
              placeholder="••••••••"
              dir="ltr"
            />
          </div>
          <button
            onClick={handleSavePass}
            className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 ${passSaved ? 'btn-success' : 'btn-primary'}`}
          >
            {passSaved ? <><Check className="w-5 h-5" /> تم التغيير</> : <><Lock className="w-5 h-5" /> تغيير كلمة المرور</>}
          </button>
        </div>
      </div>

      {/* Account Info */}
      <div className="glass rounded-2xl p-6">
        <h3 className="text-white font-bold mb-4">معلومات الحساب</h3>
        <div className="space-y-3">
          {[
            { label: 'الصلاحية', value: currentUser?.role === 'admin' ? 'مدير النظام' : 'مستخدم عادي' },
            { label: 'تاريخ الإنشاء', value: currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('ar-EG') : '-' },
            { label: 'حالة الحساب', value: currentUser?.banned ? 'محظور' : 'نشط' },
          ].map(info => (
            <div key={info.label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid #1e293b' }}>
              <span className="text-white font-medium text-sm">{info.value}</span>
              <span className="text-slate-500 text-sm">{info.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
