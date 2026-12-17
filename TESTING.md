# Testing and acceptance matrix

Run everything with:

```bash
npm ci && npm run typecheck && npm run lint && npm test && npm run build
```

Tests use Vitest + Testing Library on jsdom. Each test gets a fresh, deterministic in-memory `localStorage` (`src/test/memoryStorage.ts`). Its methods are spy-able with `vi.spyOn` to simulate quota and access-denied errors.

## Execution record (honest status)

| Date | Environment | What ran | Result |
| --- | --- | --- | --- |
| 2026-12-17 | Build sandbox **without npm registry access** (Vite, Vitest, Zod, React Router and Recharts not installable) | The 5 dependency-free suites (`clinical`, `trends`, `csvAndSafety`, `migrations`, `buildAndPrivacy`) were run under a minimal local stand-in for Vitest's `describe/it/expect` (not committed) | **86 passed, 0 failed** |
| 2026-12-17 | Same | esbuild syntax transform of every `.ts`/`.tsx` file | 0 errors |
| 2026-12-17 | Same | `tsc` over the non-UI modules, with stand-in Zod/Vitest types | Only stand-in artefacts reported (implicit `any` from the stubs); no logic errors |
| Not yet | Normal environment | `npm ci`, `npm run typecheck`, `npm run lint`, full `npm test` (including `schemas`, `importExport`, `persistence`, `ui`), `npm run build` | **NOT RUN.** The first CI run (after committing `package-lock.json`) is the first full verification. |

Do not treat the release as verified until the last row has passed in CI.

## Acceptance matrix

| # | Requirement (spec §9) | Test file(s) | Status |
| --- | --- | --- | --- |
| 1 | Valid profile, partial/complete results; invalid dates, units, NaN, negatives, impossible TSAT/Hb, oversized data and duplicate IDs rejected | `schemas.test.ts` | Written, not yet run |
| 2 | Ferritin 14.99/15/25/29.99/30/45/45.01/150/200; Hb 119.9/120/124.9/129.9/130; TSAT 19.9/20; pre/post-menopause, pregnancy, inflammation/CRP, unknown, sex unspecified | `clinical.test.ts` | ✅ Passed (stand-in runner) |
| 3 | Trend sort, windows, missing optional, 0 baseline, duplicate dates, single point, negative delta, non-finite | `trends.test.ts` | ✅ Passed (stand-in runner) |
| 4 | Export schemaVersion = 1; import valid v1; reject missing/future/unsupported version; existing state unchanged | `importExport.test.ts` | Written, not yet run |
| 5 | Unknown extensions at root/profile/settings/result/measurement, several nesting levels, multiple results, via import → validate → migrate → persist → hydrate → export → reimport | `importExport.test.ts` | Written, not yet run |
| 6 | Write success updates React; failure keeps state, shows error, retains work; quota, denied, unavailable and corrupt legacy state | `persistence.test.tsx` | Written, not yet run |
| 7 | Import needs confirmation; invalid import never deletes data; exported JSON importable | `ui.test.tsx`, `importExport.test.ts` | Written, not yet run |
| 8 | Delete-all confirmation, only app keys removed, UI reset, cancel preserves | `ui.test.tsx`, `persistence.test.tsx` | Written, not yet run |
| 9 | CSV injection cases; XSS escaping in notes; unknown fields never rendered | `csvAndSafety.test.ts`, `ui.test.tsx` | CSV ✅ passed; UI written, not yet run |
| 10 | Keyboard navigation, skip link, dialog focus/Escape, every control labelled, chart table | `ui.test.tsx` | Written, not yet run |
| 11 | Pages base path, HashRouter, same-origin assets, CSP, no network APIs in source | `buildAndPrivacy.test.ts`, CI build check | ✅ Unit tests passed; CI build check not yet run |
| – | Migration registry contract (from→from+1, no mutation, no fictitious active migration) | `migrations.test.ts` | ✅ Passed (stand-in runner) |

## Manual accessibility checklist (WCAG 2.2 AA)

- [ ] Body text ≥ 16px; zoom to 200% and a 320px viewport have no horizontal scrolling
- [ ] Text contrast ≥ 4.5:1 (navy `#1F4E79` on white ≈ 8.6:1; slate-700 on white ≈ 10:1). Re-check any new colours
- [ ] Visible focus on every interactive element (3px navy outline)
- [ ] Every page is fully operable by keyboard; the dialog traps focus and Escape cancels
- [ ] Screen reader: headings in order, landmarks, chart hidden with the table as its equivalent, live regions announce saves
- [ ] Reduced motion: chart animation off, CSS transitions disabled
- [ ] No meaning conveyed by colour alone; no red/green status
- [ ] Touch targets ≥ 44px
