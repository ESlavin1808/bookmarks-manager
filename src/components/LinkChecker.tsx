import { useState, useCallback } from 'react';
import { X, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import type { Bookmark } from '../types';

interface CheckResult {
  id: string;
  ok: boolean;
  status?: number;
  error?: string;
}

interface LinkCheckerProps {
  bookmarks: Bookmark[];
  onClose: () => void;
}

export function LinkChecker({ bookmarks, onClose }: LinkCheckerProps) {
  const [results, setResults] = useState<CheckResult[]>([]);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState(0);

  const checkAll = useCallback(async () => {
    setChecking(true);
    setResults([]);
    const res: CheckResult[] = [];

    for (let i = 0; i < bookmarks.length; i++) {
      const b = bookmarks[i];
      try {
        const resp = await fetch(b.url, {
          method: 'HEAD',
          signal: AbortSignal.timeout(5000)
        });
        res.push({ id: b.id, ok: resp.ok, status: resp.status });
      } catch {
        res.push({ id: b.id, ok: false, error: 'Недоступен' });
      }
      setResults([...res]);
      setProgress(Math.round(((i + 1) / bookmarks.length) * 100));
    }

    setChecking(false);
  }, [bookmarks]);

  const resultMap = new Map(results.map(r => [r.id, r]));
  const okCount = results.filter(r => r.ok).length;
  const failCount = results.filter(r => !r.ok).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col animate-scale-in"
        style={{ background: 'var(--card-bg)' }} onClick={e => e.stopPropagation()}>
        
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Проверка ссылок
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!checking && results.length === 0 && (
            <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>
              Будет проверено {bookmarks.length} закладок
            </p>
          )}

          {checking && (
            <div className="space-y-2">
              <div className="h-2 rounded-full" style={{ background: 'var(--muted-bg)' }}>
                <div className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                Проверено {results.length} из {bookmarks.length} ({progress}%)
              </p>
            </div>
          )}

          {results.length > 0 && (
            <div className="flex gap-3 text-center text-sm">
              <div className="flex-1 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                <div className="text-lg font-bold text-emerald-600">{okCount}</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Работают</div>
              </div>
              <div className="flex-1 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
                <div className="text-lg font-bold text-red-600">{failCount}</div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Недоступны</div>
              </div>
            </div>
          )}

          {bookmarks.length > 0 && (
            <div className="max-h-60 overflow-y-auto space-y-1">
              {bookmarks.map(b => {
                const r = resultMap.get(b.id);
                return (
                  <div key={b.id} className="flex items-center gap-2 p-2 rounded-lg text-xs"
                    style={{ background: 'var(--muted-bg)' }}>
                    {!r ? (
                      <div className="w-4 h-4" />
                    ) : r.ok ? (
                      <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                    ) : (
                      <XCircle size={16} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
                      {b.title}
                    </span>
                    {r && !r.ok && (
                      <span className="text-red-500 flex-shrink-0">{r.status || r.error}</span>
                    )}
                    {r?.ok && r.status && (
                      <span className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{r.status}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-5 border-t flex gap-3 justify-end" style={{ borderColor: 'var(--card-border)' }}>
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
            Закрыть
          </button>
          <button onClick={checkAll} disabled={checking}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm transition-colors disabled:opacity-50">
            <ExternalLink size={16} /> {checking ? 'Проверка...' : 'Проверить все'}
          </button>
        </div>
      </div>
    </div>
  );
}
