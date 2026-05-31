import { useState } from 'react';
import { X, Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import { encrypt } from '../lib/crypto';

interface EncryptionSettingsProps {
  onClose: () => void;
  isEncrypted: boolean;
  onSetPassword: () => void;
  onRemovePassword: () => void;
}

export function EncryptionSettings({ onClose, isEncrypted, onSetPassword, onRemovePassword }: EncryptionSettingsProps) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'set' | 'remove'>(isEncrypted ? 'remove' : 'set');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'set') {
      if (password.length < 4) {
        setError('Пароль должен быть не менее 4 символов');
        return;
      }
      if (password !== confirm) {
        setError('Пароли не совпадают');
        return;
      }
      setLoading(true);
      setError('');
      
      // Сохраняем пароль во временное поле, чтобы App мог зашифровать данные
      localStorage.setItem('_temp_pw', password);
      onSetPassword();
    } else {
      // Снять защиту
      setLoading(true);
      setError('');
      localStorage.setItem('_temp_remove_pw', password);
      onRemovePassword();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="rounded-xl shadow-xl w-full max-w-sm mx-4 p-6 animate-scale-in"
        style={{ background: 'var(--card-bg)' }} onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {isEncrypted ? <Lock size={20} style={{ color: '#10b981' }} /> : <Unlock size={20} style={{ color: 'var(--text-primary)' }} />}
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isEncrypted ? 'Защита активна' : 'Защитить паролем'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {isEncrypted && (
          <div className="mb-4 flex gap-2">
            <button type="button" onClick={() => { setMode('set'); setPassword(''); setConfirm(''); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'set' ? 'bg-indigo-600 text-white' : ''}`}
              style={mode !== 'set' ? { background: 'var(--muted-bg)', color: 'var(--text-secondary)' } : {}}>
              Сменить
            </button>
            <button type="button" onClick={() => { setMode('remove'); setPassword(''); setConfirm(''); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'remove' ? 'bg-red-600 text-white' : ''}`}
              style={mode !== 'remove' ? { background: 'var(--muted-bg)', color: 'var(--text-secondary)' } : {}}>
              Снять
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              placeholder={mode === 'remove' ? 'Текущий пароль' : 'Новый пароль'}
              className="w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' }}
              autoFocus />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {mode === 'set' && (
            <input type={showPw ? 'text' : 'password'} value={confirm}
              onChange={e => { setConfirm(e.target.value); setError(''); }}
              placeholder="Подтвердите пароль"
              className="w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' }} />
          )}

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button type="submit" disabled={!password || loading}
            className="w-full py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            style={{ background: mode === 'remove' ? '#ef4444' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}>
            {loading ? 'Обработка...' : mode === 'remove' ? 'Снять защиту' : isEncrypted ? 'Сменить пароль' : 'Установить пароль'}
          </button>
        </form>

        <p className="text-xs mt-4 text-center" style={{ color: 'var(--text-muted)' }}>
          {isEncrypted
            ? 'Данные хранятся в зашифрованном виде. Без пароля доступ невозможен.'
            : 'Пароль шифрует все закладки. Без пароля данные недоступны.'}
        </p>
      </div>
    </div>
  );
}
