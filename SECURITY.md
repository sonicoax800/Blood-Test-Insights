# Security and local health data

## Data handling

| Aspect | Design |
| --- | --- |
| Where data lives | Browser `localStorage`, key `blood-test-insights.state` (all app keys use the prefix `blood-test-insights.`). |
| Network | The app makes no network requests. The production CSP has `connect-src 'none'`. ESLint bans `fetch`, XHR, WebSocket, EventSource and `sendBeacon`, and a test scans the source for these. There are no analytics, ads, error-reporting services, external fonts, images or CDNs. |
| Hosting | Static files only. The host can still log IP addresses and access times. It never receives health figures. |
| URLs | No health data appears in paths, query strings or fragments. |
| Writes | Validated with Zod, then written in a single `setItem`. React state changes only after a successful write. Failures stay visible, and unsaved work can be retried or downloaded. |
| Reads | The stored JSON is structurally checked (prototype-pollution keys, depth, size), version-checked and validated. Corrupt data is never overwritten silently. |
| Imports | 5 MB limit → JSON parse → prototype-pollution, depth and size checks → app id and version checks (future versions rejected) → schema validation → migration → revalidation → preview → explicit confirmation → atomic commit. |
| Rendering | Everything is rendered as React text. There is no `dangerouslySetInnerHTML`, `innerHTML` or `eval`. Unknown extension fields are kept but never rendered. |
| CSV | Cells starting with `= + - @`, tab or CR are prefixed with `'`, and quotes, commas and line breaks are escaped. |
| Deletion | Delete-all removes only this app's prefixed keys. Other site data is unaffected. |

## Limitations users should know

- **Local storage is not encrypted.** Anyone with access to the browser profile, including other users of a shared device, extensions, malware, or someone with a stolen unlocked device, may be able to read it.
- Clearing browser data, or using private/incognito mode, can delete it.
- **Backups (JSON) and CSV exports are unencrypted plain text.**
- Browser and profile isolation applies: data does not sync between browsers or devices.
- Data protection law can still apply to health data even when it is stored locally.
- An encrypted backup is **not** implemented. It would be a separate future requirement.

## Dependencies

- Versions are pinned exactly in `package.json`. The lockfile must be committed (see README).
- CI runs `npm audit --omit=dev --audit-level=high`.
- No runtime code is loaded from third-party origins.

## Responsible disclosure

Please report suspected vulnerabilities privately, using GitHub's **"Report a vulnerability"** (Security → Advisories) on this repository. Please do not open a public issue. Include steps to reproduce and the affected version. Please don't include anyone's real health data. We aim to acknowledge reports within 7 days.

There are no bug bounties. Testing must not involve other people's data or devices.
