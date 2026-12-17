/**
 * Validated local persistence.
 *
 * - One key, one setItem call per save (atomic for Web Storage).
 * - State is validated before writing and on hydration.
 * - Callers update React state ONLY after `saveState` returns ok.
 * - Corrupt stored data is never overwritten silently: hydration reports it
 *   so the UI can offer raw export and an explicit reset.
 */
import { AppStateSchema, CURRENT_SCHEMA_VERSION, type AppState } from '../schemas';
import { assertSafeStructure, isPlainObject, parseJsonSafely } from './safeJson';
import {
  STATE_KEY,
  classifyStorageError,
  describeStorageError,
  removeAppKeys,
  type StorageErrorKind,
  type StorageLike,
} from './storage';
import { migrateToVersion } from '../migrations/registry';

export type LoadResult =
  | { status: 'empty' }
  | { status: 'ok'; state: AppState }
  | { status: 'corrupt'; raw: string; reason: string }
  | { status: 'unavailable'; reason: string };

export type SaveResult = { ok: true } | { ok: false; kind: StorageErrorKind | 'invalid'; message: string };

export function loadState(storage: StorageLike | null): LoadResult {
  if (!storage) return { status: 'unavailable', reason: describeStorageError('unavailable') };
  let raw: string | null;
  try {
    raw = storage.getItem(STATE_KEY);
  } catch (err) {
    return { status: 'unavailable', reason: describeStorageError(classifyStorageError(err)) };
  }
  if (raw === null) return { status: 'empty' };

  try {
    const parsed = parseJsonSafely(raw);
    if (!isPlainObject(parsed)) throw new Error('Stored data is not an object.');
    const version = parsed.schemaVersion;
    if (typeof version !== 'number' || !Number.isInteger(version)) throw new Error('Stored data has no valid schema version.');
    if (version > CURRENT_SCHEMA_VERSION) {
      throw new Error(`Stored data is from a newer version of the app (schema ${version}).`);
    }
    const migrated = version < CURRENT_SCHEMA_VERSION ? migrateToVersion(parsed, version) : parsed;
    const result = AppStateSchema.safeParse(migrated);
    if (!result.success) {
      const first = result.error.issues[0];
      throw new Error(`Stored data failed validation${first ? `: ${first.message}` : ''}.`);
    }
    return { status: 'ok', state: result.data };
  } catch (err) {
    return { status: 'corrupt', raw, reason: err instanceof Error ? err.message : 'Stored data could not be read.' };
  }
}

export function saveState(storage: StorageLike | null, state: AppState): SaveResult {
  if (!storage) return { ok: false, kind: 'unavailable', message: describeStorageError('unavailable') };
  const valid = AppStateSchema.safeParse(state);
  if (!valid.success) {
    return { ok: false, kind: 'invalid', message: valid.error.issues[0]?.message ?? 'The data is not valid.' };
  }
  try {
    assertSafeStructure(valid.data);
  } catch (err) {
    return { ok: false, kind: 'invalid', message: err instanceof Error ? err.message : 'The data is not valid.' };
  }
  try {
    storage.setItem(STATE_KEY, JSON.stringify(valid.data));
    return { ok: true };
  } catch (err) {
    const kind = classifyStorageError(err);
    return { ok: false, kind, message: describeStorageError(kind) };
  }
}

export function clearAppData(storage: StorageLike | null): SaveResult {
  if (!storage) return { ok: false, kind: 'unavailable', message: describeStorageError('unavailable') };
  try {
    removeAppKeys(storage);
    return { ok: true };
  } catch (err) {
    const kind = classifyStorageError(err);
    return { ok: false, kind, message: 'Your data could not be deleted from browser storage.' };
  }
}
