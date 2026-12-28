import type { TranslationRecord } from '../types/index.ts';

const BASE_STORAGE_KEY = 'signconnect_translation_history';
const MAX_HISTORY_ITEMS = 50;

function getStorageKey(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return BASE_STORAGE_KEY;
  }
  const userId = window.localStorage.getItem('signconnect_auth_user_id');
  return userId ? `${BASE_STORAGE_KEY}_${userId}` : BASE_STORAGE_KEY;
}

export function getTranslationHistory(): TranslationRecord[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TranslationRecord[]) : [];
  } catch {
    return [];
  }
}

export function addTranslationHistory(
  entry: Omit<TranslationRecord, 'id' | 'timestamp'>,
): TranslationRecord[] {
  const existing = getTranslationHistory();

  // Avoid duplicate consecutive entries for the same gesture
  if (existing.length > 0 && existing[0].gestureLabel === entry.gestureLabel) {
    return existing;
  }

  const newRecord: TranslationRecord = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  const updated = [newRecord, ...existing].slice(0, MAX_HISTORY_ITEMS);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(getStorageKey(), JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearTranslationHistory(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(getStorageKey());
  }
}
