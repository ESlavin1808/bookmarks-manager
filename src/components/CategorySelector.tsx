import { ChevronDown, Settings2 } from 'lucide-react';
import type { Category } from '../types';
import { useEffect, useRef } from 'react';

interface CategorySelectorProps {
  categories: Category[];
  selected: string;
  onChange: (id: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onManage?: () => void;
}

export function CategorySelector({ categories, selected, onChange, isOpen, setIsOpen, onManage }: CategorySelectorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [setIsOpen]);

  const selectedCategory = categories.find(c => c.id === selected);
  if (!selectedCategory && categories.length > 0) {
    // Если выбранная категория не найдена (удалена), переключаем на первую
    onChange(categories[0].id);
  }

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors"
        style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
        {selectedCategory ? (
          <><span>{selectedCategory.icon}</span><span>{selectedCategory.name}</span></>
        ) : (
          <span>Категория</span>
        )}
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 rounded-xl shadow-lg z-30 w-48 overflow-hidden"
          style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
          {categories.map(cat => (
            <button key={cat.id} type="button"
              onClick={(e) => { e.stopPropagation(); onChange(cat.id); setIsOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                selected === cat.id ? 'font-medium' : ''
              }`}
              style={{
                color: 'var(--text-primary)',
                background: selected === cat.id ? 'var(--muted-bg)' : undefined
              }}>
              <span>{cat.icon}</span>
              <span className="flex-1">{cat.name}</span>
              {selected === cat.id && (
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              )}
            </button>
          ))}
          {onManage && (
            <>
              <div className="h-px mx-2" style={{ background: 'var(--card-border)' }} />
              <button type="button" onClick={(e) => { e.stopPropagation(); onManage(); setIsOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors"
                style={{ color: 'var(--text-secondary)' }}>
                <Settings2 size={14} />
                <span>Управление категориями</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
