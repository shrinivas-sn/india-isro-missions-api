# Decisions — India ISRO Launch & Spacecraft API

## D-LIC — Licence and Duplication Gate (2026-12-06)

- **Decision:** **`go`** — Official ISRO launch & spacecraft tables (`https://www.isro.gov.in/LaunchMissions.html`, `https://www.isro.gov.in/SpacecraftMissions.html`) explicitly permit free reproduction without specific permission under `https://www.isro.gov.in/Website_Policy.html`.

### 1. Licence Clause (`https://www.isro.gov.in/Website_Policy.html`, HTTP `200`, verified 2026-12-06)
> "Material featured on this site belongs to the DOS/ISRO and the same may be reproduced free of charge in any format or media without requiring specific permission. This is subject to the material being reproduced accurately and not being used in a derogatory manner or in a misleading context. Wherever the material is being published or issued to others, the source must be prominently acknowledged."

### 2. Duplication & Differentiator Check (`research/isro-launch-data.md`)
- `github.com/isro/api` / `isro.vercel.app`: community repo (no licence, stale since `2025-01-03`, spacecraft stops at `id=112` `EOS-03` from 2021).
- `Launch Library 2` (`ll.thespacedevs.com`): `15 req/hour` keyless limit (`api-throttle`) and `0` spacecraft entries for `ISRO` / `Chandrayaan`.
- **v1 lead differentiator:** Current ISRO spacecraft/satellite specifications + full launch history up to `2026` (`NISAR`, `ANVESHA`, `EOS-05`) under explicit GoI reuse policy with zero rate-limit lock-in.
