/**
 * Bibliography. Every displayed threshold links to one or more of these.
 *
 * VERIFICATION STATUS: URLs, titles and version dates were supplied in the
 * owner's build specification (v1.0, 15 December 2026). They have NOT been
 * independently re-checked by a clinician for this build. See
 * CLINICAL_SOURCES.md. Do not change these without clinical change control.
 */

export type SourceKind = 'uk-clinical' | 'ireland' | 'international-clinical' | 'uk-regulatory' | 'ie-regulatory' | 'privacy';

export interface Source {
  id: string;
  organisation: string;
  title: string;
  url: string;
  versionOrDate: string;
  kind: SourceKind;
  /** Plain-language description of how and where the app uses this source. */
  usage: string;
}

export const SOURCES: readonly Source[] = [
  {
    id: 'nice-cks-ida',
    organisation: 'NICE',
    title: 'Anaemia - iron deficiency (Clinical Knowledge Summary)',
    url: 'https://cks.nice.org.uk/topics/anaemia-iron-deficiency/',
    versionOrDate: 'Revised July 2026 (per specification)',
    kind: 'uk-clinical',
    usage: 'UK primary-care context for iron deficiency and the use of ferritin below 30 µg/L.',
  },
  {
    id: 'nice-cks-investigations',
    organisation: 'NICE',
    title: 'Anaemia - iron deficiency: Investigations (CKS)',
    url: 'https://cks.nice.org.uk/topics/anaemia-iron-deficiency/diagnosis/investigations/',
    versionOrDate: 'Revised July 2026 (per specification)',
    kind: 'uk-clinical',
    usage: 'UK context for interpreting ferritin and haemoglobin in investigations.',
  },
  {
    id: 'bsg-2021',
    organisation: 'British Society of Gastroenterology',
    title: 'Guidelines for the management of iron deficiency anaemia in adults',
    url: 'https://www.bsg.org.uk/clinical-resource/guidelines-iron-deficiency-anaemia-in-adults',
    versionOrDate: '2021, reviewed 2026 (per specification)',
    kind: 'uk-clinical',
    usage:
      'Ferritin <15 µg/L (absent stores), <30 µg/L (low stores), 45 µg/L as a possible practical cut-off, >150 µg/L making absolute iron deficiency unlikely; TSAT <20%; IDA investigation context.',
  },
  {
    id: 'bsg-2021-pdf',
    organisation: 'British Society of Gastroenterology',
    title: 'BSG guideline PDF (ferritin interpretation; IDA versus non-anaemic iron deficiency)',
    url: 'https://www.bsg.org.uk/getmedia/15dd83b2-0ca5-429b-bd06-5c15887238ea/IRONDE_1.pdf',
    versionOrDate: '2021 (per specification)',
    kind: 'uk-clinical',
    usage: 'Full guideline text for the BSG thresholds above.',
  },
  {
    id: 'hse-ida',
    organisation: 'Health Service Executive (Ireland)',
    title: 'Iron deficiency anaemia (patient information)',
    url: 'https://www2.hse.ie/conditions/iron-deficiency-anaemia/',
    versionOrDate: 'Public patient page; check date on page',
    kind: 'ireland',
    usage:
      'Irish public patient context, including that bleeding in the gut can cause iron deficiency anaemia after periods stop. Not a numeric ferritin threshold source.',
  },
  {
    id: 'who-ferritin-2020',
    organisation: 'World Health Organization',
    title: 'Use of ferritin concentrations to assess iron status in individuals and populations',
    url: 'https://www.who.int/tools/elena/interventions/ferritin-concentrations',
    versionOrDate: '2020 guideline; overview updated 2023 (per specification)',
    kind: 'international-clinical',
    usage:
      'International population thresholds: <15 µg/L deficiency in apparently healthy adults; <70 µg/L with inflammation (conditional); CRP >5 mg/L as an inflammation marker; overload-risk thresholds >150 / >200 / >500 µg/L.',
  },
  {
    id: 'who-ferritin-table',
    organisation: 'World Health Organization',
    title: 'Ferritin threshold table (guideline brochure)',
    url: 'https://www.who.int/docs/default-source/micronutrients/ferritin-guideline/ferritin-guidelines-brochure.pdf?sfvrsn',
    versionOrDate: '2020 (per specification)',
    kind: 'international-clinical',
    usage: 'Tabulated WHO ferritin thresholds by population.',
  },
  {
    id: 'who-hb',
    organisation: 'World Health Organization',
    title: 'Guideline on haemoglobin cutoffs to define anaemia in individuals and populations',
    url: 'https://www.who.int/publications/i/item/9789240088542',
    versionOrDate: '2024. Added by developer: not in the owner specification; clinician to confirm',
    kind: 'international-clinical',
    usage:
      'Non-pregnant adult anaemia thresholds used here: women <120 g/L, men <130 g/L. PENDING clinical confirmation of the exact source and age bands.',
  },
  {
    id: 'ash-2026',
    organisation: 'American Society of Hematology',
    title: '2026 guidelines for diagnosis of iron deficiency',
    url: 'https://pubmed.ncbi.nlm.nih.gov/42747316/',
    versionOrDate: '2026 (per specification)',
    kind: 'international-clinical',
    usage:
      'Separate US-based framework: suggests ferritin ≤30 µg/L for non-menstruating adults without inflammation; context-specific guidance on ferritin and TSAT including anaemia of inflammation.',
  },
  {
    id: 'ash-2026-announcement',
    organisation: 'American Society of Hematology',
    title: 'ASH sets new standards for diagnosing iron deficiency (press release)',
    url: 'https://www.hematology.org/News-and-Media/Press-Releases/2026/ASH-Sets-New-Standards-for-Diagnosing-Iron-Deficiency',
    versionOrDate: '16 September 2026 (per specification)',
    kind: 'international-clinical',
    usage: 'Announcement of the ASH 2026 guideline.',
  },
  {
    id: 'hpra-md',
    organisation: 'HPRA',
    title: 'Qualification and classification of medical devices',
    url: 'https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of-medical-devices',
    versionOrDate: 'Check date on page',
    kind: 'ie-regulatory',
    usage: 'Regulatory gate (Ireland).',
  },
  {
    id: 'hpra-ivd',
    organisation: 'HPRA',
    title: 'Qualification and classification of IVDs',
    url: 'https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of--in-vitro-diagnostic-medical-devices',
    versionOrDate: 'Check date on page',
    kind: 'ie-regulatory',
    usage: 'Regulatory gate (Ireland, IVDR).',
  },
  {
    id: 'mhra-apps',
    organisation: 'MHRA',
    title: 'Medical devices: software applications (apps)',
    url: 'https://www.gov.uk/government/publications/medical-devices-software-applications-apps',
    versionOrDate: 'Check date on page',
    kind: 'uk-regulatory',
    usage: 'Regulatory gate (UK).',
  },
  {
    id: 'mhra-samd',
    organisation: 'MHRA',
    title: 'Software and AI as a medical device',
    url: 'https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device',
    versionOrDate: 'Check date on page',
    kind: 'uk-regulatory',
    usage: 'Regulatory gate (UK).',
  },
  {
    id: 'mhra-intended-purpose',
    organisation: 'MHRA',
    title: 'Crafting an intended purpose in the context of SaMD',
    url: 'https://www.gov.uk/government/publications/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd',
    versionOrDate: 'Check date on page',
    kind: 'uk-regulatory',
    usage: 'Regulatory gate (UK).',
  },
  {
    id: 'ico-special-category',
    organisation: 'UK ICO',
    title: 'Special category data',
    url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/',
    versionOrDate: 'Check date on page',
    kind: 'privacy',
    usage: 'Data protection gate (UK).',
  },
  {
    id: 'dpc-special-category',
    organisation: 'Irish Data Protection Commission',
    title: 'Special category data',
    url: 'https://www.dataprotection.ie/en/organisations/know-your-obligations/lawful-processing/special-category-data',
    versionOrDate: 'Check date on page',
    kind: 'privacy',
    usage: 'Data protection gate (Ireland).',
  },
];

export const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  'uk-clinical': 'UK clinical',
  ireland: 'Ireland (public patient information)',
  'international-clinical': 'International clinical frameworks (distinct from UK practice)',
  'uk-regulatory': 'UK medical-device regulation',
  'ie-regulatory': 'Irish / EU medical-device regulation',
  privacy: 'Data protection',
};

export function getSource(id: string): Source {
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown source id "${id}"`);
  return s;
}
