import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Filter, History, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import type { TranslationRecord } from '../types';
import {
  clearTranslationHistory,
  getTranslationHistory,
} from '../utils/translationHistory';

export function TranslationHistoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<'All' | 'English' | 'Tamil' | 'Both'>('All');
  const [records, setRecords] = useState<TranslationRecord[]>(() =>
    getTranslationHistory(),
  );

  const handleClearHistory = () => {
    clearTranslationHistory();
    setRecords([]);
  };

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.englishText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.tamilText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.gestureLabel.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLang = languageFilter === 'All' || rec.language === languageFilter;
    return matchesSearch && matchesLang;
  });

  return (
    <AppShell
      title="Translation History"
      subtitle="Search and filter your past ISL translations"
    >
      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by gesture, English, or Tamil text..."
            className="w-full rounded-xl border border-slate-300 py-2 pr-4 pl-10 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          {(['All', 'English', 'Tamil', 'Both'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguageFilter(lang)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                languageFilter === lang
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lang}
            </button>
          ))}
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Records or Empty State */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="No translation records found"
          description="Translation logs will be stored in PostgreSQL and displayed here once the backend is connected."
          action={
            <Link
              to="/translator"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Camera className="h-4 w-4" />
              <span>Go to Live Translator</span>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <p className="font-semibold text-slate-900">{rec.englishText}</p>
              <p className="text-sm text-indigo-600">{rec.tamilText}</p>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
