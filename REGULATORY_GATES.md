# Regulatory and governance gates

**Release status: 🔒 BLOCKED pending the checks below.**

## Design choice: records-only (v0.2.0)

`main` is deliberately designed to stay outside medical-device regulation. It stores and displays the user's own figures, shows numerical trends, and offers a static table of published figures that is the same for every user. It **does not** interpret, compare, flag or personalise anything. Under EU guidance (MDCG 2019-11), software that only stores, archives, communicates or simply searches data is generally not medical device software. The UK MHRA's apps guidance takes a similar approach. The previous personalised version, which chose thresholds per user and showed combined messages, is kept on the `personalised-thresholds` branch, because that behaviour is much closer to the device line.

Draft intended purpose (records-only):

> A personal record-keeping tool that stores lab figures the user enters, displays them and their numerical changes over time, and provides general, non-personalised reference information with sources. It does not interpret results, compare them with thresholds, or support diagnosis, screening, risk prediction, triage or treatment.

**Qualification is decided by what the software actually does and claims, including marketing.** A design intent or disclaimer does not decide it. A documented qualification conclusion is still recommended before public release, but no regulator approval is needed if the conclusion is "not a device".

## Gate checklist

| # | Gate | Owner | Status | Evidence / reference |
| --- | --- | --- | --- | --- |
| 1 | **Great Britain:** written qualification conclusion (expected: not a device) under UK MDR 2002, using MHRA apps/SaMD guidance, based on the records-only design, UI wording and any marketing. | Owner + regulatory adviser (short opinion) | ☐ Not started | |
| 2 | **Northern Ireland:** confirm which regime applies (do not assume GB rules apply; check EU MDR/IVDR arrangements under the Windsor Framework). | Regulatory adviser | ☐ Not started | |
| 3 | **Republic of Ireland / EU:** qualification under MDR (EU 2017/745) and/or IVDR (EU 2017/746) for software processing and interpreting IVD-derived results, using HPRA and MDCG 2019-11 software guidance. | Regulatory adviser | ☐ Not started | |
| 4 | Only if any assessment concludes it IS a device: classification, conformity assessment, registration, technical documentation, vigilance and post-market plan. | Regulatory adviser | ☐ Expected N/A | |
| 5 | **Clinical content review (good practice, not a legal requirement for a non-device):** a clinician checks the reference table, articles and source excerpts (CLINICAL_SOURCES.md). | Clinician | ☐ Not started | |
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
- The UI shows a prototype banner on every page. `REFERENCE_META.lastClinicallyReviewed` is set only after gate 5.
- Tests guard the records-only design: `ui.test.tsx` checks that the dashboard contains no interpretive wording for different profiles, and that the reference page is identical whatever the profile. `referenceTable.test.ts` checks that the table module exports data only.

## Sources

- European Commission: MDCG 2019-11, qualification and classification of software: https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en
- MHRA: Medical devices: software applications (apps): https://www.gov.uk/government/publications/medical-devices-software-applications-apps
- MHRA: Software and AI as a medical device: https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device/software-and-artificial-intelligence-ai-as-a-medical-device
- MHRA: Crafting an intended purpose for SaMD: https://www.gov.uk/government/publications/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd/crafting-an-intended-purpose-in-the-context-of-software-as-a-medical-device-samd
- HPRA: Qualification and classification of medical devices: https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of-medical-devices
- HPRA: Qualification and classification of IVDs: https://www.hpra.ie/regulation/medical-devices/manufacturers-and-authorised-representatives/qualification-and-classification-of--in-vitro-diagnostic-medical-devices
- ICO: Special category data: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/
- Irish DPC: Special category data: https://www.dataprotection.ie/en/organisations/know-your-obligations/lawful-processing/special-category-data
