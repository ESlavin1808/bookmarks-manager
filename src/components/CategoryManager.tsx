import { useState } from 'react';
import { X, Plus, Trash2, Edit2, Check, ChevronRight, ChevronDown } from 'lucide-react';
import type { Category } from '../types';
import { generateId } from '../types';

const EMOJIS = ['💼', '📚', '🎮', '🛒', '✈️', '🔖', '💻', '📝', '🎨', '🎵', '📷', '🔧', '⚽', '🏠', '❤️', '⭐', '🔥', '💡', '📌', '🎯'];
const COLORS = ['#6366f1', '#f59e0b', '#ec4899', '#10b981', '#3b82f6', '#6b7280', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#84cc16', '#06b6d4'];

interface CategoryManagerProps {
  categories: Category[];
  onSave: (categories: Category[]) => void;
  onClose: () => void;
}

/** Получить дочерние категории */
function getChildren(cats: Category[], parentId?: string): Category[] {
  return cats.filter(c => c.parentId === parentId);
}

/** Развернуть плоский список в дерево с уровнями */
function buildTree(cats: Category[], parentId?: string, depth = 0): { cat: Category; depth: number }[] {
  const result: { cat: Category; depth: number }[] = [];
  const children = getChildren(cats, parentId);
  for (const child of children) {
    result.push({ cat: child, depth });
    result.push(...buildTree(cats, child.id, depth + 1));
  }
  return result;
}

export function CategoryManager({ categories, onSave, onClose }: CategoryManagerProps) {
  const [local, setLocal] = useState<Category[]>(() => JSON.parse(JSON.stringify(categories)));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editParent, setEditParent] = useState<string | undefined>(undefined);
  const [newName, setNewName] = useState('');
  const [newParent, setNewParent] = useState<string>('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const rootCats = getChildren(local, undefined);
  const tree = buildTree(local);

  // Список для выбора родителя (плоский с отступами)
  const parentOptions = tree.filter(t => t.cat.id !== editingId); // нельзя быть собственным родителем

  const toggleCollapse = (id: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = () => {
    onSave(local);
    onClose();
  };

  const addCategory = () => {
    if (!newName.trim()) return;
    const newCat: Category = {
      id: generateId(),
      name: newName.trim(),
      icon: '📁',
      color: COLORS[local.length % COLORS.length],
      builtIn: false,
      parentId: newParent || undefined
    };
    setLocal([...local, newCat]);
    setNewName('');
    setNewParent('');
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditParent(cat.parentId);
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    setLocal(local.map(c => c.id === id ? { ...c, name: editName.trim(), parentId: editParent } : c));
    setEditingId(null);
  };

  const setIcon = (id: string, icon: string) => {
    setLocal(local.map(c => c.id === id ? { ...c, icon } : c));
  };

  const setColor = (id: string, color: string) => {
    setLocal(local.map(c => c.id === id ? { ...c, color } : c));
  };

  const removeCategory = (id: string) => {
    // При удалении родителя убираем parentId у детей
    setLocal(local.filter(c => c.id !== id).map(c =>
      c.parentId === id ? { ...c, parentId: undefined } : c
    ));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
         onClick={onClose}>
      <div className="rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col animate-scale-in"
           style={{ background: 'var(--card-bg)' }}
           onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b"
             style={{ borderColor: 'var(--card-border)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Управление категориями
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors"
            style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {local.length === 0 && (
            <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>
              Нет категорий. Добавьте первую!
            </p>
          )}

          {/* Render tree */}
          {rootCats.map(cat => (
            <CategoryTreeItem
              key={cat.id}
              cat={cat}
              depth={0}
              allCats={local}
              collapsed={collapsed}
              editingId={editingId}
              editName={editName}
              editParent={editParent}
              onToggle={toggleCollapse}
              onStartEdit={startEdit}
              onSaveEdit={saveEdit}
              onSetEditName={setEditName}
              onSetEditParent={setEditParent}
              onSetIcon={setIcon}
              onSetColor={setColor}
              onDelete={removeCategory}
              parentOptions={parentOptions}
            />
          ))}

          {/* Add new */}
          <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--card-border)' }}>
            <div className="flex gap-2">
              <input type="text" placeholder="Название новой категории" value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCategory()}
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
                style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' }} />
              <button onClick={addCategory} disabled={!newName.trim()}
                className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm transition-colors disabled:opacity-50">
                <Plus size={16} /> Добавить
              </button>
            </div>
            <select value={newParent} onChange={e => setNewParent(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' }}>
              <option value="">Без родителя (корневая)</option>
              {parentOptions.map(t => (
                <option key={t.cat.id} value={t.cat.id}>
                  {'  '.repeat(t.depth + 1)}{t.cat.icon} {t.cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t flex justify-end gap-3"
             style={{ borderColor: 'var(--card-border)' }}>
          <button onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
            Отмена
          </button>
          <button onClick={handleSave}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm transition-colors">
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}

interface TreeItemProps {
  cat: Category;
  depth: number;
  allCats: Category[];
  collapsed: Set<string>;
  editingId: string | null;
  editName: string;
  editParent: string | undefined;
  onToggle: (id: string) => void;
  onStartEdit: (cat: Category) => void;
  onSaveEdit: (id: string) => void;
  onSetEditName: (n: string) => void;
  onSetEditParent: (p: string | undefined) => void;
  onSetIcon: (id: string, icon: string) => void;
  onSetColor: (id: string, color: string) => void;
  onDelete: (id: string) => void;
  parentOptions: { cat: Category; depth: number }[];
}

function CategoryTreeItem({
  cat, depth, allCats, collapsed, editingId, editName, editParent,
  onToggle, onStartEdit, onSaveEdit, onSetEditName, onSetEditParent,
  onSetIcon, onSetColor, onDelete, parentOptions
}: TreeItemProps) {
  const children = allCats.filter(c => c.parentId === cat.id);
  const isCollapsed = collapsed.has(cat.id);
  const isEditing = editingId === cat.id;

  return (
    <div>
      <div className="flex items-center gap-2 p-2.5 rounded-xl transition-colors group hover:bg-black/5 dark:hover:bg-white/5"
        style={{ marginLeft: depth * 20 }}>
        
        {/* Collapse toggle */}
        {children.length > 0 ? (
          <button onClick={() => onToggle(cat.id)} className="p-0.5 rounded transition-colors"
            style={{ color: 'var(--text-muted)' }}>
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
          </button>
        ) : <div className="w-4" />}

        {/* Icon picker */}
        <div className="relative group/icon">
          <span className="text-lg cursor-pointer">{cat.icon}</span>
          <div className="absolute top-full left-0 mt-1 hidden group-hover/icon:flex flex-wrap gap-1 p-2 rounded-xl shadow-lg z-10 w-48"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => onSetIcon(cat.id, e)}
                className="text-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Name / Edit */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-1">
              <input type="text" value={editName}
                onChange={e => onSetEditName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && onSaveEdit(cat.id)}
                className="w-full px-2 py-1 text-sm border rounded-lg"
                style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-primary)' }}
                autoFocus />
              <select value={editParent || ''} onChange={e => onSetEditParent(e.target.value || undefined)}
                className="w-full px-2 py-1 text-xs border rounded-lg"
                style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-secondary)' }}>
                <option value="">Без родителя</option>
                {parentOptions.filter(t => t.cat.id !== cat.id).map(t => (
                  <option key={t.cat.id} value={t.cat.id}>
                    {'  '.repeat(t.depth + 1)}{t.cat.icon} {t.cat.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {cat.name}
              </span>
              {cat.builtIn && (
                <span className="text-[10px] px-1.5 py-0.5 rounded"
                  style={{ background: 'var(--muted-bg)', color: 'var(--text-muted)' }}>
                  встр.
                </span>
              )}
              {children.length > 0 && (
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  ({children.length})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Color picker */}
        <div className="relative group/color">
          <div className="w-4 h-4 rounded-full cursor-pointer border-2 border-white/30"
            style={{ backgroundColor: cat.color }} />
          <div className="absolute top-full right-0 mt-1 hidden group-hover/color:flex flex-wrap gap-1 p-2 rounded-xl shadow-lg z-10 w-40"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => onSetColor(cat.id, c)}
                className="w-5 h-5 rounded-full border border-white/20 hover:scale-110 transition-transform"
                style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {isEditing ? (
            <button onClick={() => onSaveEdit(cat.id)}
              className="p-1.5 rounded-lg transition-colors text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20">
              <Check size={14} />
            </button>
          ) : (
            <button onClick={() => onStartEdit(cat)}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-muted)' }}>
              <Edit2 size={14} />
            </button>
          )}
          {!cat.builtIn && (
            <button onClick={() => onDelete(cat.id)}
              className="p-1.5 rounded-lg transition-colors text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {!isCollapsed && children.map(child => (
        <CategoryTreeItem
          key={child.id}
          cat={child}
          depth={depth + 1}
          allCats={allCats}
          collapsed={collapsed}
          editingId={editingId}
          editName={editName}
          editParent={editParent}
          onToggle={onToggle}
          onStartEdit={onStartEdit}
          onSaveEdit={onSaveEdit}
          onSetEditName={onSetEditName}
          onSetEditParent={onSetEditParent}
          onSetIcon={onSetIcon}
          onSetColor={onSetColor}
          onDelete={onDelete}
          parentOptions={parentOptions}
        />
      ))}
    </div>
  );
}
