import { Download, Upload, Bookmark } from 'lucide-react';
import type { Bookmark as BookmarkType, Category } from '../types';
import { generateId } from '../types';

interface ImportExportProps {
  bookmarks: BookmarkType[];
  categories: Category[];
  onImport: (bookmarks: BookmarkType[]) => void;
}

export function ImportExport({ bookmarks, categories, onImport }: ImportExportProps) {
  // Экспорт JSON
  const handleExport = () => {
    const data = JSON.stringify(bookmarks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookmarks-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Импорт JSON
  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!Array.isArray(data)) throw new Error('Invalid');
        if (data.some((b: unknown) => typeof b !== 'object' || !(b as Record<string, unknown>).title)) {
          throw new Error('Invalid data');
        }
        onImport(data as BookmarkType[]);
      } catch {
        alert('Ошибка: неверный формат файла');
      }
    };
    input.click();
  };

  // Импорт HTML (браузерные закладки)
  const handleImportHTML = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.html,.htm';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = parseBrowserBookmarksHTML(text);
        if (parsed.length === 0) {
          alert('Не найдено закладок в файле');
          return;
        }
        onImport(parsed);
      } catch {
        alert('Ошибка парсинга HTML-файла');
      }
    };
    input.click();
  };

  const btnStyle = {
    background: 'var(--input-bg)',
    border: '1px solid var(--input-border)',
    color: 'var(--text-secondary)',
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={handleExport}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm shadow-sm transition-colors"
        style={btnStyle} title="Экспорт в JSON">
        <Download size={16} /> Экспорт
      </button>
      <button type="button" onClick={handleImportJSON}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm shadow-sm transition-colors"
        style={btnStyle} title="Импорт из JSON">
        <Upload size={16} /> Импорт
      </button>
      <button type="button" onClick={handleImportHTML}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm shadow-sm transition-colors"
        style={btnStyle} title="Импорт из браузера (Chrome/Firefox)">
        <Bookmark size={16} /> Из браузера
      </button>
    </div>
  );
}

/** Парсинг HTML-файла закладок из Chrome/Firefox */
function parseBrowserBookmarksHTML(html: string): BookmarkType[] {
  const results: BookmarkType[] = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  // Ищем все ссылки внутри DL/DT
  const links = doc.querySelectorAll('a');
  
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('place:')) return; // пропускаем служебные
    
    const title = link.textContent?.trim() || 'Без названия';
    const addDate = link.getAttribute('add_date');
    
    // Пытаемся определить категорию из родительского <h3>
    let category = 'other';
    let parent = link.parentElement;
    while (parent) {
      const prevH3 = parent.previousElementSibling?.querySelector('h3');
      if (prevH3) {
        const folderName = prevH3.textContent?.trim().toLowerCase() || '';
        // Маппинг на наши категории
        if (folderName.includes('работ') || folderName.includes('work')) category = 'work';
        else if (folderName.includes('учёб') || folderName.includes('study') || folderName.includes('learn')) category = 'study';
        else if (folderName.includes('развл') || folderName.includes('entertain') || folderName.includes('fun') || folderName.includes('game')) category = 'entertainment';
        else if (folderName.includes('покуп') || folderName.includes('shop') || folderName.includes('buy')) category = 'shopping';
        else if (folderName.includes('путеш') || folderName.includes('travel') || folderName.includes('trip')) category = 'travel';
        break;
      }
      parent = parent.parentElement;
    }

    results.push({
      id: generateId(),
      title,
      url: href,
      description: '',
      category,
      avatar: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      image: '',
      tags: [],
      createdAt: addDate ? new Date(Number(addDate) * 1000).toISOString() : new Date().toISOString()
    });
  });

  return results;
}
