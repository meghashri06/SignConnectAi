const BASE_LEARNING_STORAGE_KEY = 'signconnect_learned_gestures';

function getLearningStorageKey(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return BASE_LEARNING_STORAGE_KEY;
  }
  const userId = window.localStorage.getItem('signconnect_auth_user_id');
  return userId ? `${BASE_LEARNING_STORAGE_KEY}_${userId}` : BASE_LEARNING_STORAGE_KEY;
}

export function getLearnedGestures(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(getLearningStorageKey());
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
      window.localStorage.setItem(getLearningStorageKey(), JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function resetLearningProgress(): string[] {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(getLearningStorageKey());
  }
  return [];
}
