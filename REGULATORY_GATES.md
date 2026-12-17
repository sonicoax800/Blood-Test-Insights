# Regulatory and governance gates

**Release status: 🔒 BLOCKED.** No public deployment with personalised threshold display until every gate below is marked complete, with evidence. A disclaimer does not exempt medical-purpose software from regulation, and "educational only" is not a workaround.

Draft intended purpose (for adviser review only; it does not by itself decide qualification):

> A personal educational record and visualisation tool that displays user-entered laboratory figures against explicitly attributed publicly published thresholds and shows historical numerical changes. It does not provide clinical diagnosis, disease screening, risk prediction, treatment, automated triage or personalised prescriptions.

Note for advisers: the app **selects which threshold to display based on profile fields** (sex category, menopause status, pregnancy, inflammation/CRP) and shows combined notices. That logic is described in CLINICAL_SOURCES.md and must be assessed as it is actually built.

## Gate checklist

| # | Gate | Owner | Status | Evidence / reference |
| --- | --- | --- | --- | --- |
| 1 | **Great Britain:** qualification and classification under UK MDR 2002 (as amended), using MHRA guidance on standalone software and apps, SaMD, and crafting an intended purpose. Assess the actual software, UI wording, marketing claims and outputs. | Regulatory adviser | ☐ Not started | |
| 2 | **Northern Ireland:** confirm which regime applies (do not assume GB rules apply; check EU MDR/IVDR arrangements under the Windsor Framework). | Regulatory adviser | ☐ Not started | |
| 3 | **Republic of Ireland / EU:** qualification under MDR (EU 2017/745) and/or IVDR (EU 2017/746) for software processing and interpreting IVD-derived results, using HPRA and MDCG 2019-11 software guidance. | Regulatory adviser | ☐ Not started | |
| 4 | If in scope: classification, conformity assessment, registration, technical documentation, clinical evaluation, vigilance and post-market surveillance plan. | Regulatory adviser | ☐ N/A until 1–3 | |
| 5 | **Clinical sign-off:** a qualified clinician reviews every rule, boundary, wording, exception and source excerpt (CLINICAL_SOURCES.md). Record the reviewer, date and unresolved disagreements. | Clinician | ☐ Not started | |
| 6 | **Data protection, UK:** UK GDPR assessment of actual processing, including hosting logs, support emails, analytics (none in the app), exports and incident handling, using ICO special-category data guidance. Decide whether a DPIA and other controller obligations apply. | DP lawyer / DPO | ☐ Not started | |
| 7 | **Data protection, Ireland:** the same, under EU GDPR, with Irish DPC guidance. | DP lawyer / DPO | ☐ Not started | |
| 8 | Privacy notice and security disclosure published and reviewed. | Owner | ☐ Draft in app (Settings) | |
| 9 | Hosting reviewed: HTTPS, HTTP security headers where the host supports them (CSP is also set via meta), and access-log retention known. | Owner | ☐ Not started | |
| 10 | Licence chosen and `LICENSE` added. | Owner | ☐ Not started | |
| 11 | Accessibility audit (WCAG 2.2 AA) by a person using assistive technology. | Owner | ☐ Not started | TESTING.md checklist |
| 12 | Change-control process for medical copy is active (PR review by the named clinician). | Owner | ☐ Not started | |

## Technical enforcement of the gate

- `.github/workflows/deploy-pages.yml` runs only when triggered manually, and it fails unless the repository variable `RELEASE_GATE_APPROVED` is `true` and the operator types the confirmation phrase.
- CI (`ci.yml`) builds and tests but never deploys.
- The UI shows an "Unreviewed prototype" banner on every page. `RULESET_META.reviewStatus` must be updated only after gate 5 is complete.

## Sources

- MHRA: Medical devices: software applications (apps): https://www.gov.uk/government/publications/medical-devices-software-applications-apps
- MHRA: Software and AI as a medical device: https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device
- MHRA: Crafting an intended purpose for SaMD: https://www.gov.uk/government/publications/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd
- HPRA: Qualification and classification of medical devices: https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of-medical-devices
- HPRA: Qualification and classification of IVDs: https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of--in-vitro-diagnostic-medical-devices
- ICO: Special category data: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/
- Irish DPC: Special category data: https://www.dataprotection.ie/en/organisations/know-your-obligations/lawful-processing/special-category-data
