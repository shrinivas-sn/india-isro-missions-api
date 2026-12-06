# Decisions — India ISRO Launch & Spacecraft API

## D-LIC — Licence and Duplication Gate (2026-12-06)

- **Decision:** **`go`** — Official ISRO launch & spacecraft tables (`https://www.isro.gov.in/LaunchMissions.html`, `https://www.isro.gov.in/SpacecraftMissions.html`) explicitly permit free reproduction without specific permission under `https://www.isro.gov.in/Website_Policy.html`.

### 1. Licence Clause (`https://www.isro.gov.in/Website_Policy.html`, HTTP `200`, verified 2026-12-06)
> "Material featured on this site belongs to the DOS/ISRO and the same may be reproduced free of charge in any format or media without requiring specific permission. This is subject to the material being reproduced accurately and not being used in a derogatory manner or in a misleading context. Wherever the material is being published or issued to others, the source must be prominently acknowledged."

### 2. Duplication & Differentiator Check (`research/isro-launch-data.md`)
- `github.com/isro/api` / `isro.vercel.app`: community repo (no licence, stale since `2025-01-03`, spacecraft stops at `id=112` `EOS-03` from 2021).
- `Launch Library 2` (`ll.thespacedevs.com`): `15 req/hour` keyless limit (`api-throttle`) and `0` spacecraft entries for `ISRO` / `Chandrayaan`.
- **v1 lead differentiator:** Current ISRO spacecraft/satellite specifications + full launch history up to `2026` (`NISAR`, `ANVESHA`, `EOS-05`) under explicit GoI reuse policy with zero rate-limit lock-in.

## D-DESIGN — Endpoints, Storage & Portal (2026-12-06 — Awaiting Owner Input 6)

- **Approval state:** **Approved by owner (2026-12-06):** `"Approve all three designs (Phases 6, 8, and 9)"`. (`IDEA-LOG.md` moved to `design-approved`).

### Endpoints (`/v1`, CORS `*`, envelope `{ status, count, meta, data }`)

| Method & Path | Params | Behavior |
|---|---|---|
| `GET /health` | — | Health check |
| `GET /v1/spacecraft` | `q`, `vehicle`, `category`, `status`, `year`, `limit` (default `20`, max `100`), `offset` | Search & filter ISRO spacecraft (`137` entries across category sections) |
| `GET /v1/spacecraft/:id` | `:id` (e.g. `137-eos-05`) | Lookup single spacecraft (`404` if unknown) |
| `GET /v1/launches` | `q`, `vehicle`, `year`, `outcome`, `limit` (default `20`, max `100`), `offset` | Search & filter ISRO launch missions (`107` launches through `Oct 30, 2026`) |
| `GET /v1/launches/:id` | `:id` (e.g. `107-gslv-f18-nvs-03-mission`) | Lookup single launch mission (`404` if unknown) |
| `GET /v1/vehicles` | — | Distinct launcher types with mission counts |
| `GET /v1/meta` | — | Dataset summary & latest mission dates |

### Storage, Attribution & Portal
- **Storage:** Committed JSON (`0.081 MB` across `107` launches + `137` spacecraft; D5).
- **Attribution:** `"Data: Indian Space Research Organisation (ISRO), DOS, Government of India (isro.gov.in)."`
- **Portal pages (`CONVENTIONS.md`):** `/`, `/docs`, `/playground`, `/guides`, `/status`, `/about`.
- **Owner sign-off:** Approved by owner on `2026-12-06` (`"Approve all three designs (Phases 6, 8, and 9)"`).

## D-AUDIT — Production Readiness & Non-Fixture Spot-Checks (2026-12-06)

- **Decision:** **`prod-audit-passed`**
- **Automated Verification (`SITE_URL=https://india-isro-missions-api.vercel.app`):**
  - `npm run verify` exited `0` (ingest + backend tests, SSR route render tests, Vite build + prerender of 8 routes + `404.html`, dist build tests, and `verify-seo` `0 errors, 0 warnings`).
  - `real-data-gate.js` returned `PASS (0 finding(s))`.
  - `manifest.js validate` exited `0`.
- **Non-Fixture Side-by-Side Spot-Checks vs Live `isro.gov.in` (`LaunchMissions.html` & `SpacecraftMissions.html`):**
  1. `99-pslv-c60-spadex-mission` (`PSLV-C60/SPADEX Mission`, `Dec 30, 2024`, payload `SPADEX-A, SPADEX-B, POEM-4`): confirmed live on `LaunchMissions.html`.
  2. `97-sslv-d3-eos-08-mission` (`SSLV-D3/EOS-08 Mission`, `Aug 16, 2024`, vehicle `SSLV`, payload `EOS-08`): confirmed live on `LaunchMissions.html`.
  3. `94-pslv-c57-aditya-l1-mission` (`PSLV-C57/Aditya-L1 Mission`, `Sep 02, 2023`, vehicle `PSLV-XL`, payload `Aditya-L1 payloads`) + `Chandrayaan-3`: confirmed live on `LaunchMissions.html` and `SpacecraftMissions.html`.
- **8-Dimension Audit & Remediation Summary:**
  - Read-only `prod-auditor` pass surfaced: malformed `%` decode 500 -> 400 (`app.js`), chronological `latest_spacecraft` sorting for 2026 missions (`isro-service.js`), chronological `DD-MM-YYYY` sorting in `build-snapshot.mjs`, accurate schema/sample fields in `guidesData.js` & `about.json`, OpenAPI `{id}` path parameters in `geo.mjs`, `HomePage` empty-state + abort guard + `StatusPage` unmount abort, and `44px` footer links (`styles.css`). All resolved and re-verified.
