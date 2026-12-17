# Clinical sources and rules

**Rule set:** `iron-adult-v1`, version 1.0.0 (`src/clinical/rules.ts`)
**Source list dated:** 15 December 2026 (owner build specification v1.0)
**Clinical review status:** ❌ **NOT REVIEWED**. Reviewer: none. Date: none.

> The source URLs, titles and version dates below were supplied in the owner's specification. The developer did **not** independently re-verify them against the publishers' current documents in this build. A suitably qualified clinician must check each source, its exact section and wording, and the numeric rules before any public release. Several dates (NICE CKS July 2026, ASH 2026) were also not independently confirmed.

## Source priority

1. **UK clinical context:** NICE CKS, BSG.
2. **Irish public patient context:** HSE. *The HSE patient page does not set a numeric ferritin threshold, and the app does not attribute one to it.*
3. **International frameworks, shown separately:** WHO, ASH. When they differ from UK practice, both are shown and the difference is explained, never averaged.

## Numeric rules implemented

All ferritin values are in µg/L (numerically equal to ng/mL). Hb is in g/L. Boundaries follow the operator shown exactly.

### Ferritin: baseline display

**Population:** non-pregnant adults without known inflammation.

| Rule id | Condition | Displayed wording (summary) | Sources |
| --- | --- | --- | --- |
| `ferritin-lt-15` | value **< 15** | Below 15, a threshold associated with absent iron stores in BSG guidance. Also matches the WHO threshold for apparently healthy adults. Not a diagnosis. | BSG 2021; WHO 2020 |
| `ferritin-15-lt-30` | **15 ≤** value **< 30** | Below 30, a commonly used UK low-stores threshold (BSG). WHO's stricter *population* threshold is <15. ASH 2026 suggests ≤30 for non-menstruating adults without inflammation. Being inside a lab interval does not make it "normal". | BSG 2021; NICE CKS; WHO 2020; ASH 2026 |
| `ferritin-30-45` | **30 ≤** value **≤ 45** | Above the conventional <30 threshold. BSG discusses 45 as a possible practical cut-off. Significance depends on context. | BSG 2021 |
| `ferritin-gt-45` | value **> 45** | Above the listed low-store limits, but this alone cannot exclude iron deficiency, especially with inflammation. | BSG 2021 |

**When it is not applied:**

- `pregnancyStatus = yes`, which shows the pregnancy notice instead.
- Inflammation, meaning `inflammationFlag = yes` or **CRP > 5 mg/L** in the same record (WHO 2020 definition). This shows the inflammation notice instead. WHO's <70 µg/L (conditional) and ASH's context-specific guidance are **described, not applied**, and no "adjusted ferritin" is calculated.
- Pregnancy status not known to be "no". This covers the case where pregnancy is unspecified and the lab category is not male and the user is not post-menopausal. A prompt to complete the profile is shown instead.

### Ferritin: high (WHO risk-of-overload assessment thresholds)

This is shown **only when the population is known**:

| Population (from profile) | Condition |
| --- | --- |
| Female, pre-menopausal (menstruating) | > 150 |
| Female post-menopausal, or male (non-menstruating) | > 200 |
| Non-healthy adults | > 500 (described only, not applied) |

Wording: "Above one published reference threshold; raised ferritin has several possible causes. Review in clinical context. Ferritin alone does not diagnose iron overload." When the population is unknown (peri-menopausal, not applicable, or unspecified) and ferritin is above 150, the app explains that no population-specific threshold can be shown. The lab interval is always shown separately. BSG's statement that >150 makes absolute iron deficiency unlikely is quoted in the Knowledge centre and is not presented as evidence of excess iron.

### Haemoglobin: non-pregnant adults (WHO-aligned)

| Rule id | Lab category | Condition |
| --- | --- | --- |
| `hb-female-lt-120` / `hb-female-ge-120` | female | < 120 / ≥ 120 |
| `hb-male-lt-130` / `hb-male-ge-130` | male | < 130 / ≥ 130 |

- A value equal to the cut-off is **not below** it.
- "Not below" wording explicitly does not claim a normal range.
- **Sex unspecified:** no cut-off is chosen. The lab interval is shown, with a request to check it applies.
- **Pregnancy (yes or not known to be no):** not applied.
- **Source note:** the owner's specification did not list a dedicated WHO haemoglobin document. The developer added the WHO 2024 guideline on haemoglobin cut-offs (`who-hb`) **pending clinician confirmation**.

### TSAT

| Rule id | Condition | Wording |
| --- | --- | --- |
| `tsat-lt-20` | < 20 % | A commonly referenced marker of reduced available iron in selected contexts. Not a complete assessment. |
| `tsat-ge-20` | ≥ 20 % | Not below 20%, which does not by itself mean iron status is adequate. No upper limit is applied. |

### Combined and context notices

| Notice | Trigger |
| --- | --- |
| Ferritin low with Hb not below threshold | Ferritin rule applied and value < 30, **and** Hb rule applied and not below threshold. Wording as in the specification. Never labelled "iron deficiency without anaemia". |
| Post-menopause | `menopauseStatus = post` and a ferritin result is present. The BSG IDA GI-investigation pathway is **not** applied automatically to non-anaemic users. |
| CRP > 5 mg/L | CRP in the same record. |

### Explicitly not implemented

- No ferritin "optimal target" and no menopause-specific number.
- No pregnancy or paediatric rules (ages under 18 are rejected).
- No risk, urgency or "rapid decline" categories in trends.
- No automatic guideline updates.

## Differences between frameworks (explained, not averaged)

- **UK (BSG/NICE):** <30 µg/L is commonly used for low stores in UK practice; <15 means absent stores; 45 is a possible pragmatic cut-off.
- **WHO 2020:** population-level thresholds. <15 is deficiency in apparently healthy adults; <70 applies with inflammation (conditional). The overload-risk thresholds are 150, 200 and 500.
- **ASH 2026 (United States):** ≤30 for non-menstruating adults without inflammation, with separate context-specific guidance for inflammation and anaemia of inflammation.
- **HSE (Ireland):** patient information only. No numeric ferritin threshold is attributed to it.

## Bibliography

The full list is kept in `src/clinical/sources.ts` and shown at `/knowledge/sources`.

| Id | Source | Version (per specification) | Last checked by developer |
| --- | --- | --- | --- |
| nice-cks-ida | NICE CKS: Anaemia - iron deficiency | revised July 2026 | not independently checked |
| nice-cks-investigations | NICE CKS: Investigations | July 2026 | not independently checked |
| bsg-2021 / bsg-2021-pdf | BSG IDA guideline | 2021, reviewed 2026 | not independently checked |
| hse-ida | HSE: Iron deficiency anaemia | patient page | not independently checked |
| who-ferritin-2020 / who-ferritin-table | WHO ferritin guideline | 2020; overview 2023 | not independently checked |
| who-hb | WHO haemoglobin cut-offs guideline | 2024 | **added by developer; clinician to confirm** |
| ash-2026 / ash-2026-announcement | ASH iron-deficiency diagnosis guideline | 2026; 16 Sep 2026 | not independently checked |

## Change control

- Any edit to `src/clinical/rules.ts`, `copy.ts`, `knowledge.ts` or `sources.ts` is a **medical-copy change**. It needs a pull request approved by the named clinical reviewer, an update to this file (reviewer, date, source excerpts, scope, unresolved disagreements), and updated boundary tests in `src/test/clinical.test.ts`.
- Re-review annually, or whenever a listed source is updated.
- On sign-off, set `RULESET_META.lastClinicallyReviewed` and `reviewer` and bump `version`.

### Review record

| Date | Reviewer | Scope | Outcome | Unresolved issues |
| --- | --- | --- | --- | --- |
| None | None | None | Not reviewed | All rules pending |
