# Testing and acceptance matrix

Run everything with:

```bash
npm ci && npm run typecheck && npm run lint && npm test && npm run build
```

Tests use Vitest + Testing Library on jsdom. Each test gets a fresh, deterministic in-memory `localStorage` (`src/test/memoryStorage.ts`). Its methods are spy-able with `vi.spyOn` to simulate quota and access-denied errors.

## Execution record

| Date | Environment | Command | Result |
| --- | --- | --- | --- |
| 2026-12-17 | **v0.2.0 records-only**, Linux, Node 22.23.5 | typecheck / lint / `npm test` / Pages build | ✅ 0 errors / 0 problems / **9 files, 145 tests passed** / built |
| 2026-12-17 | v0.2.0, Playwright/Chromium | Dashboard, Reference, Trends at 375px; Reference at 1200px | ✅ No horizontal overflow; no console errors |
| 2026-12-17 | *v0.1.0 (now on `personalised-thresholds`)*, Linux, Node 22.23.5, npm 10.9.9 | `npm install` (lockfile created) | OK |
| 2026-12-17 | Same | `npm run typecheck` | ✅ 0 errors |
| 2026-12-17 | Same | `npm run lint` | ✅ 0 problems |
| 2026-12-17 | Same (v0.1.0) | `npm test` (Vitest 2.1.5, jsdom) | ✅ 9 files, 177 tests passed |
| 2026-12-17 | Same | `BASE_PATH=/Blood-Test-Insights/ npm run build` | ✅ Built; CSP injected; assets under `/Blood-Test-Insights/` |
| 2026-12-17 | Same | `npm audit --omit=dev` | ✅ 0 vulnerabilities (after upgrading to Zod 4.6.7 and React Router 7.18.8) |
| 2026-12-17 | Playwright/Chromium against `vite preview` | Dashboard and Trends at 375px and 1200px with seeded data | ✅ Renders; no horizontal overflow; no console errors |

Known non-failing warnings: the Recharts "width(0) and height(0)" message in jsdom (no layout engine), and the Vite chunk-size advisory (single ~700 kB bundle, ~204 kB gzipped).

## Acceptance matrix

| # | Requirement (spec §9) | Test file(s) | Status |
| --- | --- | --- | --- |
| 1 | Valid profile, partial/complete results; invalid dates, units, NaN, negatives, impossible TSAT/Hb, oversized data and duplicate IDs rejected | `schemas.test.ts` | ✅ Passed |
| 2 | *Records-only replaces threshold logic:* no interpretive output for any profile; reference page identical across profiles; reference table is data only, fully sourced, with no HSE numeric attribution. (The boundary tests for 14.99–200, Hb 119.9–130 and TSAT 19.9/20 remain on the `personalised-thresholds` branch.) | `ui.test.tsx`, `referenceTable.test.ts` | ✅ Passed |
| 3 | Trend sort, windows, missing optional, 0 baseline, duplicate dates, single point, negative delta, non-finite | `trends.test.ts` | ✅ Passed |
| 4 | Export schemaVersion = 1; import valid v1; reject missing/future/unsupported version; existing state unchanged | `importExport.test.ts` | ✅ Passed |
| 5 | Unknown extensions at root/profile/settings/result/measurement, several nesting levels, multiple results, via import → validate → migrate → persist → hydrate → export → reimport | `importExport.test.ts` | ✅ Passed |
| 6 | Write success updates React; failure keeps state, shows error, retains work; quota, denied, unavailable and corrupt legacy state | `persistence.test.tsx` | ✅ Passed |
| 7 | Import needs confirmation; invalid import never deletes data; exported JSON importable | `ui.test.tsx`, `importExport.test.ts` | ✅ Passed |
| 8 | Delete-all confirmation, only app keys removed, UI reset, cancel preserves | `ui.test.tsx`, `persistence.test.tsx` | ✅ Passed |
| 9 | CSV injection cases; XSS escaping in notes; unknown fields never rendered | `csvAndSafety.test.ts`, `ui.test.tsx` | ✅ Passed |
| 10 | Keyboard navigation, skip link, dialog focus/Escape, every control labelled, chart table | `ui.test.tsx` | ✅ Passed |
| 11 | Pages base path, HashRouter, same-origin assets, CSP, no network APIs in source | `buildAndPrivacy.test.ts`, CI build check | ✅ Passed (CI build check runs on push) |
| – | Migration registry contract (from→from+1, no mutation, no fictitious active migration) | `migrations.test.ts` | ✅ Passed |

## Manual accessibility checklist (WCAG 2.2 AA)

- [ ] Body text ≥ 16px; zoom to 200% and a 320px viewport have no horizontal scrolling
- [ ] Text contrast ≥ 4.5:1 (navy `#1F4E79` on white ≈ 8.6:1; slate-700 on white ≈ 10:1). Re-check any new colours
- [ ] Visible focus on every interactive element (3px navy outline)
- [ ] Every page is fully operable by keyboard; the dialog traps focus and Escape cancels
- [ ] Screen reader: headings in order, landmarks, chart hidden with the table as its equivalent, live regions announce saves
- [ ] Reduced motion: chart animation off, CSS transitions disabled
- [ ] No meaning conveyed by colour alone; no red/green status
- [ ] Touch targets ≥ 44px
