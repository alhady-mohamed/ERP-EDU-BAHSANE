import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useData } from '../services/dataService';
import { AppTheme } from '../types';

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { theme, setSystemLanguage } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages: Array<{ code: AppTheme['language']; name: string; nativeName: string; flag: string }> = [
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', flag: '🇸🇴' },
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
    { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹' },
  ];

  const currentLang = languages.find(l => l.code === (theme.language || 'en')) || languages[2];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: AppTheme['language']) => {
    setSystemLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 flex items-center gap-1.5 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/90 hover:bg-white dark:bg-slate-800/90 dark:hover:bg-slate-700 rounded-xl border border-slate-200/80 dark:border-slate-700/80 transition-all shadow-2xs hover:border-[var(--color-primary)]/50 focus:outline-none cursor-pointer"
        title={`Language: ${currentLang.nativeName} (${currentLang.name})`}
        aria-label="Language Selector"
      >
        <Globe size={15} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
        <span className="hidden xl:inline text-[11px] font-bold uppercase tracking-wider">{currentLang.code}</span>
        <ChevronDown size={12} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-1.5 w-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/10 z-50 p-1.5 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 mb-1">
            Select Language
          </div>
          {languages.map((lang) => {
            const isSelected = (theme.language || 'en') === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-xl font-medium transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="text-sm">{lang.flag}</span>
                  <span>{lang.nativeName}</span>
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

export const MobileLanguagePicker: React.FC = () => {
  const { theme, setSystemLanguage } = useData();

  const languages: Array<{ code: AppTheme['language']; name: string; nativeName: string; flag: string }> = [
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', flag: '🇸🇴' },
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
    { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹' },
  ];

  return (
    <div className="grid grid-cols-2 gap-1.5 w-full">
      {languages.map((lang) => {
        const isSelected = (theme.language || 'en') === lang.code;
        return (
          <button
            key={lang.code}
            onClick={() => setSystemLanguage(lang.code)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
              isSelected
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            <span>{lang.flag}</span>
            <span className="truncate">{lang.nativeName}</span>
          </button>
        );
      })}
    </div>
  );
};
