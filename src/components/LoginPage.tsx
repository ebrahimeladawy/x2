import { useState, KeyboardEvent } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, User, Eye, EyeOff, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 600));
    const result = login(username.trim(), password);
    if (!result.success) {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 rounded-full opacity-10 animate-float" style={{ background: 'radial-gradient(circle, #6366f1, transparent)', top: '-10%', right: '-5%' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-10 animate-float" style={{ background: 'radial-gradient(circle, #0ea5e9, transparent)', bottom: '-10%', left: '-5%', animationDelay: '1.5s' }} />
        <div className="absolute w-64 h-64 rounded-full opacity-5 animate-float" style={{ background: 'radial-gradient(circle, #f59e0b, transparent)', top: '40%', left: '10%', animationDelay: '3s' }} />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4 animate-bounce-in">
        {/* Logo / Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 animate-pulse-glow" style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-10 h-10">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-3xl font-black gradient-text mb-1">منظومة الإدارة</h1>
          <p className="text-slate-400 text-sm">نظام إدارة المشاريع والمهام الداخلية</p>
        </div>

        {/* Login Card */}
        <div className="glass rounded-3xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-6 text-center">تسجيل الدخول</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl animate-fade-in" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
              <p className="text-sm text-center">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-slate-400 text-sm mb-2 font-medium">اسم المستخدم</label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="أدخل اسم المستخدم"
                  className="input-dark w-full rounded-xl px-4 py-3 pr-11 text-sm"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-slate-400 text-sm mb-2 font-medium">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="أدخل كلمة المرور"
                  className="input-dark w-full rounded-xl px-4 py-3 pr-11 pl-11 text-sm"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="btn-primary w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  دخول
                </>
              )}
            </button>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 pt-4 border-t border-slate-700">
            <p className="text-slate-500 text-xs text-center mb-3">بيانات تجريبية:</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { setUsername('admin'); setPassword('admin123'); }}
                className="text-xs py-2 px-3 rounded-lg transition-all"
                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc' }}
              >
                👑 المدير admin
              </button>
              <button
                onClick={() => { setUsername('user1'); setPassword('user123'); }}
                className="text-xs py-2 px-3 rounded-lg transition-all"
                style={{ background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.3)', color: '#7dd3fc' }}
              >
                👤 مستخدم user1
              </button>
            </div>
          </div>
        </div>
        
        

        <p className="text-center text-slate-600 text-xs mt-6">
          © 2026 مجموعة المعاونة الفنية تحت إشرف مقدم محمود عبده • جميع الحقوق محفوظة
        </p>
      </div>
    </div>
  );
}
