/**
 * Thin, injectable wrapper over Web Storage so persistence can be tested
 * (including quota and access-denied failures) with a deterministic mock.
 */

export const STORAGE_PREFIX = 'blood-test-insights.';
export const STATE_KEY = `${STORAGE_PREFIX}state`;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

/** Returns window.localStorage, or null if the browser denies access. */
export function getBrowserStorage(): StorageLike | null {
  try {
    const s = window.localStorage;
    // Accessing the property can itself throw in some privacy modes.
    void s.length;
    return s;
  } catch {
    return null;
  }
}

export type StorageErrorKind = 'quota' | 'denied' | 'unavailable' | 'unknown';

export function classifyStorageError(err: unknown): StorageErrorKind {
  if (err instanceof DOMException || (typeof err === 'object' && err !== null && 'name' in err)) {
    const name = (err as { name?: string }).name;
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') return 'quota';
    if (name === 'SecurityError') return 'denied';
  }
  return 'unknown';
}

export function describeStorageError(kind: StorageErrorKind): string {
  switch (kind) {
    case 'quota':
      return 'Your browser storage for this site is full, so the change was not saved.';
    case 'denied':
      return 'Your browser blocked access to storage for this site (for example because of privacy settings), so the change was not saved.';
    case 'unavailable':
      return 'Browser storage is not available, so nothing can be saved on this device.';
    default:
      return 'The change could not be saved to browser storage.';
  }
}

/** Remove only this app's keys; unrelated site data is untouched. */
export function removeAppKeys(storage: StorageLike): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const k = storage.key(i);
    if (k !== null && k.startsWith(STORAGE_PREFIX)) keys.push(k);
  }
  for (const k of keys) storage.removeItem(k);
  return keys;
}
