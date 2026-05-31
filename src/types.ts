export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  createdAt: string;
  category: string;
  avatar: string;
  image: string;
  tags?: string[];
}

export interface BookmarkFormData {
  title: string;
  url: string;
  description: string;
  category: string;
  avatar: string;
  image: string;
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  builtIn: boolean;
  parentId?: string; // для иерархических категорий
}

// Встроенные категории по умолчанию
export const BUILT_IN_CATEGORIES: Category[] = [
  { id: 'work', name: 'Работа', icon: '💼', color: '#6366f1', builtIn: true },
  { id: 'study', name: 'Учёба', icon: '📚', color: '#f59e0b', builtIn: true },
  { id: 'entertainment', name: 'Развлечения', icon: '🎮', color: '#ec4899', builtIn: true },
  { id: 'shopping', name: 'Покупки', icon: '🛒', color: '#10b981', builtIn: true },
  { id: 'travel', name: 'Путешествия', icon: '✈️', color: '#3b82f6', builtIn: true },
  { id: 'other', name: 'Другое', icon: '🔖', color: '#6b7280', builtIn: true }
];

// Категории по умолчанию для первого запуска
export const DEFAULT_CATEGORIES = BUILT_IN_CATEGORIES;

export const AVATARS = [
  { id: 'default', url: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'tech', url: 'https://images.pexels.com/photos/3769022/pexels-photo-3769022.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'nature', url: 'https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'business', url: 'https://images.pexels.com/photos/375880/pexels-photo-375880.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'creative', url: 'https://images.pexels.com/photos/3772510/pexels-photo-3772510.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' }
];

export function getCategoryName(id: string, categories: Category[]): string {
  return categories.find(c => c.id === id)?.name ?? 'Другое';
}

export function getCategoryIcon(id: string, categories: Category[]): string {
  return categories.find(c => c.id === id)?.icon ?? '🔖';
}

export function getCategoryColor(id: string, categories: Category[]): string {
  return categories.find(c => c.id === id)?.color ?? '#6b7280';
}

export const DEFAULT_FORM_DATA: BookmarkFormData = {
  title: '',
  url: '',
  description: '',
  category: 'other',
  avatar: AVATARS[0].url,
  image: '',
  tags: []
};

export const SORT_OPTIONS = [
  { id: 'newest', name: 'Сначала новые' },
  { id: 'oldest', name: 'Сначала старые' },
  { id: 'title', name: 'По названию' },
  { id: 'category', name: 'По категории' },
  { id: 'custom', name: 'Вручную' }
] as const;

export type SortOption = typeof SORT_OPTIONS[number]['id'];

export type LayoutMode = 'list' | 'grid-2' | 'grid-3' | 'grid-4';

export const LAYOUT_OPTIONS: { id: LayoutMode; name: string; icon: string }[] = [
  { id: 'list', name: 'Строка', icon: '⊞' },
  { id: 'grid-2', name: '2 колонки', icon: '▦' },
  { id: 'grid-3', name: '3 колонки', icon: '▤' },
  { id: 'grid-4', name: '4 колонки', icon: '▨' }
];

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
