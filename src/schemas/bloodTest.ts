import { z } from 'zod';
import { ANALYTES, ANALYTE_KEYS, type AnalyteKey } from './analytes';
import {
  FiniteNumberSchema,
  IsoDateSchema,
  MAX_LAB_LABEL,
  MAX_NOTE,
  UuidSchema,
  todayIsoLocal,
} from './primitives';

function measurementSchemaFor(key: AnalyteKey) {
  const def = ANALYTES[key];
  const inRange = FiniteNumberSchema.refine((n) => n >= def.min && n <= def.max, {
    message: `${def.label} must be between ${def.min} and ${def.max} ${def.canonicalUnit}.`,
  });
  const bound = FiniteNumberSchema.refine((n) => n >= 0 && n <= def.max * 10, {
    message: `Lab range values for ${def.label} must be zero or more and plausible.`,
  });
  return z
    .object({
      value: inRange,
      unit: z.literal(def.canonicalUnit, {
        errorMap: () => ({ message: `${def.label} must be stored in ${def.canonicalUnit}.` }),
      }),
      labRangeLow: bound.optional(),
      labRangeHigh: bound.optional(),
      originalValue: FiniteNumberSchema.refine((n) => n >= 0, {
        message: 'Original value cannot be negative.',
      }).optional(),
      originalUnit: z
        .string()
        .max(20)
        .refine((u) => def.inputUnits.some((iu) => iu.unit === u), {
          message: `Unsupported original unit for ${def.label}.`,
        })
        .optional(),
    })
    .passthrough()
    .refine(
      (m) => m.labRangeLow === undefined || m.labRangeHigh === undefined || m.labRangeLow <= m.labRangeHigh,
      { message: 'Lab range lower limit must not exceed the upper limit.', path: ['labRangeLow'] },
    );
}

const measurementShape = Object.fromEntries(
  ANALYTE_KEYS.map((k) => [k, measurementSchemaFor(k).optional()]),
) as { [K in AnalyteKey]: z.ZodOptional<ReturnType<typeof measurementSchemaFor>> };

/** Only permitted analyte keys are accepted (`.strict()`). */
export const MeasurementsSchema = z.object(measurementShape).strict();

export type Measurements = z.infer<typeof MeasurementsSchema>;
export type Measurement = NonNullable<Measurements[AnalyteKey]>;

export const BloodTestSchema = z
  .object({
    id: UuidSchema,
    date: IsoDateSchema,
    measurements: MeasurementsSchema,
    labLabel: z.string().trim().max(MAX_LAB_LABEL, `Keep the lab/source label under ${MAX_LAB_LABEL} characters.`).optional(),
    note: z.string().max(MAX_NOTE, `Keep the note under ${MAX_NOTE} characters.`).optional(),
    /** Set only when the user explicitly confirms a future date is intentional. */
    futureDateConfirmed: z.boolean().optional(),
  })
  .passthrough()
  .superRefine((t, ctx) => {
    const count = ANALYTE_KEYS.filter((k) => t.measurements[k] !== undefined).length;
    if (count === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter at least one measurement.',
        path: ['measurements'],
      });
    }
    if (t.date > todayIsoLocal() && t.futureDateConfirmed !== true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'This date is in the future. Confirm it is intentional, or correct it.',
        path: ['date'],
      });
    }
  });

export type BloodTest = z.infer<typeof BloodTestSchema>;
