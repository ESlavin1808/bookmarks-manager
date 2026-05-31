import { X, BarChart3 } from 'lucide-react';
import type { Bookmark, Category } from '../types';
import { getCategoryName, getCategoryColor } from '../types';

interface StatisticsProps {
  bookmarks: Bookmark[];
  categories: Category[];
  onClose: () => void;
}

export function Statistics({ bookmarks, categories, onClose }: StatisticsProps) {
  const total = bookmarks.length;
  if (total === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
        <div className="rounded-xl shadow-xl p-8 max-w-md mx-4 text-center animate-scale-in"
          style={{ background: 'var(--card-bg)' }} onClick={e => e.stopPropagation()}>
          <BarChart3 size={48} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Статистика</h2>
          <p style={{ color: 'var(--text-muted)' }} className="text-sm">Пока нет закладок</p>
          <button onClick={onClose} className="mt-4 px-4 py-2 rounded-lg text-sm"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>Закрыть</button>
        </div>
      </div>
    );
  }

  // По категориям
  const byCategory = categories.map(cat => ({
    ...cat,
    count: bookmarks.filter(b => b.category === cat.id).length
  })).filter(c => c.count > 0);
  const uncategorized = bookmarks.filter(b => !categories.find(c => c.id === b.category)).length;

  // По тегам
  const tagCount = new Map<string, number>();
  bookmarks.forEach(b => b.tags?.forEach(t => tagCount.set(t, (tagCount.get(t) || 0) + 1)));
  const topTags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  // По месяцам
  const byMonth = new Map<string, number>();
  bookmarks.forEach(b => {
    const m = new Date(b.createdAt).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long' });
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  });
  const months = [...byMonth.entries()].reverse();
  const maxMonthCount = Math.max(...months.map(m => m[1]), 1);

  // Без изображения
  const noImage = bookmarks.filter(b => !b.image).length;
  const withImage = total - noImage;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col animate-scale-in"
        style={{ background: 'var(--card-bg)' }} onClick={e => e.stopPropagation()}>
        
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <div className="flex items-center gap-2">
            <BarChart3 size={20} style={{ color: 'var(--text-primary)' }} />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Статистика</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">

          {/* Общая */}
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600">{total}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {total === 1 ? 'закладка' : total < 5 ? 'закладки' : 'закладок'}
            </div>
          </div>

          {/* По категориям */}
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>По категориям</h3>
            <div className="space-y-2">
              {byCategory.map(cat => {
                const pct = Math.round((cat.count / total) * 100);
                return (
                  <div key={cat.id}>
                    <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      <span>{cat.icon} {cat.name}</span>
                      <span>{cat.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full" style={{ background: 'var(--muted-bg)' }}>
                      <div className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                    </div>
                  </div>
                );
              })}
              {uncategorized > 0 && (
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  + {uncategorized} без категории
                </div>
              )}
            </div>
          </div>

          {/* По месяцам */}
          {months.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>По месяцам</h3>
              <div className="space-y-1.5">
                {months.map(([month, count]) => (
                  <div key={month} className="flex items-center gap-2">
                    <span className="text-xs w-28 text-right flex-shrink-0 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {month}
                    </span>
                    <div className="flex-1 h-4 rounded-sm" style={{ background: 'var(--muted-bg)' }}>
                      <div className="h-full rounded-sm bg-indigo-500/60"
                        style={{ width: `${Math.max((count / maxMonthCount) * 100, 5)}%` }} />
                    </div>
                    <span className="text-xs w-6" style={{ color: 'var(--text-muted)' }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Топ теги */}
          {topTags.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Популярные теги</h3>
              <div className="flex flex-wrap gap-2">
                {topTags.map(([tag, count]) => (
                  <span key={tag} className="text-xs px-3 py-1 rounded-full font-medium"
                    style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
                    {tag} <span className="text-indigo-500 font-bold">{count}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Изображения */}
          <div className="flex gap-4 text-center">
            <div className="flex-1 p-3 rounded-xl" style={{ background: 'var(--muted-bg)' }}>
              <div className="text-lg font-bold text-emerald-600">{withImage}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>с изображением</div>
            </div>
            <div className="flex-1 p-3 rounded-xl" style={{ background: 'var(--muted-bg)' }}>
              <div className="text-lg font-bold" style={{ color: 'var(--text-secondary)' }}>{noImage}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>без изображения</div>
            </div>
          </div>

        </div>

        <div className="p-5 border-t flex justify-end" style={{ borderColor: 'var(--card-border)' }}>
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}
