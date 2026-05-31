import { ChevronDown } from 'lucide-react';
import { AVATARS } from '../types';
import { useEffect, useRef } from 'react';

interface AvatarPickerProps {
  selected: string;
  onChange: (url: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function AvatarPicker({ selected, onChange, isOpen, setIsOpen }: AvatarPickerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [setIsOpen]);

  const selectedAvatar = AVATARS.find(a => a.url === selected);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors"
        style={{ background: 'var(--muted-bg)', color: 'var(--text-secondary)' }}>
        {selectedAvatar ? (
          <img src={selectedAvatar.url} alt="avatar"
            className="w-5 h-5 rounded-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <span>Аватар</span>
        )}
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 rounded-xl shadow-lg z-30 p-2 w-48"
          style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
          <div className="grid grid-cols-5 gap-1.5">
            {AVATARS.map(avatar => (
              <button key={avatar.id} type="button"
                onClick={(e) => { e.stopPropagation(); onChange(avatar.url); setIsOpen(false); }}
                className={`p-0.5 rounded-lg transition-all ${
                  selected === avatar.url ? 'ring-2 ring-indigo-500 scale-110' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}>
                <img src={avatar.url} alt={avatar.id}
                  className="w-9 h-9 rounded-full object-cover"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
