import {
  APP_ID,
  CURRENT_SCHEMA_VERSION,
  ExportEnvelopeSchema,
  type AppState,
  type ExportEnvelope,
} from '../schemas';

/**
 * Pure: builds the complete versioned export envelope.
 * Unknown root-level fields carried in state (from earlier compatible
 * imports) are written back at the envelope root; known fields are
 * written last so extension data can never override them.
 */
export function buildExportPackage(state: AppState, now: Date): ExportEnvelope {
  const { schemaVersion: _v, profile, results, settings, preservedExtensions, ...unknownRoot } = state;
  const envelope = {
    ...unknownRoot,
    app: APP_ID,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    profile,
    results,
    settings,
    extensions: preservedExtensions,
  };
  // Guarantees we never emit something our own importer would reject.
  return ExportEnvelopeSchema.parse(envelope);
}

/** Inverse of buildExportPackage, used by the import pipeline. */
export function envelopeToState(envelope: ExportEnvelope): Record<string, unknown> {
  const { app: _app, schemaVersion, exportedAt: _at, profile, results, settings, extensions, ...unknownRoot } = envelope;
  return {
    ...unknownRoot,
    schemaVersion,
    profile,
    results,
    settings,
    preservedExtensions: extensions,
  };
}

export function exportFileName(prefix: string, ext: string, now: Date): string {
  const stamp = now.toISOString().slice(0, 10);
  return `${prefix}-${stamp}.${ext}`;
}
