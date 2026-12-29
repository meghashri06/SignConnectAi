const LEARNING_STORAGE_KEY = 'signconnect_learned_gestures';

export function getLearnedGestures(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(LEARNING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleLearnedGesture(gesture: string): string[] {
  const current = getLearnedGestures();
  const updated = current.includes(gesture)
    ? current.filter((g) => g !== gesture)
    : [...current, gesture];

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function resetLearningProgress(): string[] {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(LEARNING_STORAGE_KEY);
  }
  return [];
}
