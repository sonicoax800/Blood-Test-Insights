# Clinical sources and reference table

**Design:** records-only (v0.2.0). The app stores and displays the user's own figures, the lab reference range they typed in, and numerical trends. It **does not** select, apply or compare any threshold against a user's results, and no output depends on profile data.

**Reference table:** `iron-reference-table` v2.0.0 (`src/clinical/referenceTable.ts`). This is a static table, identical for every user, shown only on the `/reference` page.
**Source list dated:** 15 December 2026 (owner build specification v1.0)
**Clinical review status:** ❌ **NOT REVIEWED.** Reviewer: none. Date: none.

> The earlier personalised version, which chose thresholds from the profile and showed combined messages, is kept unchanged on the **`personalised-thresholds`** branch. It is not part of `main`.

> The source URLs, titles and version dates were supplied in the owner's specification. The developer did not independently re-verify them. A clinician should check each entry before public release.

## Source priority

1. **UK clinical context:** NICE CKS, BSG.
2. **Irish public patient context:** HSE. The HSE page is not a source of any numeric figure in the table.
3. **International frameworks, listed separately:** WHO, ASH. Rows are shown side by side and never averaged.

## Reference table contents

### Ferritin (µg/L = ng/mL)

| Row id | Figure | Applies to | Used for | Source |
| --- | --- | --- | --- | --- |
| ferritin-bsg-15 | Below 15 | Adults (UK guidance) | Absent iron stores | BSG 2021 |
| ferritin-bsg-30 | Below 30 | Adults (UK practice) | Indicative of low iron stores | BSG 2021; NICE CKS |
| ferritin-bsg-45 | 45 | Adults (UK guidance) | Possible practical cut-off; not a universal limit | BSG 2021 |
| ferritin-bsg-150 | Above 150 | Adults incl. inflammation | Absolute iron deficiency unlikely (not "iron too high") | BSG 2021 |
| ferritin-who-15 | Below 15 | Apparently healthy adults (population use) | Iron deficiency | WHO 2020 |
| ferritin-who-70 | Below 70 | Adults with infection/inflammation (conditional) | Iron deficiency | WHO 2020 |
| ferritin-who-high | Above 150 / 200 / 500 | Menstruating women / non-menstruating women and men / non-healthy adults | Overload-risk assessment; ferritin alone does not diagnose overload | WHO 2020 |
| ferritin-ash-30 | 30 or below | Non-menstruating adults without inflammation (US) | Iron deficiency | ASH 2026 |

### Haemoglobin (g/L)

| Row id | Figure | Applies to | Source |
| --- | --- | --- | --- |
| hb-who-women | Below 120 | Non-pregnant adult women | WHO 2024 (added by developer, clinician to confirm); NICE CKS |
| hb-who-men | Below 130 | Adult men | WHO 2024 (as above); NICE CKS |

### TSAT (%)

| Row id | Figure | Applies to | Source |
| --- | --- | --- | --- |
| tsat-20 | Below 20 | Adults in selected clinical contexts | BSG 2021; ASH 2026 |

Fixed caveats shown with the table: the figures are the same for everyone and are not applied to the user's results; whether a figure applies is a professional judgement (pregnancy, inflammation, other conditions, lab method); lab intervals may differ; pregnancy and child figures are not listed; there is no agreed "optimal" ferritin.

## What the app deliberately does not do (records-only)

- It does not compare any user value with any threshold, including on charts (no threshold lines).
- It does not compute "within/above/below" against the lab range. The range is shown only as the user entered it.
- It produces no messages that depend on profile, menopause status, pregnancy, CRP or combinations of results.
- It gives no risk, urgency, trend categories, diagnosis or treatment suggestions.
- Profile data from older backups is preserved for compatibility, but the app never reads it.

## Bibliography

The full list is in `src/clinical/sources.ts` and shown at `/knowledge/sources`. The table below summarises source status.

| Id | Source | Version (per specification) | Checked by developer |
| --- | --- | --- | --- |
| nice-cks-ida / nice-cks-investigations | NICE CKS: Anaemia - iron deficiency | revised July 2026 | no |
| bsg-2021 / bsg-2021-pdf | BSG IDA guideline | 2021, reviewed 2026 | no |
| hse-ida | HSE: Iron deficiency anaemia | patient page | no |
| who-ferritin-2020 / who-ferritin-table | WHO ferritin guideline | 2020; overview 2023 | no |
| who-hb | WHO haemoglobin cut-offs guideline | 2024 | **added by developer; clinician to confirm** |
| ash-2026 / ash-2026-announcement | ASH iron-deficiency guideline | 2026; 16 Sep 2026 | no |

## Change control

- Edits to `referenceTable.ts`, `copy.ts`, `knowledge.ts` or `sources.ts` are medical-copy changes. They need review by the named clinician, an update to this file and passing tests (`referenceTable.test.ts`, and the records-only checks in `ui.test.tsx`).
- **Any change that makes output depend on the user's figures or profile reverses the records-only design.** It must go back through the regulatory qualification step in REGULATORY_GATES.md before release.
- Re-review annually, or when a source is updated.

### Review record

| Date | Reviewer | Scope | Outcome | Unresolved issues |
| --- | --- | --- | --- | --- |
| None | None | None | Not reviewed | All entries pending |
