import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { LOCALE_LIST } from '../i18n';
import type { LocaleCode, LocaleDictionary } from '../types/baking';

interface LanguageSwitcherProps {
  currentLocale: LocaleCode;
  t: LocaleDictionary;
  onSelectLocale: (code: LocaleCode) => void;
}

export function LanguageSwitcher({ currentLocale, t, onSelectLocale }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCALE_LIST;
    return LOCALE_LIST.filter(
      (loc) =>
        loc.nativeName.toLowerCase().includes(q) ||
        loc.englishName.toLowerCase().includes(q) ||
        loc.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500/60 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="h-3.5 w-3.5 text-amber-600 shrink-0" />
        <span className="uppercase tracking-wide font-mono">{currentLocale}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.common.language}
          className="absolute end-0 z-50 mt-2 w-64 rounded-xl border border-[#E5E0D8] bg-white p-2 shadow-lg shadow-slate-900/5"
        >
          <div className="relative mb-1.5">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.searchLanguage}
              className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] py-1.5 ps-8 pe-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-2.5 py-3 text-center text-xs text-slate-500">
                {t.home.quickLookupEmpty}
              </p>
            ) : (
              filtered.map((loc) => {
                const isActive = loc.code === currentLocale;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      onSelectLocale(loc.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-50 text-amber-800 font-semibold'
                        : 'text-slate-700 hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[11px] uppercase text-slate-400 w-5 shrink-0">
                        {loc.code}
                      </span>
                      <span className="truncate">{loc.nativeName}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] text-slate-400">{loc.englishName}</span>
                      {isActive && <Check className="h-3.5 w-3.5 text-amber-600" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
