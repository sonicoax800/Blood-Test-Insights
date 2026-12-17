import { z } from 'zod';
import { BloodTestSchema } from './bloodTest';
import { DEFAULT_PROFILE, ProfileSchema } from './profile';
import { MAX_RESULTS } from './primitives';

import { APP_ID, CURRENT_SCHEMA_VERSION } from './version';

export { APP_ID, CURRENT_SCHEMA_VERSION };

export const SettingsSchema = z
  .object({
    unitDisplay: z.enum(['canonical', 'original']),
    /** User has acknowledged the "unreviewed prototype / educational only" notice. */
    acknowledgedNotice: z.boolean(),
  })
  .passthrough();

export type Settings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  unitDisplay: 'canonical',
  acknowledgedNotice: false,
};

/** Opaque extension data: stored and exported, never interpreted or rendered. */
export const ExtensionsSchema = z.record(z.string(), z.unknown());

export const ResultsSchema = z
  .array(BloodTestSchema)
  .max(MAX_RESULTS, `A maximum of ${MAX_RESULTS} results is supported.`)
  .superRefine((results, ctx) => {
    const seen = new Set<string>();
    results.forEach((r, i) => {
      if (seen.has(r.id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Duplicate result identifier.', path: [i, 'id'] });
      }
      seen.add(r.id);
    });
  });

export const AppStateSchema = z
  .object({
    schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
    profile: ProfileSchema,
    results: ResultsSchema,
    settings: SettingsSchema,
    preservedExtensions: ExtensionsSchema,
  })
  .passthrough();

export type AppState = z.infer<typeof AppStateSchema>;

export function createDefaultState(): AppState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    profile: { ...DEFAULT_PROFILE },
    results: [],
    settings: { ...DEFAULT_SETTINGS },
    preservedExtensions: {},
  };
}
