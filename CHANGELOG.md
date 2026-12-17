# Changelog

All notable changes are documented here. Clinical rule changes also need an entry in CLINICAL_SOURCES.md.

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
