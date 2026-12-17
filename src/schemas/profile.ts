import { z } from 'zod';
import { TriStateSchema } from './primitives';

/**
 * Profile used only to choose which published thresholds apply.
 * Menopause status is independent of the sex category and is never
 * inferred from age. `.passthrough()` preserves compatible unknown
 * extension fields; they are never read by clinical logic or the UI.
 */
export const ProfileSchema = z
  .object({
    age: z
      .number()
      .int({ message: 'Age must be a whole number.' })
      .min(18, { message: 'This app is for adults aged 18 or over.' })
      .max(120, { message: 'Enter an age of 120 or under.' })
      .nullable(),
    sexFromLabReference: z.enum(['female', 'male', 'unspecified']),
    menopauseStatus: z.enum(['pre', 'peri', 'post', 'na', 'unspecified']),
    pregnancyStatus: TriStateSchema,
    diet: z.enum(['omnivore', 'vegetarian', 'vegan', 'unspecified']),
    bloodDonor: TriStateSchema,
    inflammationFlag: TriStateSchema,
  })
  .passthrough();

export type Profile = z.infer<typeof ProfileSchema>;

export const DEFAULT_PROFILE: Profile = {
  age: null,
  sexFromLabReference: 'unspecified',
  menopauseStatus: 'unspecified',
  pregnancyStatus: 'unspecified',
  diet: 'unspecified',
  bloodDonor: 'unspecified',
  inflammationFlag: 'unspecified',
};
