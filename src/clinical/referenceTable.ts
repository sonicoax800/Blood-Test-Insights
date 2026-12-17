/**
 * FIXED REFERENCE TABLE: identical for every user.
 *
 * Records-only design: the app does NOT select, apply or compare any of
 * these thresholds against a user's results, and nothing here depends on
 * profile data. It is a static, attributed summary of published figures,
 * shown on its own page, like a printed leaflet.
 *
 * Changes are medical-copy changes and go through change control (see
 * CLINICAL_SOURCES.md).
 */

export const REFERENCE_META = {
  id: 'iron-reference-table',
  version: '2.0.0',
  sourcesListedOn: '2026-12-15',
  /** null until a suitably qualified clinician signs off. */
  lastClinicallyReviewed: null as string | null,
  reviewer: null as string | null,
  reviewStatus: 'Not yet clinically reviewed' as const,
};

export interface ReferenceRow {
  id: string;
  /** Published figure exactly as the source expresses it. */
  figure: string;
  /** Population the source applies it to. */
  population: string;
  /** What the source uses it for, in plain words. */
  meaning: string;
  sourceIds: readonly string[];
}

export interface ReferenceGroup {
  analyte: 'ferritin' | 'haemoglobin' | 'tsat';
  title: string;
  unit: string;
  intro: string;
  rows: readonly ReferenceRow[];
}

export const REFERENCE_TABLE: readonly ReferenceGroup[] = [
  {
    analyte: 'ferritin',
    title: 'Ferritin',
    unit: 'µg/L (same as ng/mL)',
    intro:
      'Different organisations publish different ferritin figures for different purposes and populations. They are listed side by side, not averaged. Ferritin rises with inflammation, infection and some illnesses.',
    rows: [
      {
        id: 'ferritin-bsg-15',
        figure: 'Below 15',
        population: 'Adults (UK guidance)',
        meaning: 'Associated with absent iron stores.',
        sourceIds: ['bsg-2021'],
      },
      {
        id: 'ferritin-bsg-30',
        figure: 'Below 30',
        population: 'Adults (UK practice)',
        meaning: 'Commonly used as indicative of low iron stores.',
        sourceIds: ['bsg-2021', 'nice-cks-ida'],
      },
      {
        id: 'ferritin-bsg-45',
        figure: '45',
        population: 'Adults (UK guidance)',
        meaning: 'Discussed by BSG as a possible practical cut-off balancing sensitivity and specificity; not a universal diagnostic limit.',
        sourceIds: ['bsg-2021'],
      },
      {
        id: 'ferritin-bsg-150',
        figure: 'Above 150',
        population: 'Adults, including with inflammation (UK guidance)',
        meaning: 'Described by BSG as making absolute iron deficiency unlikely. This is not a statement that iron is too high.',
        sourceIds: ['bsg-2021'],
      },
      {
        id: 'ferritin-who-15',
        figure: 'Below 15',
        population: 'Apparently healthy adults (WHO, population use)',
        meaning: 'Threshold for iron deficiency.',
        sourceIds: ['who-ferritin-2020'],
      },
      {
        id: 'ferritin-who-70',
        figure: 'Below 70',
        population: 'Adults with infection or inflammation (WHO, conditional)',
        meaning: 'Threshold for iron deficiency where inflammation is present.',
        sourceIds: ['who-ferritin-2020'],
      },
      {
        id: 'ferritin-who-high',
        figure: 'Above 150 / above 200 / above 500',
        population:
          'Apparently healthy menstruating women / apparently healthy non-menstruating women and men / non-healthy adults (WHO)',
        meaning: 'Thresholds at which risk of iron overload may be assessed. Ferritin alone does not diagnose iron overload.',
        sourceIds: ['who-ferritin-2020'],
      },
      {
        id: 'ferritin-ash-30',
        figure: '30 or below',
        population: 'Non-menstruating adults without inflammation (ASH, United States)',
        meaning: 'Suggested threshold for iron deficiency.',
        sourceIds: ['ash-2026'],
      },
    ],
  },
  {
    analyte: 'haemoglobin',
    title: 'Haemoglobin (Hb)',
    unit: 'g/L (g/dL × 10)',
    intro:
      'Anaemia thresholds differ by sex category and in pregnancy. A value equal to a threshold is not below it. Being above a lower threshold does not by itself mean a result is within a normal range.',
    rows: [
      {
        id: 'hb-who-women',
        figure: 'Below 120',
        population: 'Non-pregnant adult women (WHO)',
        meaning: 'Commonly used threshold for anaemia.',
        sourceIds: ['who-hb', 'nice-cks-ida'],
      },
      {
        id: 'hb-who-men',
        figure: 'Below 130',
        population: 'Adult men (WHO)',
        meaning: 'Commonly used threshold for anaemia.',
        sourceIds: ['who-hb', 'nice-cks-ida'],
      },
    ],
  },
  {
    analyte: 'tsat',
    title: 'Transferrin saturation (TSAT)',
    unit: '%',
    intro: 'TSAT varies through the day and with meals, and is not a complete assessment on its own.',
    rows: [
      {
        id: 'tsat-20',
        figure: 'Below 20',
        population: 'Adults, in selected clinical contexts',
        meaning: 'Commonly referenced marker of reduced available iron; can help when inflammation affects ferritin.',
        sourceIds: ['bsg-2021', 'ash-2026'],
      },
    ],
  },
];

export const REFERENCE_CAVEATS: readonly string[] = [
  'These figures are general published information. They are the same for everyone and are not applied to your results by this app.',
  'Whether a figure applies to a person depends on things such as pregnancy, inflammation or infection, other conditions and the laboratory method. That is a judgement for a healthcare professional.',
  'Your laboratory’s own reference interval, printed on your report, may differ from these figures.',
  'Thresholds for pregnancy and for children are different and are not listed here.',
];
