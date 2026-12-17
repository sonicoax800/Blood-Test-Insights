import { z } from 'zod';
import { APP_ID, ExtensionsSchema, ResultsSchema, SettingsSchema } from './appState';
import { ProfileSchema } from './profile';

/**
 * Export envelope for schema version 1. Unknown top-level fields are
 * preserved via `.passthrough()`.
 */
export const ExportEnvelopeV1Schema = z
  .object({
    app: z.literal(APP_ID),
    schemaVersion: z.literal(1),
    exportedAt: z.string().datetime({ offset: true, message: 'exportedAt must be an ISO date-time.' }),
    profile: ProfileSchema,
    results: ResultsSchema,
    settings: SettingsSchema,
    extensions: ExtensionsSchema,
  })
  .passthrough();

export type ExportEnvelopeV1 = z.infer<typeof ExportEnvelopeV1Schema>;

/** The envelope schema for the current version. */
export const ExportEnvelopeSchema = ExportEnvelopeV1Schema;
export type ExportEnvelope = ExportEnvelopeV1;

/**
 * Envelope schema per supported incoming version. When version 2 is
 * genuinely introduced, add its schema here AND a 1→2 migration.
 * Do not add placeholder versions.
 */
export const ENVELOPE_SCHEMAS_BY_VERSION: Readonly<Record<number, z.ZodTypeAny>> = {
  1: ExportEnvelopeV1Schema,
};

