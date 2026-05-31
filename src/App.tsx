import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus, Bookmark as BookmarkIcon, Moon, Sun, Settings2,
  BarChart3, ExternalLink, Lock, Unlock, Globe
} from 'lucide-react';
import type { Bookmark, BookmarkFormData, SortOption, Category, LayoutMode } from './types';
import { getCategoryName, getCategoryColor, generateId, DEFAULT_CATEGORIES, LAYOUT_OPTIONS } from './types';
import { BookmarkCard } from './components/BookmarkCard';
import { BookmarkForm } from './components/BookmarkForm';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { ImportExport } from './components/ImportExport';
import { CategoryManager } from './components/CategoryManager';
import { Statistics } from './components/Statistics';
import { LinkChecker } from './components/LinkChecker';
import { UnlockScreen } from './components/UnlockScreen';
import { EncryptionSettings } from './components/EncryptionSettings';
import { BrowserIntegration } from './components/BrowserIntegration';
import { encrypt, decrypt } from './lib/crypto';

export default function App() {
  // Password храним в памяти для шифрования при сохранении
  const passwordRef = useRef<string | null>(null);
  const [locked, setLocked] = useState(() => !!localStorage.getItem('bookmarks_encrypted'));
  const [unlockError, setUnlockError] = useState(false);

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loaded, setLoaded] = useState(false);
  const loadingRef = useRef(false);

  // Загрузка данных с сервера (файл data.json)
  useEffect(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    fetch('/api/data')
      .then(r => r.json())
      .then(data => {
        if (data.bookmarks) setBookmarks(data.bookmarks);
        if (data.categories && data.categories.length > 0) {
          setCategories(data.categories);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      })
      .catch(() => {
        // Фолбек на localStorage, если сервер недоступен
        const savedBm = localStorage.getItem('bookmarks');
        if (savedBm) try { setBookmarks(JSON.parse(savedBm)); } catch {}
        const savedCat = localStorage.getItem('categories');
        if (savedCat) try { setCategories(JSON.parse(savedCat)); } catch {}
        if (!savedCat) setCategories(DEFAULT_CATEGORIES);
      })
      .finally(() => {
        setLoaded(true);
      });
  }, []);

  // Сохранение на сервер (файл data.json) при каждом изменении
  const saveToFile = useCallback((bms: Bookmark[], cats: Category[]) => {
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookmarks: bms, categories: cats }),
    }).catch(() => {
      // Если сервер недоступен — сохраняем в localStorage как запасной вариант
      localStorage.setItem('bookmarks', JSON.stringify(bms));
      localStorage.setItem('categories', JSON.stringify(cats));
    });
  }, []);

  // Сохраняем при изменениях (только после первой загрузки)
  useEffect(() => {
    if (!loaded) return;
    saveToFile(bookmarks, categories);
  }, [bookmarks, categories, loaded, saveToFile]);

  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [undoTarget, setUndoTarget] = useState<Bookmark | null>(null);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showLinkChecker, setShowLinkChecker] = useState(false);
  const [showEncryption, setShowEncryption] = useState(false);
  const [showIntegration, setShowIntegration] = useState(false);
  const [initialFormData, setInitialFormData] = useState<Partial<BookmarkFormData> | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => {
    return (localStorage.getItem('layoutMode') as LayoutMode) || 'grid-3';
  });
  const miniMode = new URLSearchParams(window.location.search).get('mini') === '1';

  // Drag state
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  // Theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Save layout mode
  useEffect(() => {
    localStorage.setItem('layoutMode', layoutMode);
  }, [layoutMode]);

  // Undo timeout
  useEffect(() => {
    if (!undoTarget) return;
    const t = setTimeout(() => setUndoTarget(null), 5000);
    return () => clearTimeout(t);
  }, [undoTarget]);

  // Сбросить фильтр при удалении выбранной категории
  useEffect(() => {
    if (selectedCategory && !categories.find(c => c.id === selectedCategory)) {
      setSelectedCategory(null);
    }
  }, [categories, selectedCategory]);

  // Electron integration: drag-and-drop URL
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      (window as any).electronAPI.onAddUrl((url: string) => {
        setInitialFormData({ url });
        setShowAddForm(true);
      });
    }
  }, []);

  // Parse URL params for browser integration (add bookmark from extension/bookmarklet)
  useEffect(() => {
    if (!loaded) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('add') === '1') {
      const data: Partial<BookmarkFormData> = {};
      const url = params.get('url') || '';
      const title = params.get('title') || '';
      const desc = params.get('description') || '';
      if (url) data.url = decodeURIComponent(url);
      if (title) data.title = decodeURIComponent(title);
      if (desc) data.description = decodeURIComponent(desc);
      if (url || title) {
        setInitialFormData(data);
        setShowAddForm(true);
        // Очищаем URL от параметров, чтобы при перезагрузке не открывалось снова
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, [loaded]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        setShowAddForm(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const input = document.querySelector<HTMLInputElement>('input[type="text"][placeholder*="Поиск"]');
        input?.focus();
      }
      if (e.key === 'Escape' && showAddForm) setShowAddForm(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showAddForm]);

  // Persist bookmarks
  const persistBookmarks = useCallback(async (data: Bookmark[]) => {
    const json = JSON.stringify(data);
    const pw = passwordRef.current;
    if (pw) {
      const enc = await encrypt(json, pw);
      localStorage.setItem('bookmarks_encrypted', enc);
      localStorage.removeItem('bookmarks');
    } else {
      localStorage.setItem('bookmarks', json);
      localStorage.removeItem('bookmarks_encrypted');
    }
  }, []);

  // Save when bookmarks change
  useEffect(() => {
    if (!loaded) return;
    persistBookmarks(bookmarks);
  }, [bookmarks, loaded, persistBookmarks]);

  // Persist categories
  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  // Загрузка без блокировки
  useEffect(() => {
    if (!locked) {
      const saved = localStorage.getItem('bookmarks');
      if (saved) {
        try { setBookmarks(JSON.parse(saved)); }
        catch { setBookmarks([]); }
      }
      setLoaded(true);
    }
  }, [locked]);

  // Разблокировка
  const handleUnlock = useCallback(async (password: string) => {
    const enc = localStorage.getItem('bookmarks_encrypted');
    if (!enc) { setLoaded(true); return; }
    try {
      const dec = await decrypt(enc, password);
      const data = JSON.parse(dec);
      if (!Array.isArray(data)) throw new Error('Invalid');
      setBookmarks(data);
      passwordRef.current = password;
      setLocked(false);
      setUnlockError(false);
      setLoaded(true);
    } catch {
      setUnlockError(true);
    }
  }, []);

  // Кнопка защиты: onSetPassword — установить пароль
  const handleSetPassword = useCallback(async () => {
    const pw = localStorage.getItem('_temp_pw');
    if (!pw) return;
    localStorage.removeItem('_temp_pw');
    const json = JSON.stringify(bookmarks);
    const enc = await encrypt(json, pw);
    passwordRef.current = pw;
    localStorage.setItem('bookmarks_encrypted', enc);
    localStorage.removeItem('bookmarks');
    setShowEncryption(false);
  }, [bookmarks]);

  // Снять защиту
  const handleRemovePassword = useCallback(async () => {
    const pw = localStorage.getItem('_temp_remove_pw');
    if (!pw) return;
    localStorage.removeItem('_temp_remove_pw');
    const enc = localStorage.getItem('bookmarks_encrypted');
    if (enc) {
      try {
        const dec = await decrypt(enc, pw);
        const data = JSON.parse(dec);
        setBookmarks(data);
        localStorage.setItem('bookmarks', dec);
        localStorage.removeItem('bookmarks_encrypted');
      } catch { return; }
    }
    passwordRef.current = null;
    setShowEncryption(false);
  }, []);

  const handleAddBookmark = useCallback((data: BookmarkFormData) => {
    const newBookmark: Bookmark = {
      id: generateId(),
      title: data.title,
      url: data.url,
      description: data.description,
      category: data.category,
      avatar: data.avatar,
      image: data.image,
      tags: data.tags,
      createdAt: new Date().toISOString()
    };
    setBookmarks(prev => [newBookmark, ...prev]);
    setShowAddForm(false);
  }, []);

  const handleEditBookmark = useCallback((id: string, data: BookmarkFormData) => {
    setBookmarks(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
  }, []);

  const handleDeleteBookmark = useCallback((id: string) => {
    const target = bookmarks.find(b => b.id === id);
    if (!target) return;
    setBookmarks(prev => prev.filter(b => b.id !== id));
    setUndoTarget(target);
  }, [bookmarks]);

  const handleUndoDelete = useCallback(() => {
    if (!undoTarget) return;
    setBookmarks(prev => [undoTarget, ...prev]);
    setUndoTarget(null);
  }, [undoTarget]);

  const handleImport = useCallback((imported: Bookmark[]) => {
    setBookmarks(prev => [...imported, ...prev]);
  }, []);

  // Drag handlers
  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    dragIndex.current = index;
    setDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '0.4';
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '';
    dragIndex.current = null;
    dragOverIndex.current = null;
    setDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    dragOverIndex.current = index;
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, dropIdx: number) => {
    e.preventDefault();
    const fromIdx = dragIndex.current;
    if (fromIdx === null || fromIdx === dropIdx) {
      setDragging(false);
      return;
    }
    setBookmarks(prev => {
      const arr = [...prev];
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(dropIdx, 0, item);
      return arr;
    });
    if (sortBy !== 'custom') setSortBy('custom');
    dragIndex.current = null;
    dragOverIndex.current = null;
    setDragging(false);
  }, [sortBy]);

  // Если locked — показываем экран разблокировки
  if (locked) {
    return <UnlockScreen onUnlock={handleUnlock} />;
  }

  // Если данные ещё не загружены
  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)' }}>
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    );
  }

  // Фильтрация + сортировка
  const filteredBookmarks = bookmarks
    .filter(b => {
      const q = search.toLowerCase();
      if (!search) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        (b.tags && b.tags.some(t => t.toLowerCase().includes(q)))
      );
    })
    .filter(b => !selectedCategory || b.category === selectedCategory);

  const sortedBookmarks = sortBy === 'custom'
    ? filteredBookmarks
    : [...filteredBookmarks].sort((a, b) => {
        switch (sortBy) {
          case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          case 'title': return a.title.localeCompare(b.title, 'ru');
          case 'category': {
            const ca = getCategoryName(a.category, categories);
            const cb = getCategoryName(b.category, categories);
            return ca.localeCompare(cb, 'ru') || a.title.localeCompare(b.title, 'ru');
          }
          default: return 0;
        }
      });

  const grouped = sortBy === 'category'
    ? sortedBookmarks.reduce<Record<string, Bookmark[]>>((acc, b) => {
        (acc[b.category] = acc[b.category] || []).push(b);
        return acc;
      }, {})
    : null;

  const isEncrypted = !!passwordRef.current;

  const countLabel = () => {
    const n = bookmarks.length;
    if (n === 0) return 'нет закладок';
    if (n === 1) return '1 закладка';
    if (n >= 2 && n <= 4) return `${n} закладки`;
    return `${n} закладок`;
  };

  return (
    <div className="min-h-screen transition-colors duration-300"
      style={{ background: 'linear-gradient(to bottom right, var(--bg-gradient-from), var(--bg-gradient-to))' }}>
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-8">

        {/* ===== HEADER ===== */}
        <header className={`${miniMode ? 'mb-3' : 'mb-6'} text-center md:text-left md:flex md:items-center md:justify-between`}>
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <BookmarkIcon size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Bookmarks Manager</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {countLabel()}
                {isEncrypted && ' 🔒'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4 md:mt-0 justify-center md:justify-end">
            {!miniMode && (
              <button onClick={() => setShowEncryption(true)}
                className="p-2.5 rounded-xl transition-colors shadow-sm"
                style={{ background: 'var(--muted-bg)', color: isEncrypted ? '#10b981' : 'var(--text-secondary)' }}
                title={isEncrypted ? 'Защита активна' : 'Защитить паролем'}>
                {isEncrypted ? <Lock size={18} /> : <Unlock size={18} />}
              </button>
            )}
            <button onClick={() => setDark(!dark)}
              className="p-2.5 rounded-xl transition-colors shadow-sm"
              style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
              title={dark ? 'Светлая тема' : 'Тёмная тема'}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {!miniMode && (
              <button onClick={() => setShowCategoryManager(true)}
                className="p-2.5 rounded-xl transition-colors shadow-sm"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
                title="Управление категориями">
                <Settings2 size={18} />
              </button>
            )}
            {!miniMode && (
              <button onClick={() => setShowStatistics(true)}
                className="p-2.5 rounded-xl transition-colors shadow-sm"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
                title="Статистика">
                <BarChart3 size={18} />
              </button>
            )}
            {!miniMode && (
              <button onClick={() => setShowLinkChecker(true)}
                className="p-2.5 rounded-xl transition-colors shadow-sm"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
                title="Проверка ссылок">
                <ExternalLink size={18} />
              </button>
            )}
            {!miniMode && (
              <button onClick={() => setShowIntegration(true)}
                className="p-2.5 rounded-xl transition-colors shadow-sm"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
                title="Интеграция с браузером">
                <Globe size={18} />
              </button>
            )}
            {!miniMode && (
              <button onClick={() => setShowAddForm(true)}
                className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium transition-colors shadow-md">
                <Plus size={18} /> Добавить
              </button>
            )}
          </div>
        </header>

        {/* ===== SEARCH / FILTERS / IMPORT ===== */}
        {!miniMode && (
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <SearchBar value={search} onChange={setSearch} />
            <FilterBar
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
            <ImportExport bookmarks={bookmarks} categories={categories} onImport={handleImport} />
            {/* Переключатель макета */}
            <div className="flex items-center gap-1 p-1 rounded-xl ml-auto"
              style={{ background: 'var(--muted-bg)' }}>
              {LAYOUT_OPTIONS.map(opt => (
                <button key={opt.id}
                  onClick={() => setLayoutMode(opt.id)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg transition-all"
                  style={{
                    background: layoutMode === opt.id ? 'var(--accent-bg)' : 'transparent',
                    color: layoutMode === opt.id ? 'var(--accent)' : 'var(--text-secondary)'
                  }}
                  title={opt.name}>
                  {opt.icon} {opt.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== MOBILE ADD ===== */}
        {!miniMode && !showAddForm && (
          <button onClick={() => setShowAddForm(true)}
            className="md:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium transition-colors shadow-md mb-4">
            <Plus size={18} /> Добавить закладку
          </button>
        )}

        {/* ===== ADD FORM ===== */}
        {showAddForm && (
          <div className="mb-6 animate-fade-in">
            <BookmarkForm
              categories={categories}
              onSave={handleAddBookmark}
              onCancel={() => { setShowAddForm(false); setInitialFormData(null); }}
              onManageCategories={() => setShowCategoryManager(true)}
              initialData={initialFormData}
            />
          </div>
        )}

        {/* ===== MAIN CONTENT ===== */}
        {sortedBookmarks.length === 0 ? (
          <div className={`text-center ${miniMode ? 'py-8' : 'py-16'}`}>
            {!miniMode && <div className="text-6xl mb-4">🔖</div>}
            <h2 className={`${miniMode ? 'text-sm' : 'text-lg'} font-semibold mb-2`} style={{ color: 'var(--text-secondary)' }}>
              {search || selectedCategory ? 'Ничего не найдено' : 'Пока нет закладок'}
            </h2>
            {!miniMode && (
              <p className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
                {search || selectedCategory
                  ? 'Попробуйте изменить параметры поиска'
                  : 'Нажмите "Добавить" чтобы создать первую закладку'}
              </p>
            )}
            {!search && !selectedCategory && (
              <button onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium transition-colors shadow-md">
                <Plus size={18} /> Добавить закладку
              </button>
            )}
          </div>
        ) : grouped ? (
          <div className="space-y-6 animate-fade-in">
            {Object.entries(grouped).map(([catId, items]) => (
              <section key={catId}>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b"
                  style={{ borderColor: getCategoryColor(catId, categories) + '40', color: 'var(--text-secondary)' }}>
                  <h2 className="text-sm font-semibold uppercase tracking-wider">
                    {getCategoryName(catId, categories)}
                  </h2>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({items.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  onDragOver={e => e.preventDefault()}>
                  {items.map((b, i) => (
                    <div key={b.id} draggable
                      onDragStart={e => handleDragStart(e, i)}
                      onDragEnd={handleDragEnd}
                      onDragOver={e => handleDragOver(e, i)}
                      onDrop={e => handleDrop(e, i)}
                      className={dragging ? 'cursor-grabbing' : ''}>
                      <BookmarkCard bookmark={b} categories={categories}
                        onDelete={handleDeleteBookmark} onEdit={handleEditBookmark} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className={`
            ${layoutMode === 'list'
              ? 'flex flex-col gap-2'
              : layoutMode === 'grid-2'
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
              : layoutMode === 'grid-4'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
            }
            ${miniMode ? 'gap-2' : ''}
            animate-fade-in
          `} onDragOver={e => e.preventDefault()}>
            {sortedBookmarks.map((b, i) => (
              <div key={b.id} draggable
                onDragStart={e => handleDragStart(e, i)}
                onDragEnd={handleDragEnd}
                onDragOver={e => handleDragOver(e, i)}
                onDrop={e => handleDrop(e, i)}
                className={`transition-shadow rounded-xl ${dragging ? 'cursor-grabbing' : ''}`}
                style={dragOverIndex.current === i && dragIndex.current !== i && dragging
                  ? { boxShadow: '0 -3px 0 #6366f1' }
                  : {}}>
                <BookmarkCard bookmark={b} categories={categories}
                  onDelete={handleDeleteBookmark} onEdit={handleEditBookmark} />
              </div>
            ))}
          </div>
        )}
      </div>{/* .max-w-6xl (main content) */}

      {/* ===== FAB — Плавающая кнопка добавления ===== */}
      {!miniMode && !showAddForm && (
        <button onClick={() => setShowAddForm(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          title="Добавить закладку">
          <Plus size={24} />
        </button>
      )}

      {/* ===== UNDO TOAST ===== */}
      {undoTarget && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 rounded-xl shadow-2xl animate-slide-up"
          style={{ background: '#1e293b', color: '#e2e8f0' }}>
          <span className="text-sm">«{undoTarget.title}» удалена</span>
          <button onClick={handleUndoDelete}
            className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-lg transition-colors">
            Отменить
          </button>
          <button onClick={() => setUndoTarget(null)} className="transition-colors" style={{ color: '#64748b' }}>
            ✕
          </button>
        </div>
      )}

      {/* ===== CATEGORY MANAGER ===== */}
      {showCategoryManager && (
        <CategoryManager
          categories={categories}
          onSave={setCategories}
          onClose={() => setShowCategoryManager(false)}
        />
      )}

      {/* ===== STATISTICS ===== */}
      {showStatistics && (
        <Statistics
          bookmarks={bookmarks}
          categories={categories}
          onClose={() => setShowStatistics(false)}
        />
      )}

      {/* ===== LINK CHECKER ===== */}
      {showLinkChecker && (
        <LinkChecker
          bookmarks={bookmarks}
          onClose={() => setShowLinkChecker(false)}
        />
      )}

      {/* ===== ENCRYPTION SETTINGS ===== */}
      {showEncryption && (
        <EncryptionSettings
          isEncrypted={isEncrypted}
          onSetPassword={handleSetPassword}
          onRemovePassword={handleRemovePassword}
          onClose={() => setShowEncryption(false)}
        />
      )}

      {/* ===== BROWSER INTEGRATION ===== */}
      {showIntegration && (
        <BrowserIntegration onClose={() => setShowIntegration(false)} />
      )}
    </div>
  );
}
