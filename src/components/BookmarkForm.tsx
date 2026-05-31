import { useState, useRef } from 'react';
import { Save, X, Image, Loader2, Globe } from 'lucide-react';
import type { BookmarkFormData, Category } from '../types';
import { DEFAULT_FORM_DATA } from '../types';
import { CategorySelector } from './CategorySelector';
import { AvatarPicker } from './AvatarPicker';

interface BookmarkFormProps {
  categories: Category[];
  onSave: (data: BookmarkFormData) => void;
  onCancel: () => void;
  onManageCategories?: () => void;
  initialData?: Partial<BookmarkFormData>;
}

export function BookmarkForm({ categories, onSave, onCancel, onManageCategories, initialData }: BookmarkFormProps) {
  const [form, setForm] = useState<BookmarkFormData>({ ...DEFAULT_FORM_DATA, ...initialData });
  const [errors, setErrors] = useState<Partial<Record<keyof BookmarkFormData, string>>>({});
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showAvatarDropdown, setShowAvatarDropdown] = useState(false);
  const [fetching, setFetching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const inputBg = { background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof BookmarkFormData, string>> = {};
    if (!form.title.trim()) newErrors.title = 'Введите название';
    if (!form.url.trim()) {
      newErrors.url = 'Введите URL';
    } else {
      try { new URL(form.url.startsWith('http') ? form.url : `https://${form.url}`); }
      catch { newErrors.url = 'Некорректный URL'; }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({ ...form, url: form.url.startsWith('http') ? form.url : `https://${form.url}` });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setForm({ ...form, image: event.target?.result as string });
    reader.readAsDataURL(file);
  };

  const fetchUrlData = async () => {
    if (!form.url.trim()) return;
    let url = form.url;
    if (!url.startsWith('http')) url = `https://${url}`;
    setFetching(true);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
      const html = await response.text();
      const d = document.createElement('div');
      d.innerHTML = html;
      const title = d.querySelector('meta[property="og:title"]')?.getAttribute('content')
        || d.querySelector('title')?.textContent || '';
      const desc = d.querySelector('meta[property="og:description"]')?.getAttribute('content')
        || d.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const icon = d.querySelector('link[rel="icon"]') || d.querySelector('link[rel="shortcut icon"]');
      let avatar = form.avatar;
      if (icon) {
        const href = icon.getAttribute('href');
        if (href) avatar = href.startsWith('http') ? href : new URL(href, url).href;
      }
      setForm(prev => ({
        ...prev,
        title: prev.title || title.trim(),
        description: prev.description || desc.trim(),
        avatar
      }));
      if (!title && !desc) setErrors({ ...errors, url: 'Не удалось извлечь' });
    } catch {
      setErrors({ ...errors, url: 'Не удалось загрузить (CORS)' });
    } finally {
      setFetching(false);
    }
  };

  const FieldError = ({ field }: { field: keyof BookmarkFormData }) =>
    errors[field] ? <p className="text-red-500 text-xs mt-0.5">{errors[field]}</p> : null;

  const inputCls = (hasError?: boolean) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors ${
      hasError ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : ''
    }`;

  return (
    <div className="rounded-xl shadow-lg border-2 border-indigo-300 p-5 transition-all animate-scale-in"
      style={{ background: 'var(--card-bg)', color: 'var(--text-primary)' }}>
      <h3 className="font-semibold mb-4">
        {initialData ? 'Редактировать закладку' : 'Новая закладка'}
      </h3>
      <div className="space-y-3">
        {/* Название */}
        <div>
          <input type="text" placeholder="Название *" value={form.title}
            onChange={e => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: undefined }); }}
            className={inputCls(!!errors.title)} style={errors.title ? undefined : inputBg} />
          <FieldError field="title" />
        </div>

        {/* URL + кнопка загрузки */}
        <div>
          <div className="flex gap-2">
            <input type="text" placeholder="https://example.com *" value={form.url}
              onChange={e => { setForm({ ...form, url: e.target.value }); setErrors({ ...errors, url: undefined }); }}
              className={`flex-1 ${inputCls(!!errors.url)}`} style={errors.url ? undefined : inputBg} />
            {!initialData && (
              <button type="button" onClick={fetchUrlData} disabled={fetching}
                className="flex items-center gap-1 px-3 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}
                title="Загрузить название и описание из URL">
                {fetching ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
              </button>
            )}
          </div>
          <FieldError field="url" />
        </div>

        {/* Описание */}
        <textarea placeholder="Описание" value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          rows={2} className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none transition-colors"
          style={inputBg} />

        {/* Теги */}
        <input type="text" placeholder="Теги: react, typescript, node" value={form.tags.join(', ')}
          onChange={e => setForm({ ...form, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
          className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors"
          style={inputBg} />

        {/* Категория + Аватар + Изображение */}
        <div className="flex flex-wrap gap-2">
          <CategorySelector categories={categories} selected={form.category}
            onChange={cat => setForm({ ...form, category: cat })}
            isOpen={showCategoryDropdown} setIsOpen={setShowCategoryDropdown}
            onManage={onManageCategories} />
          <AvatarPicker selected={form.avatar} onChange={url => setForm({ ...form, avatar: url })}
            isOpen={showAvatarDropdown} setIsOpen={setShowAvatarDropdown} />
          <button type="button" onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
            <Image size={16} /> {form.image ? 'Изменить' : 'Изображение'}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </div>

        {form.image && (
          <div className="relative inline-block">
            <img src={form.image} alt="" className="h-20 rounded-lg object-cover shadow-sm" />
            <button onClick={() => setForm({ ...form, image: '' })}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow transition-colors">
              <X size={14} />
            </button>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors shadow-sm">
            <Save size={16} /> {initialData ? 'Сохранить' : 'Добавить'}
          </button>
          <button onClick={onCancel}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
            <X size={16} /> Отмена
          </button>
        </div>
      </div>
    </div>
  );
}
