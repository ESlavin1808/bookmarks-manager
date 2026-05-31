import { useState } from 'react';
import { X, ExternalLink, Code, Copy, Check } from 'lucide-react';

const BOOKMARKLET_JS = `javascript:void%20function(){let%20t=encodeURIComponent(document.title),u=encodeURIComponent(location.href);location.href='http://localhost:5173/?add=1&title='+t+'&url='+u}()`;

interface BrowserIntegrationProps {
  onClose: () => void;
}

export function BrowserIntegration({ onClose }: BrowserIntegrationProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(BOOKMARKLET_JS).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col animate-scale-in"
        style={{ background: 'var(--card-bg)' }} onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <div className="flex items-center gap-2">
            <ExternalLink size={20} style={{ color: 'var(--text-primary)' }} />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Интеграция с браузером</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">

          {/* Bookmarklet */}
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}>
              <Code size={16} /> Bookmarklet
            </h3>
            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
              Просто перетащите ссылку ниже в панель закладок браузера. 
              При нажатии на неё — откроется приложение с данными текущей страницы.
            </p>

            <a href={BOOKMARKLET_JS}
              className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}
              target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} />
              🔖 + Добавить в Bookmarks Manager
            </a>

            <div className="mt-3 flex gap-2">
              <input type="text" readOnly value={BOOKMARKLET_JS}
                className="flex-1 px-3 py-2 text-xs border rounded-lg font-mono select-all"
                style={{ background: 'var(--input-bg)', borderColor: 'var(--input-border)', color: 'var(--text-secondary)' }} />
              <button onClick={handleCopy}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs transition-colors"
                style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
          </div>

          {/* Chrome Extension */}
          <div className="border-t pt-5" style={{ borderColor: 'var(--card-border)' }}>
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}>
              🌐 Chrome-расширение
            </h3>
            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
              Полноценная кнопка на панели браузера. Показывает название и URL страницы, 
              можно добавить закладку одним кликом.
            </p>

            <div className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <p><strong>Установка:</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-1">
                <li>Откройте <code className="px-1 py-0.5 rounded" style={{ background: 'var(--muted-bg)' }}>chrome://extensions/</code></li>
                <li>Включите <strong>Режим разработчика</strong></li>
                <li>Нажмите «Загрузить распакованное расширение»</li>
                <li>Выберите папку <code className="px-1 py-0.5 rounded" style={{ background: 'var(--muted-bg)' }}>extension/</code> в папке проекта</li>
              </ol>
            </div>

            <p className="text-xs mt-4 p-3 rounded-lg" style={{ background: 'var(--muted-bg)', color: 'var(--text-muted)' }}>
              💡 Приложение должно быть запущено на <code>http://localhost:5173</code>.
              Если порт другой — отредактируйте <code>APP_URL</code> в <code>extension/popup.js</code>.
            </p>
          </div>

        </div>

        <div className="p-5 border-t flex justify-end" style={{ borderColor: 'var(--card-border)' }}>
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm transition-colors"
            style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
