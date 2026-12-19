import type { AccessibilitySettings, LearningSession } from '../types/learning';

const STORAGE_PREFIX = 'conceptora_sessions_v1_';
const OFFLINE_CACHE_KEY = 'conceptora_offline_lessons_v1';
const A11Y_KEY = 'conceptora_a11y_prefs_v1';

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`;
}

export function loadLearningSessions(userId: string): LearningSession[] {
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

export function saveLearningSession(userId: string, session: LearningSession): LearningSession[] {
  const stamped: LearningSession = {
    ...session,
    syncStatus: 'local-only',
  };
  const existing = loadLearningSessions(userId);
  const idx = existing.findIndex((s) => s.id === stamped.id);
  const next = [...existing];
  if (idx >= 0) {
    next[idx] = stamped;
  } else {
    next.unshift(stamped);
  }
  const trimmed = next.slice(0, 30);
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors gracefully
  }

  // Keep offline mirror fresh when lesson is marked for offline reading
  if (stamped.savedOffline) {
    saveLessonToOfflineShelf(stamped);
  }
  return trimmed;
}

export function deleteLearningSession(userId: string, sessionId: string): LearningSession[] {
  const filtered = loadLearningSessions(userId).filter((s) => s.id !== sessionId);
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(filtered));
  } catch {
    // ignore
  }
  removeLessonFromOfflineShelf(sessionId);
  return filtered;
}

export function loadOfflineShelf(): LearningSession[] {
  try {
    const raw = window.localStorage.getItem(OFFLINE_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLessonToOfflineShelf(session: LearningSession): LearningSession {
  const cached: LearningSession = {
    ...session,
    savedOffline: true,
    cachedAt: new Date().toISOString(),
    syncStatus: 'local-only',
  };
  const existing = loadOfflineShelf().filter((s) => s.id !== cached.id);
  const next = [cached, ...existing].slice(0, 15);
  try {
    window.localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota error
  }
  return cached;
}

export function removeLessonFromOfflineShelf(sessionId: string): void {
  const next = loadOfflineShelf().filter((s) => s.id !== sessionId);
  try {
    window.localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(A11Y_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        fontSize: parsed.fontSize === 'large' || parsed.fontSize === 'xlarge' ? parsed.fontSize : 'standard',
        highContrast: Boolean(parsed.highContrast),
        reducedMotion: Boolean(parsed.reducedMotion),
      };
    }
  } catch {
    // ignore
  }
  return { fontSize: 'standard', highContrast: false, reducedMotion: false };
}

export function saveAccessibilitySettings(prefs: AccessibilitySettings): void {
  try {
    window.localStorage.setItem(A11Y_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
