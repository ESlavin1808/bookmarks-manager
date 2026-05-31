import { useState } from 'react';
import { Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import { tryDecrypt } from '../lib/crypto';

interface UnlockScreenProps {
  onUnlock: (data: string) => void;
}

export function UnlockScreen({ onUnlock }: UnlockScreenProps) {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    const enc = localStorage.getItem('bookmarks_encrypted');
    if (!enc) return;

    const dec = await tryDecrypt(enc, password);
    if (dec === null) {
      setError(true);
      setLoading(false);
      return;
    }

    onUnlock(dec);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)' }}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-2xl shadow-2xl animate-scale-in"
        style={{ background: '#1e293b', border: '1px solid #334155' }}>
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <Lock size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">Bookmarks Manager</h1>
          <p className="text-sm" style={{ color: '#94a3b8' }}>
            Введите пароль для доступа к закладкам
          </p>
        </div>

        <div className="relative mb-4">
          <input type={showPw ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setError(false); }}
            placeholder="Пароль"
            autoFocus
            className="w-full px-4 py-3 rounded-xl text-sm transition-colors outline-none focus:ring-2 focus:ring-indigo-500"
            style={{ background: '#0f172a', color: '#e2e8f0', border: error ? '1px solid #ef4444' : '1px solid #334155' }} />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#64748b' }}>
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-xs mb-3 text-center">Неверный пароль</p>
        )}

        <button type="submit" disabled={!password || loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}>
          <Unlock size={18} /> {loading ? 'Проверка...' : 'Разблокировать'}
        </button>
      </form>
    </div>
  );
}
