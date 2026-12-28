import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  FileText,
  History,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatCard } from '../components/StatCard';
import type { TranslationRecord } from '../types';
import { getLearnedGestures } from '../utils/learningProgress';
import { getTranslationHistory } from '../utils/translationHistory';

const TOTAL_DEMO_GESTURES = 10;

export function DashboardPage() {
  const [records, setRecords] = useState<TranslationRecord[]>(() =>
    getTranslationHistory(),
  );
  const [learnedGestures, setLearnedGestures] = useState<string[]>(() =>
    getLearnedGestures(),
  );

  useEffect(() => {
    const refreshData = () => {
      setRecords(getTranslationHistory());
      setLearnedGestures(getLearnedGestures());
    };
    window.addEventListener('focus', refreshData);
    return () => window.removeEventListener('focus', refreshData);
  }, []);

  const learningPercent = Math.round(
    (learnedGestures.length / TOTAL_DEMO_GESTURES) * 100,
  );
  const savedSentencesCount = useMemo(
    () => records.filter((r) => r.gestureLabel === 'Sentence').length,
    [records],
  );
  const recentRecords = useMemo(() => records.slice(0, 5), [records]);

  const frequentGestures = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rec of records) {
      if (rec.gestureLabel === 'Sentence') continue;
      counts.set(rec.gestureLabel, (counts.get(rec.gestureLabel) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [records]);

  return (
    <AppShell
      title="Dashboard"
      subtitle="Overview of your SignConnect AI translations, sentences, and learning progress"
    >
      {/* Quick Actions Banner */}
      <div className="mb-6 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold">Welcome to SignConnect AI</h2>
            <p className="mt-1 text-sm text-blue-100">
              Translate static hand gestures into English &amp; Tamil speech, build
              sentences, and practice demo ISL lessons.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/translator"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
            >
              <Camera className="h-4 w-4" />
              <span>Live Translator</span>
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-500/40 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-blue-500/60"
            >
              <BookOpen className="h-4 w-4" />
              <span>ISL Learning</span>
            </Link>
            <Link
              to="/history"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-500/40 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-blue-500/60"
            >
              <History className="h-4 w-4" />
              <span>History</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Demo Gestures"
          value={String(TOTAL_DEMO_GESTURES)}
          hint="Static hand classes"
          icon={<Layers className="h-5 w-5" />}
        />
        <StatCard
          label="Completed Lessons"
          value={`${learnedGestures.length} / ${TOTAL_DEMO_GESTURES}`}
          hint={`${learningPercent}% learning progress`}
          icon={<Award className="h-5 w-5" />}
        />
        <StatCard
          label="Translation Records"
          value={String(records.length)}
          hint="Saved in local history"
          icon={<Activity className="h-5 w-5" />}
        />
        <StatCard
          label="Saved Sentences"
          value={String(savedSentencesCount)}
          hint="From Sentence Builder"
          icon={<FileText className="h-5 w-5" />}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Translations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Recent Translations
            </h3>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRecords.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-slate-600">
                No translations recorded yet.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Use the Live Translator to recognize gestures or save sentences.
              </p>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {rec.gestureLabel}
                    </p>
                    <p className="text-xs text-slate-600">
                      {rec.englishText} •{' '}
                      <span className="text-indigo-600">{rec.tamilText}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {new Date(rec.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Learning Progress & Frequent Gestures */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Learning Progress
              </h3>
              <span className="text-xs font-bold text-emerald-600">
                {learningPercent}%
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${learningPercent}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              {learnedGestures.length === 0
                ? 'Start the ISL Learning Module to mark demo gestures as learned.'
                : `Completed: ${learnedGestures.join(', ')}`}
            </p>
            <Link
              to="/learn"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Continue Learning &amp; Practice</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Frequently Used Gestures
            </h3>
            {frequentGestures.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                Gesture frequency will appear here once you translate gestures.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {frequentGestures.map(([gesture, count]) => (
                  <div
                    key={gesture}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800">
                      {gesture}
                    </span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 font-semibold text-blue-700">
                      {count}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
