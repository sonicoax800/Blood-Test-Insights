/**
 * Import pipeline (pure; no side effects until the caller commits):
 *  size limit → JSON parse → structural safety → app id / schema version →
 *  reject future versions → validate against the INCOMING version's schema →
 *  migrate stepwise → validate current envelope → map to AppState →
 *  validate AppState → build preview.
 * Commit is done separately by the app context after user confirmation.
 */
import {
  APP_ID,
  AppStateSchema,
  CURRENT_SCHEMA_VERSION,
  ENVELOPE_SCHEMAS_BY_VERSION,
  ExportEnvelopeSchema,
  type AppState,
} from '../schemas';
import { migrateToVersion } from '../migrations/registry';
import { isPlainObject, LIMITS, parseJsonSafely, UnsafeDataError } from './safeJson';
import { envelopeToState } from './exportData';
import { sortByDate } from '../clinical/trends';
import type { ZodError } from 'zod';

export interface ImportPreview {
  resultCount: number;
  firstDate: string | null;
  lastDate: string | null;
  sourceSchemaVersion: number;
  exportedAt: string;
  profileIncluded: boolean;
  preservedExtensionCount: number;
}

export type ImportOutcome =
  | { ok: true; state: AppState; preview: ImportPreview }
  | { ok: false; error: string };

function zodMessage(err: ZodError): string {
  const issue = err.issues[0];
  if (!issue) return 'The file did not pass validation.';
  const path = issue.path.length ? ` (at ${issue.path.map(String).join('.')})` : '';
  return `The file did not pass validation${path}: ${issue.message}`;
}

export function prepareImport(text: string, byteSize: number = text.length): ImportOutcome {
  if (byteSize > LIMITS.maxBytes) {
    return { ok: false, error: 'This file is larger than the 5 MB limit for backups.' };
  }

  let parsed: unknown;
  try {
    parsed = parseJsonSafely(text);
  } catch (err) {
    if (err instanceof UnsafeDataError) return { ok: false, error: err.message };
    return { ok: false, error: 'This file is not valid JSON. Choose a backup exported from this app.' };
  }

  if (!isPlainObject(parsed) || parsed.app !== APP_ID) {
    return { ok: false, error: 'This file is not a Blood Test Insights backup.' };
  }

  const version = parsed.schemaVersion;
  if (version === undefined) return { ok: false, error: 'This backup has no schema version, so it cannot be imported safely.' };
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'This backup has an invalid schema version.' };
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This backup is from a newer version of the app (schema ${version}; this app supports up to ${CURRENT_SCHEMA_VERSION}). Your existing data has not been changed.`,
    };
  }

  const incomingSchema = ENVELOPE_SCHEMAS_BY_VERSION[version];
  if (!incomingSchema) return { ok: false, error: `Schema version ${version} is not supported.` };
  const incoming = incomingSchema.safeParse(parsed);
  if (!incoming.success) return { ok: false, error: zodMessage(incoming.error) };

  let migrated: Record<string, unknown>;
  try {
    migrated = version < CURRENT_SCHEMA_VERSION ? migrateToVersion(incoming.data as Record<string, unknown>, version) : (incoming.data as Record<string, unknown>);
  } catch (err) {
    return { ok: false, error: `The backup could not be upgraded: ${err instanceof Error ? err.message : 'unknown error'}.` };
  }

  const current = ExportEnvelopeSchema.safeParse(migrated);
  if (!current.success) return { ok: false, error: zodMessage(current.error) };

  const stateResult = AppStateSchema.safeParse(envelopeToState(current.data));
  if (!stateResult.success) return { ok: false, error: zodMessage(stateResult.error) };
  const state = stateResult.data;

  const sorted = sortByDate(state.results);
  return {
    ok: true,
    state,
    preview: {
      resultCount: state.results.length,
      firstDate: sorted[0]?.date ?? null,
      lastDate: sorted[sorted.length - 1]?.date ?? null,
      sourceSchemaVersion: version,
      exportedAt: current.data.exportedAt,
      profileIncluded: true,
      preservedExtensionCount: Object.keys(state.preservedExtensions).length,
    },
  };
}
