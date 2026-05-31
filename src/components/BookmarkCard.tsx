import { useState, useRef } from 'react';
import { Trash2, Edit2, Save, X, Link as LinkIcon, Image } from 'lucide-react';
import type { Bookmark, BookmarkFormData, Category } from '../types';
import { getCategoryName, getCategoryIcon, getCategoryColor, DEFAULT_FORM_DATA } from '../types';
import { CategorySelector } from './CategorySelector';
import { AvatarPicker } from './AvatarPicker';

interface BookmarkCardProps {
  bookmark: Bookmark;
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (id: string, data: BookmarkFormData) => void;
}

export function BookmarkCard({ bookmark, categories, onDelete, onEdit }: BookmarkCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<BookmarkFormData>({ ...DEFAULT_FORM_DATA });
  const [errors, setErrors] = useState<Partial<Record<keyof BookmarkFormData, string>>>({});
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showAvatarDropdown, setShowAvatarDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoryColor = getCategoryColor(bookmark.category, categories);

  const textPrimary = { color: 'var(--text-primary)' };
  const textSecondary = { color: 'var(--text-secondary)' };
  const textMuted = { color: 'var(--text-muted)' };
  const inputBg = { background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' };
  const cardBg = { background: 'var(--card-bg)' };
  const mutedBg = { background: 'var(--muted-bg)', color: 'var(--text-secondary)' };

  const handleStartEdit = () => {
    setForm({
      title: bookmark.title,
      url: bookmark.url,
      description: bookmark.description,
      category: bookmark.category,
      avatar: bookmark.avatar,
      image: bookmark.image,
      tags: bookmark.tags || []
    });
    setErrors({});
    setIsEditing(true);
  };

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
    onEdit(bookmark.id, { ...form, url: form.url.startsWith('http') ? form.url : `https://${form.url}` });
    setIsEditing(false);
  };

  const handleCancel = () => { setIsEditing(false); setErrors({}); };
  const handleDelete = () => setShowDeleteConfirm(true);
  const confirmDelete = () => { onDelete(bookmark.id); setShowDeleteConfirm(false); };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setForm({ ...form, image: event.target?.result as string });
    reader.readAsDataURL(file);
  };

  const FieldError = ({ field }: { field: keyof BookmarkFormData }) =>
    errors[field] ? <p className="text-red-500 text-xs mt-0.5">{errors[field]}</p> : null;

  const inputCls = (hasError?: boolean) =>
    `w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors ${
      hasError ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : ''
    }`;

  if (isEditing) {
    return (
      <div className="rounded-xl shadow-md p-4 border-2 border-indigo-300 transition-all animate-scale-in" style={cardBg}>
        <div className="space-y-3">
          <div>
            <input type="text" placeholder="Название *" value={form.title}
              onChange={e => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: undefined }); }}
              className={inputCls(!!errors.title)} style={errors.title ? undefined : inputBg} />
            <FieldError field="title" />
          </div>
          <div>
            <input type="text" placeholder="https://example.com *" value={form.url}
              onChange={e => { setForm({ ...form, url: e.target.value }); setErrors({ ...errors, url: undefined }); }}
              className={inputCls(!!errors.url)} style={errors.url ? undefined : inputBg} />
            <FieldError field="url" />
          </div>
          <textarea placeholder="Описание" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={2} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none transition-colors"
            style={inputBg} />
          <input type="text" placeholder="Теги: react, typescript, node" value={form.tags.join(', ')}
            onChange={e => setForm({ ...form, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
            className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors"
            style={inputBg} />
          <div className="flex flex-wrap gap-2">
            <CategorySelector categories={categories} selected={form.category}
              onChange={cat => setForm({ ...form, category: cat })}
              isOpen={showCategoryDropdown} setIsOpen={setShowCategoryDropdown} />
            <AvatarPicker selected={form.avatar} onChange={url => setForm({ ...form, avatar: url })}
              isOpen={showAvatarDropdown} setIsOpen={setShowAvatarDropdown} />
            <button type="button" onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors" style={mutedBg}>
              <Image size={16} /> {form.image ? 'Изменить' : 'Изображение'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </div>
          {form.image && (
            <div className="relative inline-block">
              <img src={form.image} alt="preview" className="h-20 rounded-lg object-cover shadow-sm" />
              <button onClick={() => setForm({ ...form, image: '' })}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow transition-colors">
                <X size={14} />
              </button>
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <button onClick={handleSave}
              className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm transition-colors">
              <Save size={16} /> Сохранить
            </button>
            <button onClick={handleCancel}
              className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm transition-colors" style={mutedBg}>
              <X size={16} /> Отмена
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl shadow-md hover:shadow-lg transition-all group animate-scale-in" style={cardBg}>
      {bookmark.image && (
        <div className="h-36 overflow-hidden rounded-t-xl">
          <img src={bookmark.image} alt={bookmark.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm line-clamp-2 flex-1" style={textPrimary}>{bookmark.title}</h3>
          <span className="text-xs px-2 py-0.5 rounded-full text-white font-medium whitespace-nowrap"
            style={{ backgroundColor: categoryColor }}>
            {getCategoryIcon(bookmark.category, categories)} {getCategoryName(bookmark.category, categories)}
          </span>
        </div>
        {bookmark.description && (
          <p className="text-xs mt-1.5 line-clamp-2" style={textSecondary}>{bookmark.description}</p>
        )}
        {bookmark.tags && bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {bookmark.tags.map((tag, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-muted)' }}>
                {tag}
              </span>
            ))}
          </div>
        )}
        <a href={bookmark.url} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-xs mt-2 truncate max-w-full hover:underline">
          <LinkIcon size={12} />
          {bookmark.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
        </a>
        <div className="flex items-center justify-between mt-3 pt-3"
          style={{ borderTop: '1px solid var(--card-border)' }}>
          <div className="flex items-center gap-1.5">
            <img src={bookmark.avatar} alt="avatar"
              className="w-6 h-6 rounded-full object-cover border border-gray-200 dark:border-gray-600"
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            <span style={textMuted} className="text-xs">
              {new Date(bookmark.createdAt).toLocaleDateString('ru-RU')}
            </span>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={handleStartEdit}
              className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }} title="Редактировать">
              <Edit2 size={15} />
            </button>
            <button onClick={handleDelete}
              className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }} title="Удалить">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
             onClick={() => setShowDeleteConfirm(false)}>
          <div className="rounded-xl shadow-xl p-6 max-w-sm mx-4 animate-scale-in"
               style={{ background: 'var(--card-bg)' }}
               onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold" style={textPrimary}>Удалить закладку?</h3>
            <p className="text-sm mt-2" style={textSecondary}>{bookmark.title}</p>
            <div className="flex gap-3 mt-5">
              <button onClick={confirmDelete}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm transition-colors">
                Удалить
              </button>
              <button onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg text-sm transition-colors" style={mutedBg}>
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
