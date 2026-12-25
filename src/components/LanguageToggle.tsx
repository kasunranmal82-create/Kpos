'use client';

import { useI18n } from '@/lib/i18n';
import { Languages } from 'lucide-react';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useI18n();

  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-full bg-slate-900/90 border border-slate-700/80 ${className}`}
    >
      <Languages className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all ${
          lang === 'en'
            ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/40'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('si')}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all font-sinhala ${
          lang === 'si'
            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/40'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        සිං
      </button>
    </div>
  );
}
