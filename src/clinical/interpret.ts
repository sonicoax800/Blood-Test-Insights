/**
 * Pure, deterministic comparison of user-entered figures against the
 * published thresholds in rules.ts. Produces educational statements only:
 * no diagnosis, no urgency, no treatment, no "healthy" reassurance.
 */
import type { Measurement, Measurements } from '../schemas/bloodTest';
import type { Profile } from '../schemas/profile';
import {
  CRP_INFLAMMATION_LIMIT,
  CRP_RULE,
  FERRITIN_BANDS,
  FERRITIN_HIGH,
  FERRITIN_LIMITS,
  HB_LIMITS,
  HB_RULES,
  NOTICES,
  TSAT_LIMIT,
  TSAT_RULES,
  type ThresholdRule,
} from './rules';

export interface Finding {
  ruleId: string;
  message: string;
  scope: string;
  sourceIds: readonly string[];
}

export interface Notice {
  id: string;
  message: string;
  sourceIds: readonly string[];
}

export type GateReason = 'pregnancy' | 'pregnancy-unknown' | 'inflammation' | 'sex-unspecified';

export interface AnalyteInterpretation {
  analyte: 'ferritin' | 'haemoglobin' | 'tsat';
  value: number;
  unit: string;
  labRange: { low?: number; high?: number } | null;
  /** Comparison against the laboratory's own interval, reported separately. */
  labRangeComparison: 'below-lab-range' | 'within-lab-range' | 'above-lab-range' | 'no-lab-range';
  findings: Finding[];
  /** Present when automatic comparison was deliberately not applied. */
  gate: { reason: GateReason; notice: Notice } | null;
}

export interface Interpretation {
  ferritin: AnalyteInterpretation | null;
  haemoglobin: AnalyteInterpretation | null;
  tsat: AnalyteInterpretation | null;
  /** Context notices that apply to the whole result set. */
  notices: Notice[];
}

function findingFrom(rule: ThresholdRule): Finding {
  return { ruleId: rule.id, message: rule.message, scope: rule.scope, sourceIds: rule.sourceIds };
}

function labComparison(m: Measurement): AnalyteInterpretation['labRangeComparison'] {
  const { labRangeLow: low, labRangeHigh: high, value } = m;
  if (low === undefined && high === undefined) return 'no-lab-range';
  if (low !== undefined && value < low) return 'below-lab-range';
  if (high !== undefined && value > high) return 'above-lab-range';
  return 'within-lab-range';
}

function labRangeOf(m: Measurement): AnalyteInterpretation['labRange'] {
  if (m.labRangeLow === undefined && m.labRangeHigh === undefined) return null;
  const r: { low?: number; high?: number } = {};
  if (m.labRangeLow !== undefined) r.low = m.labRangeLow;
  if (m.labRangeHigh !== undefined) r.high = m.labRangeHigh;
  return r;
}

/**
 * Known not to be pregnant: explicitly "no", or the lab reference category is
 * male, or post-menopausal. An explicit "yes" always wins.
 */
export function isKnownNotPregnant(profile: Profile): boolean {
  if (profile.pregnancyStatus === 'yes') return false;
  if (profile.pregnancyStatus === 'no') return true;
  return profile.sexFromLabReference === 'male' || profile.menopauseStatus === 'post';
}

export function hasInflammationContext(profile: Profile, measurements: Measurements): boolean {
  if (profile.inflammationFlag === 'yes') return true;
  const crp = measurements.crp;
  return crp !== undefined && Number.isFinite(crp.value) && crp.value > CRP_INFLAMMATION_LIMIT;
}

/** Menstruation status for WHO high-ferritin populations; null when unknown. */
function menstruatingStatus(profile: Profile): 'menstruating' | 'non-menstruating' | null {
  if (profile.sexFromLabReference === 'male') return 'non-menstruating';
  if (profile.sexFromLabReference === 'female') {
    if (profile.menopauseStatus === 'post') return 'non-menstruating';
    if (profile.menopauseStatus === 'pre') return 'menstruating';
  }
  // peri, na, unspecified, or sex unspecified: unknown.
  return null;
}

export type FerritinBand = keyof typeof FERRITIN_BANDS;

export function ferritinBand(value: number): FerritinBand {
  if (value < FERRITIN_LIMITS.absentStores) return 'below15';
  if (value < FERRITIN_LIMITS.lowStores) return 'from15to30';
  if (value <= FERRITIN_LIMITS.practicalCutoff) return 'from30to45';
  return 'above45';
}

export function interpretFerritin(m: Measurement, profile: Profile, measurements: Measurements): AnalyteInterpretation {
  const base: AnalyteInterpretation = {
    analyte: 'ferritin',
    value: m.value,
    unit: m.unit,
    labRange: labRangeOf(m),
    labRangeComparison: labComparison(m),
    findings: [],
    gate: null,
  };
  if (profile.pregnancyStatus === 'yes') {
    return { ...base, gate: { reason: 'pregnancy', notice: NOTICES.pregnancy } };
  }
  if (hasInflammationContext(profile, measurements)) {
    return { ...base, gate: { reason: 'inflammation', notice: NOTICES.inflammation } };
  }
  if (!isKnownNotPregnant(profile)) {
    return { ...base, gate: { reason: 'pregnancy-unknown', notice: NOTICES.pregnancyUnknown } };
  }

  const findings: Finding[] = [findingFrom(FERRITIN_BANDS[ferritinBand(m.value)])];

  const status = menstruatingStatus(profile);
  const highLimit =
    status === 'menstruating'
      ? FERRITIN_HIGH.menstruatingWomen
      : status === 'non-menstruating'
        ? FERRITIN_HIGH.nonMenstruatingWomenAndMen
        : null;
  if (highLimit !== null && m.value > highLimit) {
    findings.push({
      ...findingFrom(FERRITIN_HIGH.rule),
      scope: `${status === 'menstruating' ? 'Apparently healthy menstruating women: above 150' : 'Apparently healthy non-menstruating women and men: above 200'} µg/L (WHO risk-of-overload assessment threshold)`,
    });
  } else if (highLimit === null && m.value > FERRITIN_HIGH.menstruatingWomen) {
    findings.push({
      ruleId: NOTICES.highFerritinPopulationUnknown.id,
      message: NOTICES.highFerritinPopulationUnknown.message,
      scope: 'Population not known from profile',
      sourceIds: NOTICES.highFerritinPopulationUnknown.sourceIds,
    });
  }
  return { ...base, findings };
}

export function interpretHaemoglobin(m: Measurement, profile: Profile): AnalyteInterpretation {
  const base: AnalyteInterpretation = {
    analyte: 'haemoglobin',
    value: m.value,
    unit: m.unit,
    labRange: labRangeOf(m),
    labRangeComparison: labComparison(m),
    findings: [],
    gate: null,
  };
  if (profile.pregnancyStatus === 'yes') {
    return { ...base, gate: { reason: 'pregnancy', notice: NOTICES.pregnancy } };
  }
  if (profile.sexFromLabReference === 'unspecified') {
    return { ...base, gate: { reason: 'sex-unspecified', notice: NOTICES.sexUnspecifiedHb } };
  }
  if (!isKnownNotPregnant(profile)) {
    return { ...base, gate: { reason: 'pregnancy-unknown', notice: NOTICES.pregnancyUnknown } };
  }
  const female = profile.sexFromLabReference === 'female';
  const limit = female ? HB_LIMITS.female : HB_LIMITS.male;
  const below = m.value < limit;
  const rule = female
    ? below
      ? HB_RULES.belowFemale
      : HB_RULES.notBelowFemale
    : below
      ? HB_RULES.belowMale
      : HB_RULES.notBelowMale;
  return { ...base, findings: [findingFrom(rule)] };
}

export function interpretTsat(m: Measurement): AnalyteInterpretation {
  return {
    analyte: 'tsat',
    value: m.value,
    unit: m.unit,
    labRange: labRangeOf(m),
    labRangeComparison: labComparison(m),
    findings: [findingFrom(m.value < TSAT_LIMIT ? TSAT_RULES.below : TSAT_RULES.notBelow)],
    gate: null,
  };
}

/** Interpret one dated set of measurements against the profile. */
export function interpretMeasurements(measurements: Measurements, profile: Profile): Interpretation {
  const ferritin = measurements.ferritin ? interpretFerritin(measurements.ferritin, profile, measurements) : null;
  const haemoglobin = measurements.haemoglobin ? interpretHaemoglobin(measurements.haemoglobin, profile) : null;
  const tsat = measurements.tsat ? interpretTsat(measurements.tsat) : null;

  const notices: Notice[] = [];

  if (measurements.crp && measurements.crp.value > CRP_INFLAMMATION_LIMIT) {
    notices.push({ id: CRP_RULE.id, message: CRP_RULE.message, sourceIds: CRP_RULE.sourceIds });
  }

  // Ferritin below a published low-store threshold with Hb not below the
  // relevant threshold. Never labelled as a diagnosis.
  const ferritinLow =
    ferritin !== null &&
    ferritin.gate === null &&
    ferritin.value < FERRITIN_LIMITS.lowStores;
  const hbNotBelow =
    haemoglobin !== null &&
    haemoglobin.gate === null &&
    haemoglobin.findings.some((f) => f.ruleId === HB_RULES.notBelowFemale.id || f.ruleId === HB_RULES.notBelowMale.id);
  if (ferritinLow && hbNotBelow) notices.push({ ...NOTICES.ferritinLowHbNotBelow });

  if (profile.menopauseStatus === 'post' && ferritin !== null) {
    notices.push({ ...NOTICES.menopausePost });
  }

  return { ferritin, haemoglobin, tsat, notices };
}
