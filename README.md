# Blood Test Insights: Iron Edition

A privacy-first, educational web app that lets an adult record iron-related blood tests (ferritin, haemoglobin, TSAT and optional related tests), see each figure next to their laboratory's reference interval and clearly attributed published thresholds, and follow numerical changes over time.

> **Status: UNREVIEWED PROTOTYPE. Not approved for public clinical use.**
> Public deployment is blocked until the clinical and regulatory gates in [REGULATORY_GATES.md](REGULATORY_GATES.md) are met. The app shows an "unreviewed prototype" notice on every page.

The app does **not** diagnose, screen, predict risk, triage, or recommend treatment, supplements or follow-up.

## Features (MVP)

- **Profile** (`/profile`): adults only (18+); lab reference category, menstrual/menopause status, pregnancy, diet, blood donation and inflammation flags. Every field is optional, and missing information is handled conservatively.
- **Results** (`/results`): dated entries with ferritin and Hb, plus TSAT and, under "More results", serum iron, transferrin, TIBC, MCV, MCH, CRP, B12 and folate. Unit conversion (ng/mL ↔ µg/L, g/dL → g/L, and so on) keeps the original figure. You can enter the lab's own range, and edit or delete entries with confirmation.
- **Dashboard** (`/`): the latest values with date and unit. For each value it shows the lab-interval comparison and any published thresholds separately, each with a source link, scope and review date. It also shows context notices (pregnancy, inflammation/CRP, post-menopause, low ferritin with Hb not below the threshold).
- **Trends** (`/trends`): ferritin, Hb or TSAT over a date range, as a line chart and an accessible data table, with neutral absolute and percentage change. A zero baseline shows "percentage unavailable".
- **Knowledge** (`/knowledge`): short articles and a full bibliography with review status.
- **Settings & data** (`/settings`): privacy statement, JSON backup and restore (with preview and confirmation), CSV export with formula-injection protection, a print summary, and delete-all.

## Requirements

- Node.js 22 (see `.nvmrc`; Node 20.11+ also works)
- npm 10+

## Local setup

```bash
npm install        # FIRST TIME ONLY: creates package-lock.json. Commit it.
npm ci             # subsequent installs, from the lockfile
npm run dev        # http://localhost:5173
npm run test       # vitest run (jsdom)
npm run typecheck  # tsc -b --noEmit
npm run lint       # eslint
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve the production build locally
```

> **Lockfile:** this repository was generated in an environment without access to the npm registry, so `package-lock.json` has not been created yet. Run `npm install` once, then commit `package-lock.json`. CI fails with a clear message until you do.

## GitHub Pages

Routing uses `HashRouter`, so pages work under any sub-path without a server-side fallback. Asset URLs use a configurable Vite `base`:

| Hosting | Build command |
| --- | --- |
| Root / custom domain | `npm run build` |
| Project page `https://USER.github.io/REPO_NAME/` | `BASE_PATH=/REPO_NAME/ npm run build` |

GitHub project-page paths are case-sensitive. For this repository the path is `/Blood-Test-Insights/`. `npm run build:pages` uses `/blood-test-insights/` for the CI smoke test only.

**Deployment is gated.** `.github/workflows/deploy-pages.yml` runs only when started manually, and it refuses to deploy unless:

1. the repository variable `RELEASE_GATE_APPROVED` is set to `true` (only after sign-off is recorded in `REGULATORY_GATES.md`), and
2. the operator types the confirmation phrase.

You also need to set **Settings → Pages → Source → GitHub Actions**. Local demos (`npm run dev` / `npm run preview`) are fine under the prototype notice.

## Privacy model (summary)

- Health figures are stored only in this browser's `localStorage`, under keys prefixed `blood-test-insights.`. The app makes **no network requests**: the production CSP sets `connect-src 'none'`, ESLint bans `fetch`/XHR/beacons, and a test scans the source for them.
- There are no accounts, analytics, advertising, external fonts, images or CDNs.
- The website host may still log access metadata such as IP addresses. That is separate from your figures, which are never sent.
- Local storage is **not encrypted**. JSON backups are plain text.
- No health data appears in URLs.

See [SECURITY.md](SECURITY.md).

## Architecture

```
src/
  schemas/     Zod schemas: single source of truth; TS types via z.infer
  clinical/    versioned rule set (rules.ts), sources, pure interpretation and trend logic, copy, articles
  services/    persistence, safe JSON, import/export, CSV, downloads, formatting
  migrations/  stepwise migration registry (empty: current schema version is 1)
  context/     AppStateProvider: React state updates only after a successful write
  components/  layout, forms, cards, dialog, chart + table
  pages/       one per route
  styles/      Tailwind entry
  test/        Vitest + Testing Library suites, fixtures, storage mock
```

## Documentation

- [CLINICAL_SOURCES.md](CLINICAL_SOURCES.md): rules, sources, framework differences and review status
- [REGULATORY_GATES.md](REGULATORY_GATES.md): MHRA / HPRA / EU and data-protection checks before release
- [SECURITY.md](SECURITY.md): local data security, limitations and responsible disclosure
- [TESTING.md](TESTING.md): acceptance matrix
- [CHANGELOG.md](CHANGELOG.md)

## Licence

No licence has been chosen yet, so no `LICENSE` file is included. Until the owner chooses one, all rights are reserved by default. The owner should add a `LICENSE` file once a licence has been selected.

## Limitations

- The clinical content has **not** been reviewed by a clinician, and the source details come from the owner's specification without independent verification (see CLINICAL_SOURCES.md).
- Pregnancy, children and inflammation-specific thresholds are intentionally not applied.
- There is no offline service worker, so the app does not claim to work offline.
- There is no encrypted backup (a possible future requirement).
