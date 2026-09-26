import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, ChevronDown, Check } from 'lucide-react';
import { useData } from '../services/dataService';

interface ThemeDropdownProps {
  compact?: boolean;
}

export const ThemeDropdown: React.FC<ThemeDropdownProps> = ({ compact = false }) => {
  const { theme, setThemeMode, t } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const themeOptions = [
    { 
      mode: 'light' as const, 
      label: t('dayModeLabel') || 'Day Mode', 
      icon: Sun,
      color: 'text-amber-500'
    },
    { 
      mode: 'dark' as const, 
      label: t('midnightModeLabel') || 'Midnight', 
      icon: Moon,
      color: 'text-indigo-400'
    },
    { 
      mode: 'system' as const, 
      label: t('systemModeLabel') || 'System Auto', 
      icon: Monitor,
      color: 'text-sky-500'
    },
  ];

  const currentOption = themeOptions.find(opt => opt.mode === (theme.mode || 'system')) || themeOptions[2];
  const CurrentIcon = currentOption.icon;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (mode: 'light' | 'dark' | 'system') => {
    setThemeMode(mode);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl border border-slate-200/70 dark:border-slate-700/70 transition-all shadow-2xs hover:border-indigo-400 dark:hover:border-indigo-500 focus:outline-none"
        title={`Theme: ${currentOption.label}`}
        aria-label="Theme Mode Dropdown"
      >
        <CurrentIcon size={15} className={`${currentOption.color} shrink-0`} />
        <ChevronDown size={11} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-1.5 w-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/10 z-50 p-1.5 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 mb-1">
            {t('themeModeLabel') || 'Theme Mode'}
          </div>
          {themeOptions.map((opt) => {
            const isSelected = (theme.mode || 'system') === opt.mode;
            const Icon = opt.icon;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => handleSelect(opt.mode)}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-xl font-medium transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon size={14} className={opt.color} />
                  <span>{opt.label}</span>
                </span>
                {isSelected && <Check size={14} className="text-indigo-600 dark:text-indigo-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
