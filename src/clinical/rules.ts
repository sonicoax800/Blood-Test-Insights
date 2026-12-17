/**
 * CENTRALLY VERSIONED CLINICAL RULE SET.
 *
 * All numeric thresholds and the wording shown next to them live here, not
 * in JSX. Changes to this file are medical-copy changes and must go through
 * clinical change control (see CLINICAL_SOURCES.md). There is no automatic
 * guideline update mechanism.
 */

export const RULESET_META = {
  id: 'iron-adult-v1',
  version: '1.0.0',
  sourcesListedOn: '2026-12-15',
  /** null until a suitably qualified clinician signs off. */
  lastClinicallyReviewed: null as string | null,
  reviewer: null as string | null,
  reviewStatus: 'UNREVIEWED PROTOTYPE - not clinically reviewed' as const,
};

export type Operator = '<' | '<=' | '>' | '>=';

export interface ThresholdRule {
  id: string;
  analyte: 'ferritin' | 'haemoglobin' | 'tsat' | 'crp';
  /** Human-readable population scope shown next to the result. */
  scope: string;
  unit: string;
  sourceIds: readonly string[];
  message: string;
  rationale: string;
}

// ---------------------------------------------------------------------------
// Ferritin (µg/L; numerically equal to ng/mL)
// Baseline display for non-pregnant adults without known inflammation.
// Bands: <15 | 15 to <30 | 30 to 45 inclusive | >45
// ---------------------------------------------------------------------------

export const FERRITIN_SCOPE = 'Non-pregnant adults without known inflammation';

export const FERRITIN_LIMITS = {
  absentStores: 15, // value < 15
  lowStores: 30, // value < 30
  practicalCutoff: 45, // 30 <= value <= 45
} as const;

export const FERRITIN_BANDS = {
  below15: {
    id: 'ferritin-lt-15',
    analyte: 'ferritin',
    scope: FERRITIN_SCOPE,
    unit: 'µg/L',
    sourceIds: ['bsg-2021', 'who-ferritin-2020'],
    message:
      'Below 15, a threshold associated with absent iron stores in BSG guidance. This also matches the WHO threshold for iron deficiency in apparently healthy adults. This is educational reporting, not a diagnosis.',
    rationale: 'BSG 2021: ferritin <15 µg/L indicates absent iron stores. WHO 2020: <15 µg/L in apparently healthy adults.',
  },
  from15to30: {
    id: 'ferritin-15-lt-30',
    analyte: 'ferritin',
    scope: FERRITIN_SCOPE,
    unit: 'µg/L',
    sourceIds: ['bsg-2021', 'nice-cks-ida', 'who-ferritin-2020', 'ash-2026'],
    message:
      'Below 30, a commonly used threshold indicative of low iron stores in UK practice; BSG cites below 30. For comparison, the stricter WHO population threshold is below 15, while ASH (2026) suggests 30 or below for non-menstruating adults without inflammation. A laboratory reference interval that includes this value does not by itself make it "normal".',
    rationale:
      'BSG 2021 and NICE CKS use <30 µg/L in UK practice. WHO population threshold is <15. ASH 2026 suggests ≤30 for non-menstruating adults without inflammation. These frameworks differ and are shown side by side, not averaged.',
  },
  from30to45: {
    id: 'ferritin-30-45',
    analyte: 'ferritin',
    scope: FERRITIN_SCOPE,
    unit: 'µg/L',
    sourceIds: ['bsg-2021'],
    message:
      'Above the conventional below-30 threshold. BSG discusses 45 as a possible practical cut-off balancing sensitivity and specificity. The significance depends on clinical context.',
    rationale: 'BSG 2021 discusses 45 µg/L as a pragmatic cut-off. It is not an independently validated universal diagnostic cut-off.',
  },
  above45: {
    id: 'ferritin-gt-45',
    analyte: 'ferritin',
    scope: FERRITIN_SCOPE,
    unit: 'µg/L',
    sourceIds: ['bsg-2021'],
    message:
      'Above the listed low-store decision limits, but this alone cannot exclude iron deficiency, especially with inflammation. Compare with your laboratory’s reference interval separately.',
    rationale: 'Ferritin is an acute-phase reactant; values above decision limits do not exclude deficiency.',
  },
} as const satisfies Record<string, ThresholdRule>;

/**
 * WHO risk-of-overload assessment thresholds. Shown only when the population
 * is known. Ferritin alone does not diagnose iron overload.
 */
export const FERRITIN_HIGH = {
  menstruatingWomen: 150, // > 150
  nonMenstruatingWomenAndMen: 200, // > 200
  nonHealthyAdults: 500, // > 500 (not applied automatically)
  rule: {
    id: 'ferritin-high-who',
    analyte: 'ferritin',
    scope: 'Apparently healthy adults; population determined from profile',
    unit: 'µg/L',
    sourceIds: ['who-ferritin-2020', 'bsg-2021'],
    message:
      'Above one published reference threshold; raised ferritin has several possible causes. Review in clinical context. Ferritin alone does not diagnose iron overload.',
    rationale:
      'WHO 2020: overload-risk assessment thresholds >150 µg/L (apparently healthy menstruating women), >200 µg/L (non-menstruating women and men), >500 µg/L (non-healthy adults). BSG: >150 makes absolute iron deficiency unlikely even with inflammation, which is not a diagnosis of excess iron.',
  },
} as const;

// ---------------------------------------------------------------------------
// Haemoglobin (g/L). Non-pregnant adults. Values equal to the cut-off are
// NOT below it.
// ---------------------------------------------------------------------------

export const HB_LIMITS = { female: 120, male: 130 } as const;

export const HB_RULES = {
  belowFemale: {
    id: 'hb-female-lt-120',
    analyte: 'haemoglobin',
    scope: 'Non-pregnant adult women (lab reference category: female)',
    unit: 'g/L',
    sourceIds: ['who-hb', 'nice-cks-ida'],
    message: 'Below 120 g/L, the commonly used WHO-aligned anaemia threshold for non-pregnant adult women.',
    rationale: 'WHO-aligned threshold: women <120 g/L.',
  },
  notBelowFemale: {
    id: 'hb-female-ge-120',
    analyte: 'haemoglobin',
    scope: 'Non-pregnant adult women (lab reference category: female)',
    unit: 'g/L',
    sourceIds: ['who-hb', 'nice-cks-ida'],
    message:
      'Not below 120 g/L, the commonly used lower threshold for non-pregnant adult women. This does not by itself mean the result is within a normal range; higher values need separate interpretation against your laboratory interval.',
    rationale: 'Crossing a lower threshold says nothing about upper limits.',
  },
  belowMale: {
    id: 'hb-male-lt-130',
    analyte: 'haemoglobin',
    scope: 'Adult men (lab reference category: male)',
    unit: 'g/L',
    sourceIds: ['who-hb', 'nice-cks-ida'],
    message: 'Below 130 g/L, the commonly used WHO-aligned anaemia threshold for adult men.',
    rationale: 'WHO-aligned threshold: men <130 g/L.',
  },
  notBelowMale: {
    id: 'hb-male-ge-130',
    analyte: 'haemoglobin',
    scope: 'Adult men (lab reference category: male)',
    unit: 'g/L',
    sourceIds: ['who-hb', 'nice-cks-ida'],
    message:
      'Not below 130 g/L, the commonly used lower threshold for adult men. This does not by itself mean the result is within a normal range; higher values need separate interpretation against your laboratory interval.',
    rationale: 'Crossing a lower threshold says nothing about upper limits.',
  },
} as const satisfies Record<string, ThresholdRule>;

// ---------------------------------------------------------------------------
// TSAT (%)
// ---------------------------------------------------------------------------

export const TSAT_LIMIT = 20;

export const TSAT_RULES = {
  below: {
    id: 'tsat-lt-20',
    analyte: 'tsat',
    scope: 'Adults; selected clinical contexts',
    unit: '%',
    sourceIds: ['bsg-2021', 'ash-2026'],
    message:
      'Below 20%, a commonly referenced marker of reduced available iron in selected contexts. It can help when inflammation affects ferritin. TSAT alone is not a complete assessment.',
    rationale: 'BSG 2021 and ASH 2026 reference TSAT <20% in specific contexts.',
  },
  notBelow: {
    id: 'tsat-ge-20',
    analyte: 'tsat',
    scope: 'Adults; selected clinical contexts',
    unit: '%',
    sourceIds: ['bsg-2021', 'ash-2026'],
    message:
      'Not below 20%. TSAT alone is not a complete assessment, and a value of 20% or more does not by itself mean iron status is adequate. No upper limit is applied here.',
    rationale: 'No universal upper limit is sourced for this app; overload interpretation needs clinical context.',
  },
} as const satisfies Record<string, ThresholdRule>;

// ---------------------------------------------------------------------------
// CRP (mg/L): used only to show an inflammation limitation notice.
// ---------------------------------------------------------------------------

export const CRP_INFLAMMATION_LIMIT = 5; // > 5 mg/L

export const CRP_RULE = {
  id: 'crp-gt-5',
  analyte: 'crp',
  scope: 'Used only to flag that ferritin thresholds may not apply',
  unit: 'mg/L',
  sourceIds: ['who-ferritin-2020'],
  message: 'CRP above 5 mg/L, which WHO uses as a marker of inflammation when interpreting ferritin.',
  rationale: 'WHO 2020 ferritin guideline defines inflammation as CRP >5 mg/L (or AGP >1 g/L).',
} as const satisfies ThresholdRule;

// ---------------------------------------------------------------------------
// Context notices (no numeric rule)
// ---------------------------------------------------------------------------

export const NOTICES = {
  inflammation: {
    id: 'notice-inflammation',
    sourceIds: ['who-ferritin-2020', 'ash-2026', 'bsg-2021'],
    message:
      'Inflammation, infection or a raised CRP can increase ferritin, so the usual ferritin thresholds may not apply. WHO uses a different threshold (below 70 µg/L) in adults with inflammation as a conditional recommendation, and ASH (2026) gives separate context-specific guidance on ferritin and TSAT. These are not interchangeable, and this app does not apply either automatically or calculate an "adjusted" ferritin.',
  },
  pregnancy: {
    id: 'notice-pregnancy',
    sourceIds: ['who-ferritin-2020', 'nice-cks-ida'],
    message:
      'Pregnancy-specific thresholds differ, and no pregnancy rule set has been approved for this app. Your figures are shown without automatic comparison. Please discuss them with your midwife, GP or obstetric team.',
  },
  pregnancyUnknown: {
    id: 'notice-pregnancy-unknown',
    sourceIds: [],
    message:
      'These thresholds apply to non-pregnant adults. Set your pregnancy status in your profile to see comparisons.',
  },
  sexUnspecifiedHb: {
    id: 'notice-sex-unspecified-hb',
    sourceIds: ['who-hb'],
    message:
      'Haemoglobin thresholds differ by the reference category your laboratory uses. Because none is set in your profile, no single cut-off is applied. Compare with the reference interval on your lab report, and check that it applies to you.',
  },
  menopausePost: {
    id: 'notice-menopause-post',
    sourceIds: ['hse-ida', 'bsg-2021'],
    message:
      'After menstrual periods have ceased, the explanation for low iron stores may differ. Discuss unexpected or persistent low ferritin results with a healthcare professional.',
  },
  ferritinLowHbNotBelow: {
    id: 'notice-ferritin-low-hb-not-below',
    sourceIds: ['bsg-2021', 'nice-cks-ida'],
    message:
      'Haemoglobin is not below this commonly used lower threshold, while ferritin is below a published low-store threshold. Please discuss results with a clinician if you have concerns.',
  },
  highFerritinPopulationUnknown: {
    id: 'notice-high-ferritin-population-unknown',
    sourceIds: ['who-ferritin-2020'],
    message:
      'Published high-ferritin reference thresholds depend on population (for example, whether periods are ongoing). Your profile does not say which applies, so none is shown. Compare with your laboratory reference interval.',
  },
} as const;

export type NoticeId = (typeof NOTICES)[keyof typeof NOTICES]['id'];
