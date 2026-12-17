import type { StorageLike } from '../services/storage';

/**
 * Deterministic in-memory Web Storage. Methods live on the prototype so
 * tests can use `vi.spyOn(storage, 'setItem').mockImplementation(...)` to
 * simulate quota/denied errors.
 */
export class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }

  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }
}

export function quotaError(): DOMException {
  return new DOMException('The quota has been exceeded.', 'QuotaExceededError');
}

export function securityError(): DOMException {
  return new DOMException('Access denied.', 'SecurityError');
}
