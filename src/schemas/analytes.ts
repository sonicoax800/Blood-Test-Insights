/**
 * Supported analytes, their canonical units, accepted input units and
 * plausibility limits. Plausibility limits reject typing errors and
 * physically impossible values; they are NOT clinical reference ranges.
 */

export const ANALYTE_KEYS = [
  'ferritin',
  'haemoglobin',
  'tsat',
  'serumIron',
  'transferrin',
  'tibc',
  'mcv',
  'mch',
  'crp',
  'b12',
  'folate',
] as const;

export type AnalyteKey = (typeof ANALYTE_KEYS)[number];

export interface InputUnit {
  /** Unit label as written on lab reports. */
  unit: string;
  /** Multiply the entered value by this to get the canonical unit. */
  toCanonical: number;
}

export interface AnalyteDefinition {
  key: AnalyteKey;
  label: string;
  shortLabel: string;
  canonicalUnit: string;
  inputUnits: readonly InputUnit[];
  /** Inclusive plausibility limits in canonical units. */
  min: number;
  max: number;
  /** Core analytes are shown by default; others sit under "More results". */
  core: boolean;
  /** True when the app has published-threshold display logic for this analyte. */
  hasThresholdLogic: boolean;
  /** Numeric step for form inputs. */
  step: number;
}

export const ANALYTES: Readonly<Record<AnalyteKey, AnalyteDefinition>> = {
  ferritin: {
    key: 'ferritin',
    label: 'Ferritin',
    shortLabel: 'Ferritin',
    canonicalUnit: 'µg/L',
    // µg/L and ng/mL are numerically identical.
    inputUnits: [
      { unit: 'µg/L', toCanonical: 1 },
      { unit: 'ng/mL', toCanonical: 1 },
    ],
    min: 0,
    max: 100000,
    core: true,
    hasThresholdLogic: true,
    step: 0.01,
  },
  haemoglobin: {
    key: 'haemoglobin',
    label: 'Haemoglobin (Hb)',
    shortLabel: 'Hb',
    canonicalUnit: 'g/L',
    inputUnits: [
      { unit: 'g/L', toCanonical: 1 },
      { unit: 'g/dL', toCanonical: 10 },
    ],
    min: 10,
    max: 300,
    core: true,
    hasThresholdLogic: true,
    step: 0.1,
  },
  tsat: {
    key: 'tsat',
    label: 'Transferrin saturation (TSAT)',
    shortLabel: 'TSAT',
    canonicalUnit: '%',
    inputUnits: [{ unit: '%', toCanonical: 1 }],
    min: 0,
    max: 100,
    core: true,
    hasThresholdLogic: true,
    step: 0.1,
  },
  serumIron: {
    key: 'serumIron',
    label: 'Serum iron',
    shortLabel: 'Serum iron',
    canonicalUnit: 'µmol/L',
    // 1 µmol/L iron = 5.585 µg/dL
    inputUnits: [
      { unit: 'µmol/L', toCanonical: 1 },
      { unit: 'µg/dL', toCanonical: 1 / 5.585 },
    ],
    min: 0,
    max: 200,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
  transferrin: {
    key: 'transferrin',
    label: 'Transferrin',
    shortLabel: 'Transferrin',
    canonicalUnit: 'g/L',
    inputUnits: [
      { unit: 'g/L', toCanonical: 1 },
      { unit: 'mg/dL', toCanonical: 0.01 },
    ],
    min: 0,
    max: 10,
    core: false,
    hasThresholdLogic: false,
    step: 0.01,
  },
  tibc: {
    key: 'tibc',
    label: 'Total iron-binding capacity (TIBC)',
    shortLabel: 'TIBC',
    canonicalUnit: 'µmol/L',
    inputUnits: [
      { unit: 'µmol/L', toCanonical: 1 },
      { unit: 'µg/dL', toCanonical: 1 / 5.585 },
    ],
    min: 0,
    max: 300,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
  mcv: {
    key: 'mcv',
    label: 'Mean cell volume (MCV)',
    shortLabel: 'MCV',
    canonicalUnit: 'fL',
    inputUnits: [{ unit: 'fL', toCanonical: 1 }],
    min: 30,
    max: 200,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
  mch: {
    key: 'mch',
    label: 'Mean cell haemoglobin (MCH)',
    shortLabel: 'MCH',
    canonicalUnit: 'pg',
    inputUnits: [{ unit: 'pg', toCanonical: 1 }],
    min: 5,
    max: 100,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
  crp: {
    key: 'crp',
    label: 'C-reactive protein (CRP)',
    shortLabel: 'CRP',
    canonicalUnit: 'mg/L',
    inputUnits: [
      { unit: 'mg/L', toCanonical: 1 },
      { unit: 'mg/dL', toCanonical: 10 },
    ],
    min: 0,
    max: 1000,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
  b12: {
    key: 'b12',
    label: 'Vitamin B12',
    shortLabel: 'B12',
    canonicalUnit: 'ng/L',
    // ng/L and pg/mL are numerically identical. pmol/L is display-only
    // (not converted) until a conversion is clinically specified.
    inputUnits: [
      { unit: 'ng/L', toCanonical: 1 },
      { unit: 'pg/mL', toCanonical: 1 },
    ],
    min: 0,
    max: 20000,
    core: false,
    hasThresholdLogic: false,
    step: 1,
  },
  folate: {
    key: 'folate',
    label: 'Folate (serum)',
    shortLabel: 'Folate',
    canonicalUnit: 'µg/L',
    inputUnits: [
      { unit: 'µg/L', toCanonical: 1 },
      { unit: 'ng/mL', toCanonical: 1 },
    ],
    min: 0,
    max: 100,
    core: false,
    hasThresholdLogic: false,
    step: 0.1,
  },
};

export const CORE_ANALYTES: readonly AnalyteKey[] = ANALYTE_KEYS.filter((k) => ANALYTES[k].core);
export const OPTIONAL_ANALYTES: readonly AnalyteKey[] = ANALYTE_KEYS.filter((k) => !ANALYTES[k].core);
export const TREND_ANALYTES: readonly AnalyteKey[] = ['ferritin', 'haemoglobin', 'tsat'];

/** Convert an entered value to canonical units, rounding away float noise. */
export function toCanonical(key: AnalyteKey, value: number, unit: string): number {
  const def = ANALYTES[key];
  const u = def.inputUnits.find((iu) => iu.unit === unit);
  if (!u) throw new Error(`Unsupported unit "${unit}" for ${def.label}`);
  const converted = value * u.toCanonical;
  return Math.round(converted * 1e6) / 1e6;
}
