import { SORT_OPTIONS, type SortOption } from '../types';
import type { Category } from '../types';
import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface FilterBarProps {
  categories: Category[];
  selectedCategory: string | null;
  onCategoryChange: (cat: string | null) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const btnStyle = {
  background: 'var(--input-bg)',
  border: '1px solid var(--input-border)',
  color: 'var(--text-secondary)',
};

/** Построить дерево → плоский список с глубиной */
function flattenTree(cats: Category[], parentId?: string, depth = 0): { cat: Category; depth: number }[] {
  const result: { cat: Category; depth: number }[] = [];
  for (const c of cats.filter(x => x.parentId === parentId)) {
    result.push({ cat: c, depth });
    result.push(...flattenTree(cats, c.id, depth + 1));
  }
  return result;
}

export function FilterBar({ categories, selectedCategory, onCategoryChange, sortBy, onSortChange }: FilterBarProps) {
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setShowCatDropdown(false);
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setShowSortDropdown(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const catTree = flattenTree(categories);
  const selectedCat = categories.find(c => c.id === selectedCategory);
  const selectedCatName = selectedCat ? selectedCat.name : 'Все категории';
  const sortName = SORT_OPTIONS.find(s => s.id === sortBy)?.name ?? 'Сначала новые';

  return (
    <div className="flex flex-wrap gap-2">
      {/* Категории */}
      <div ref={catRef} className="relative">
        <button type="button" onClick={() => setShowCatDropdown(!showCatDropdown)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm shadow-sm transition-colors" style={btnStyle}>
          {selectedCat ? <span>{selectedCat.icon}</span> : <span>📂</span>}
          <span>{selectedCatName}</span>
          <ChevronDown size={14} className={`transition-transform ${showCatDropdown ? 'rotate-180' : ''}`} />
        </button>
        {showCatDropdown && (
          <div className="absolute top-full left-0 mt-1 rounded-xl shadow-lg z-30 w-48 max-h-64 overflow-y-auto"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            <button type="button"
              onClick={() => { onCategoryChange(null); setShowCatDropdown(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                !selectedCategory ? 'font-medium bg-indigo-50 dark:bg-indigo-900/20' : ''
              }`}
              style={{ color: 'var(--text-primary)' }}>
              <span>📂</span> <span>Все категории</span>
            </button>
            {catTree.map(({ cat, depth }) => (
              <button key={cat.id} type="button"
                onClick={() => { onCategoryChange(cat.id); setShowCatDropdown(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                  selectedCategory === cat.id ? 'font-medium bg-indigo-50 dark:bg-indigo-900/20' : ''
                }`}
                style={{ color: 'var(--text-primary)', paddingLeft: `${12 + depth * 20}px` }}>
                <span>{cat.icon}</span> <span>{cat.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Сортировка */}
      <div ref={sortRef} className="relative">
        <button type="button" onClick={() => setShowSortDropdown(!showSortDropdown)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm shadow-sm transition-colors" style={btnStyle}>
          <span>{sortName}</span>
          <ChevronDown size={14} className={`transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
        </button>
        {showSortDropdown && (
          <div className="absolute top-full left-0 mt-1 rounded-xl shadow-lg z-30 w-44 overflow-hidden"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            {SORT_OPTIONS.map(opt => (
              <button key={opt.id} type="button"
                onClick={() => { onSortChange(opt.id); setShowSortDropdown(false); }}
                className={`w-full px-3 py-2 text-sm text-left transition-colors ${
                  sortBy === opt.id ? 'font-medium bg-indigo-50 dark:bg-indigo-900/20' : ''
                }`}
                style={{ color: 'var(--text-primary)' }}>
                {opt.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
