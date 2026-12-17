/**
 * Short educational articles. Written in plain UK English, paraphrasing
 * sources rather than copying publisher text. Change-controlled medical copy.
 */
import { EMERGENCY_COPY, INTERVAL_VS_THRESHOLD } from './copy';

export interface ArticleSection {
  heading?: string;
  paragraphs: readonly string[];
  sourceIds?: readonly string[];
}

export interface Article {
  slug: string;
  title: string;
  summary: string;
  sections: readonly ArticleSection[];
}

export const ARTICLES: readonly Article[] = [
  {
    slug: 'intervals-and-thresholds',
    title: 'Reference intervals and decision thresholds',
    summary: 'Why the range on your lab report and a guideline cut-off are different things.',
    sections: [
      {
        paragraphs: [INTERVAL_VS_THRESHOLD.labInterval, INTERVAL_VS_THRESHOLD.decisionThreshold, INTERVAL_VS_THRESHOLD.noOptimal],
      },
      {
        heading: 'Why a result can be inside the lab range and below a threshold',
        paragraphs: [
          'Some laboratories print ferritin reference intervals whose lower limit is below 30 µg/L. UK guidance commonly uses below 30 µg/L as indicative of low iron stores. A value such as 25 µg/L can therefore sit inside the printed interval while being below a published decision threshold. Neither fact on its own is a diagnosis.',
        ],
        sourceIds: ['bsg-2021', 'nice-cks-ida'],
      },
    ],
  },
  {
    slug: 'ferritin',
    title: 'Ferritin',
    summary: 'A blood protein that reflects stored iron, with important limitations.',
    sections: [
      {
        paragraphs: [
          'Ferritin is a protein that stores iron. The amount in the blood broadly reflects the body’s iron stores. It is reported in µg/L, which is numerically the same as ng/mL.',
          'Ferritin also rises with inflammation, infection, liver conditions and some other illnesses. A normal-looking or high ferritin therefore cannot rule out low iron on its own.',
        ],
      },
      {
        heading: 'Published thresholds shown in this app',
        paragraphs: [
          'Below 15 µg/L: BSG associates this with absent iron stores; WHO uses it as the deficiency threshold in apparently healthy adults.',
          'Below 30 µg/L: commonly used in UK practice as indicative of low iron stores (BSG, NICE CKS). ASH (2026, United States) suggests 30 µg/L or below for non-menstruating adults without inflammation.',
          '30 to 45 µg/L: BSG discusses 45 µg/L as a possible practical cut-off. It is not a universal diagnostic limit.',
          'High values: WHO lists risk-of-overload assessment thresholds of above 150 µg/L for apparently healthy menstruating women, above 200 µg/L for non-menstruating women and men, and above 500 µg/L in non-healthy adults. Ferritin alone does not diagnose iron overload. BSG notes that above 150 µg/L makes absolute iron deficiency unlikely even with inflammation.',
          'With inflammation, WHO uses below 70 µg/L as a conditional threshold. This app does not apply it automatically.',
        ],
        sourceIds: ['bsg-2021', 'nice-cks-ida', 'who-ferritin-2020', 'ash-2026'],
      },
    ],
  },
  {
    slug: 'haemoglobin',
    title: 'Haemoglobin',
    summary: 'The oxygen-carrying protein in red blood cells, used to define anaemia.',
    sections: [
      {
        paragraphs: [
          'Haemoglobin (Hb) carries oxygen in red blood cells. UK laboratories usually report it in g/L; some reports use g/dL (multiply by 10 to get g/L).',
          'Commonly used WHO-aligned thresholds for anaemia in non-pregnant adults are below 120 g/L for women and below 130 g/L for men. A value equal to the threshold is not below it. Being above a lower threshold does not mean a result is within a normal range, because high values need separate interpretation.',
          'Pregnancy uses different thresholds, which this app does not apply.',
        ],
        sourceIds: ['who-hb', 'nice-cks-ida'],
      },
    ],
  },
  {
    slug: 'tsat',
    title: 'Transferrin saturation (TSAT)',
    summary: 'The percentage of the iron-carrying protein transferrin that is carrying iron.',
    sections: [
      {
        paragraphs: [
          'TSAT shows how much of the transport protein transferrin is carrying iron. It is calculated from serum iron and transferrin or TIBC.',
          'A TSAT below 20% is commonly referenced as a marker of reduced available iron in selected contexts, and can help when inflammation makes ferritin harder to interpret. TSAT varies through the day and with recent meals, and is not a complete assessment on its own. This app does not treat 20% or above as reassuring and applies no upper limit.',
        ],
        sourceIds: ['bsg-2021', 'ash-2026'],
      },
    ],
  },
  {
    slug: 'menopause',
    title: 'Iron after the menopause',
    summary: 'Why low iron stores may need a different explanation once periods stop.',
    sections: [
      {
        paragraphs: [
          'Menstrual bleeding is a common reason for low iron stores before the menopause. After periods have stopped, that explanation no longer applies, so the reason for low ferritin may differ.',
          'The HSE notes that bleeding in the gut can cause iron deficiency anaemia after periods stop. BSG’s recommendations for gastrointestinal investigation apply to iron deficiency anaemia, meaning low iron together with low haemoglobin. They do not automatically apply to a low ferritin with haemoglobin that is not below the threshold. Whether any investigation is appropriate is a decision for you and your clinician.',
          'There is no menopause-specific numerical ferritin target. Menopause status changes the explanatory context in this app, not the thresholds.',
        ],
        sourceIds: ['hse-ida', 'bsg-2021'],
      },
    ],
  },
  {
    slug: 'iron-deficiency-without-anaemia',
    title: 'Low ferritin with haemoglobin not below threshold',
    summary: 'What it means when stores look low but haemoglobin has not fallen below the cut-off.',
    sections: [
      {
        paragraphs: [
          'Iron stores can fall before haemoglobin does. Clinicians sometimes use the term "iron deficiency without anaemia" for this pattern, but that is a clinical judgement made with the full picture, including symptoms, history, other tests and repeat results. This app never makes that diagnosis.',
          'If your ferritin is below a published low-store threshold and your haemoglobin is not below the relevant lower threshold, the app says so neutrally and suggests discussing the results with a clinician if you have concerns.',
          'The app does not recommend supplements, diet changes or medicines.',
        ],
        sourceIds: ['bsg-2021', 'nice-cks-ida'],
      },
      {
        heading: 'Severe symptoms',
        paragraphs: [EMERGENCY_COPY],
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
