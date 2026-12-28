import { useState } from 'react';
import { BookOpen, Camera, Hand, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import type { GestureLesson } from '../types';

const LESSONS: GestureLesson[] = [
  {
    id: '1',
    name: 'Hello',
    tamilName: 'வணக்கம்',
    category: 'Greetings',
    difficulty: 'Beginner',
    description: 'Open palm raised near forehead or chest with a gentle outward wave.',
    handShapeHint: 'Open flat palm, fingers together',
  },
  {
    id: '2',
    name: 'Thank You',
    tamilName: 'நன்றி',
    category: 'Greetings',
    difficulty: 'Beginner',
    description: 'Touch fingertips to chin and move hand forward toward the listener.',
    handShapeHint: 'Flat hand, palm facing inward',
  },
  {
    id: '3',
    name: 'Help',
    tamilName: 'உதவி',
    category: 'Emergency',
    difficulty: 'Beginner',
    description: 'Place a closed fist with thumb up onto the open palm of the other hand.',
    handShapeHint: 'Two-hand gesture',
  },
  {
    id: '4',
    name: 'Water',
    tamilName: 'தண்ணீர்',
    category: 'Common Phrases',
    difficulty: 'Beginner',
    description: 'Form a "W" shape with three fingers and tap the chin gently.',
    handShapeHint: 'Index, middle, and ring fingers extended',
  },
  {
    id: '5',
    name: 'Please',
    tamilName: 'தயவுசெய்து',
    category: 'Common Phrases',
    difficulty: 'Beginner',
    description: 'Place open palm on chest and move in a gentle circular motion.',
    handShapeHint: 'Flat palm on chest',
  },
  {
    id: '6',
    name: 'One',
    tamilName: 'ஒன்று',
    category: 'Numbers',
    difficulty: 'Beginner',
    description: 'Raise the index finger upright with other fingers closed.',
    handShapeHint: 'Index finger extended',
  },
];

const CATEGORIES = ['All', 'Greetings', 'Common Phrases', 'Numbers', 'Emergency'] as const;

export function ISLLearningPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [activeLesson, setActiveLesson] = useState<GestureLesson | null>(null);

  const filtered = LESSONS.filter((lesson) => {
    const matchesCat = selectedCategory === 'All' || lesson.category === selectedCategory;
    const matchesSearch =
      lesson.name.toLowerCase().includes(search.toLowerCase()) ||
      lesson.tamilName.includes(search);
    return matchesCat && matchesSearch;
  });

  return (
    <AppShell
      title="ISL Learning Hub"
      subtitle="Explore Indian Sign Language gestures with English & Tamil references"
    >
      {/* Search & Category Filters */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gestures in English or Tamil..."
            className="w-full rounded-xl border border-slate-300 py-2 pr-4 pl-10 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Gesture Cards */}
        <div className="lg:col-span-8">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="No matching gestures"
              description="Try clearing your search or selecting a different category."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((lesson) => (
                <div
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all hover:shadow-sm ${
                    activeLesson?.id === lesson.id
                      ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {lesson.category}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-900">{lesson.name}</h3>
                      <p className="text-sm font-medium text-blue-600">{lesson.tamilName}</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Hand className="h-5 w-5" />
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{lesson.description}</p>
                  <p className="mt-2 text-xs text-slate-400">Hint: {lesson.handShapeHint}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Practice Interface Placeholder */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900">Practice Interface</h3>
            <p className="mt-1 text-xs text-slate-500">
              Select a gesture card to preview practice details.
            </p>

            <div className="mt-4 flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
              <Camera className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-xs font-medium text-slate-600">
                {activeLesson
                  ? `Selected: ${activeLesson.name} (${activeLesson.tamilName})`
                  : 'No gesture selected'}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Interactive AI practice feedback will be enabled after Phase 4.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
