/**
 * Defensive JSON handling for untrusted input (imports and stored state).
 * Rejects prototype-pollution keys at any depth and enforces depth, node,
 * string-length and file-size limits BEFORE schema validation.
 */

export const DANGEROUS_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export const LIMITS = {
  maxBytes: 5 * 1024 * 1024,
  maxDepth: 24,
  maxNodes: 250_000,
  maxStringLength: 20_000,
  maxKeysPerObject: 500,
} as const;

export class UnsafeDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafeDataError';
  }
}

export function assertSafeStructure(value: unknown): void {
  let nodes = 0;
  const visit = (v: unknown, depth: number): void => {
    nodes += 1;
    if (nodes > LIMITS.maxNodes) throw new UnsafeDataError('The data contains too many items.');
    if (depth > LIMITS.maxDepth) throw new UnsafeDataError('The data is nested too deeply.');
    if (typeof v === 'string') {
      if (v.length > LIMITS.maxStringLength) throw new UnsafeDataError('The data contains an over-long text value.');
      return;
    }
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) throw new UnsafeDataError('The data contains a non-finite number.');
      return;
    }
    if (v === null || typeof v !== 'object') return;
    if (Array.isArray(v)) {
      for (const item of v) visit(item, depth + 1);
      return;
    }
    const keys = Object.keys(v);
    if (keys.length > LIMITS.maxKeysPerObject) throw new UnsafeDataError('An object in the data has too many fields.');
    for (const key of keys) {
      if (DANGEROUS_KEYS.has(key)) throw new UnsafeDataError(`The data contains a disallowed field name ("${key}").`);
      visit((v as Record<string, unknown>)[key], depth + 1);
    }
  };
  visit(value, 0);
}

/** Parse JSON text and check structure. Throws UnsafeDataError or SyntaxError. */
export function parseJsonSafely(text: string): unknown {
  if (text.length > LIMITS.maxBytes) throw new UnsafeDataError('The data is larger than the 5 MB limit.');
  const parsed: unknown = JSON.parse(text);
  assertSafeStructure(parsed);
  return parsed;
}

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
