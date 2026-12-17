import { z } from 'zod';

/** Validates a real calendar date in YYYY-MM-DD form (e.g. rejects 2025-02-30). */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number) as [number, number, number];
  if (y < 1900 || y > 2200) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export const IsoDateSchema = z
  .string()
  .refine(isValidIsoDate, { message: 'Enter a real calendar date (YYYY-MM-DD).' });

/** Today's date in the user's local time zone as YYYY-MM-DD. */
export function todayIsoLocal(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const UuidSchema = z.string().uuid({ message: 'Invalid record identifier.' });

export const FiniteNumberSchema = z
  .number({ invalid_type_error: 'Enter a number.' })
  .refine((n) => Number.isFinite(n), { message: 'Enter a finite number.' });

export const TriStateSchema = z.enum(['yes', 'no', 'unspecified']);

export const MAX_RESULTS = 2000;
export const MAX_LAB_LABEL = 120;
export const MAX_NOTE = 1000;
