# Changelog

All notable changes are documented here. Clinical rule changes also need an entry in CLINICAL_SOURCES.md.

## [0.2.0] - 2026-12-17

### Changed: records-only design
- Removed all personalised interpretation: profile-based threshold selection, per-result threshold messages, combined and context notices, lab-range comparison statements and chart threshold lines.
- Removed the Profile page. Profile data in schema v1 backups is preserved for compatibility, but the app never reads it.
- Added the `/reference` page: a static, sourced table of published figures, identical for every user, with stacked cards on phones.
- Updated the knowledge articles, prototype notice, CLINICAL_SOURCES.md and REGULATORY_GATES.md for the records-only intended purpose.
- Added tests guarding the design (no interpretive wording across profiles; the reference page is profile-independent; the table module is data only).

### Preserved
- The previous personalised version (0.1.0) is kept unchanged on the `personalised-thresholds` branch.

## [0.1.0] - 2026-12-17

### Added
- Initial unreviewed prototype of Blood Test Insights: Iron Edition, built from build specification v1.0 (15 December 2026).
- Zod schemas (schema version 1), validated localStorage persistence, versioned JSON export/import with extension preservation, CSV export, print summary and delete-all.
- Clinical rule set `iron-adult-v1` v1.0.0: ferritin, Hb and TSAT threshold display with pregnancy, inflammation/CRP and missing-context gates. **Not clinically reviewed.**
- Dashboard, Results, Trends, Profile, Knowledge and Settings pages, and a not-found page.
- Vitest/Testing Library suites, CI workflow, and a release-gated manual Pages deployment workflow.

### Changed
- Upgraded Zod 3.23.8 → 4.6.7 (fixes memory-exhaustion advisory) and React Router 6.28.0 → 7.18.8 (fixes open-redirect/ReDoS advisories). Adjusted schema option names for Zod 4.

### Verified
- `package-lock.json` committed. Type-check, lint, 177 tests and the production build pass (see TESTING.md).
