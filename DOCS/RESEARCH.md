# Candidate: ISRO Launch History & Spacecraft Data API

Date: 2026-08-09
Researched by: api-idea-scout (discovery mode)

## Idea

A keyless REST API covering ISRO launch history, rockets, and spacecraft — launch dates, vehicle
type, mission outcome, spacecraft specs.

## Data source

ISRO publishes mission/launch information on isro.gov.in; data.gov.in has an "ISRO" keyword
category (https://www.data.gov.in/keywords/ISRO) though a specific structured launch-history
resource wasn't confirmed from search alone.

## License findings

Not pursued in depth — moot given the duplication finding below. Notably, one of the existing
competing services is **ISRO's own official GitHub organization**, which undercuts the premise of
this candidate before licensing is even relevant.

## Duplication check

This is the most comprehensively duplicated candidate in this batch:

- **`github.com/isro/api`** — "Open Source API for Launched Spacecrafts & Rockets data of ISRO,"
  published under the official `isro` GitHub organization itself. If the data owner already
  ships a free, open-source API for this data, a new project doesn't fill a gap — it duplicates
  the source's own distribution channel.
- **ISRO Statistics API** (https://isrostats.in/apis, https://publicapi.dev/isro-statistics-api)
  — satellite launches and mission statistics.
- **isro.vercel.app** — community-hosted API serving `/api/spacecrafts` and similar endpoints,
  built on the same underlying data.
- **VyomTracker API** — open-source REST API for all ISRO launches (per dev.to writeup).
- **ISRO-Enthuasist/API** on GitHub — launch vehicles and satellites launched for other countries.
- Globally: **Launch Library 2** (https://ll.thespacedevs.com, https://thespacedevs.com/llapi) —
  "600+ scheduled and 7,500+ past missions across SpaceX, ULA, Rocket Lab, ISRO, JAXA, ESA,
  Roscosmos, Blue Origin, and more," explicitly stated to be "accessible to everyone, for free."
  This covers ISRO launches as a subset of comprehensive global launch data, maintained by an
  active team (The Space Devs) with a public roadmap and tutorials.

## Update cadence

ISRO launches are infrequent (roughly monthly at most) — a weekly/event-driven cron would easily
keep pace. Not the blocker.

## Scope sketch

Not developed in detail — a v1 (launches, spacecraft, launch vehicles) would be small and
comparable to calendar-api, but scope was never going to be the deciding factor here.

## Scorecard

| # | Criterion | Result |
|---|---|---|
| 1 | Data source exists & is legally redistributable | not fully assessed — moot given criterion 2 |
| 2 | Not already well-served | **fail** — ISRO's own GitHub org ships an open-source API for this data; at least 4 additional community APIs exist; and the global Launch Library 2 API already covers ISRO launches for free at larger scope |
| 3 | Sane update cadence | pass |
| 4 | Buildable v1 scope | pass (not deeply scoped, given criterion 2) |
| 5 | Awesome-list submission fit | moot |

## Verdict: no-go

The clearest no-go in this batch: the data owner (ISRO) already publishes their own open-source
API for this exact data, on top of multiple community and global alternatives. There is no
plausible gap to fill.


## Re-check 05/12/2026 — competitor rules v2

Criterion 2 re-run under the v2 rules. The original "fail" counted ISRO's GitHub org as
well-serving without checking freshness, licence or quota. Checked now.

### Competitor search

| Source | Query | Result count | Note |
|---|---|---|---|
| public-apis README (raw, fetched 05/12/2026) | grep `isro` | 1 | listed: ISRO (isro.vercel.app), "ISRO Space Crafts Information", no auth, HTTPS, CORS "No" |
| public-apis.io | not searched | - | raw README used |
| Web search | "ISRO launches API RapidAPI OR Postman OR kaggle OR huggingface dataset" | 15 links | isro/api, isrostats.in, PyPI ISRO, HF dataset, Bhoonidhi (imagery) |
| RapidAPI / Postman | same query | 0 | none surfaced; hubs not searched directly (JS) |
| Official API: api.data.gov.in | web search "ISRO" | 0 launch resources | keyword page only |
| Official API: API Setu / ISRO developer page | web search | 0 | only Bhoonidhi STAC API (satellite imagery, access by email), not launch data |
| npm | "isro launch", "isro api", "indian rocket launches" | 29,337 / 792,809 / 25,339 | noise; no ISRO launch package in top hits |
| PyPI | exact `isro` | 200 | pypi.org/project/ISRO wrapper for the community API |
| GitHub repos | "isro launch", "isro api", "indian rocket launches" | 123, 128, 7 | isro/api, KapilDevPal/ISRO-Live-API, many hobby apps |
| Hugging Face | web search | 1 | juliensimon/isro-missions (112 spacecraft, 81 launchers; static, lastModified 02/04/2026) |
| Kaggle | web search | 0 | none surfaced |
| Wikidata | not searched | - | skipped for budget |
| MCP servers (GitHub) | "isro mcp" | 1 | not inspected |

### Competitor table

| Name | URL | Free/paid | Keyless/keyed + quota | Last update | v1 coverage (launches, vehicles, spacecraft) | Verified how |
|---|---|---|---|---|---|---|
| isro/api + isro.vercel.app | https://github.com/isro/api, https://isro.vercel.app | free | keyless | last commit 03/01/2025 (23 months ago); data stops at EOS-03 (id 112, 2021) | spacecraft + launchers + customer sats; no launch-event history (~67%) | live call below; GitHub API |
| Launch Library 2 | https://ll.thespacedevs.com | free | keyless, 15 requests/hour per IP | live (latest ISRO launch 30/10/2026; record updated 24/11/2026) | launches yes (101 ISRO), vehicle configs yes (12), spacecraft/satellite entries 0 (~67%) | live calls below |
| ISRO Statistics API | https://isrostats.in/apis | free | keyless | not stated | launches and missions | web search only (not called) |
| HF dataset isro-missions | https://huggingface.co/datasets/juliensimon/isro-missions | free | dataset only | 02/04/2026, built from isro/api | static copy | HF API |
| Other GitHub hobby repos | e.g. KapilDevPal/ISRO-Live-API | free | self-host | 03/08/2026 | partial | search only |

### Verification of top competitors

```
GET https://isro.vercel.app/api/launchers            -> HTTP 200  {"launchers":[{"id":"SLV-3E1"},...}
GET https://isro.vercel.app/api/spacecrafts          -> HTTP 200  112 entries, last: {"id":112,"name":"EOS-03"}
GET api.github.com/repos/isro/api                    -> pushed_at 2025-01-03, stars 169, license null, archived false
GET api.github.com/repos/isro/api/commits?per_page=1 -> 2025-01-03 "chore: new spacecraft launched ... Chandrayaan 3 (#52)"
GET ll.thespacedevs.com/2.3.0/launches/?lsp__name=Indian Space Research Organization&limit=2 -> HTTP 200, count 121 (101 previous)
GET ll.thespacedevs.com/2.3.0/launches/previous/?lsp__name=...&limit=1 -> "GSLV Mk II | IRNSS-1L (NVS-03)" 2026-10-30
GET ll.thespacedevs.com/2.3.0/launcher_configurations/?manufacturer__name=ISRO -> count 12
GET ll.thespacedevs.com/2.3.0/spacecraft/?search=Chandrayaan -> count 0 ; spacecraft_configurations/?search=ISRO -> count 0
GET ll.thespacedevs.com/2.3.0/api-throttle/          -> {"your_request_limit":15,"limit_frequency_secs":3600}
```
Note: the original note said ISRO "ships" this API. The `isro` org repo is a community project (no licence,
no update in 23 months); data lacks everything after EOS-03.

### Demand

- https://huggingface.co/datasets/juliensimon/isro-missions (updated 02/04/2026): someone repackaged the ISRO API data, which signals ongoing use.
- https://github.com/isro/api: 169 stars; PyPI wrapper exists. Open issues are junk (e.g. #58 06/11/2026), no clear request for fresh data.
- ISRO launches continue (NVS-03 on 30/10/2026; Gaganyaan abort test TBD per Launch Library 2 record updated 24/11/2026), so current-data need grows.
- Direct request for a current ISRO API: none found.

### Differentiator

(a) isro/api / isro.vercel.app: stale (no update in 12+ months, data ends 2021) and no licence. (b) Launch Library 2: quota-limited keyless (15 requests/hour), and covers about 67% of v1 (no spacecraft or satellite records, 0 hits for Chandrayaan). Gap: current, licensed ISRO launch + satellite data without a 15/hour cap. Caveat: this gap is thin; LL2 well-covers launches, so a v1 limited to launches would fail. v1 must lead with spacecraft/satellite specs.

### Criterion 2 under v2 rules: pass (differentiator: isro/api stale 23 months and unlicensed; Launch Library 2 limited to 15 req/hour and has no spacecraft records)
Demand is weak and indirect, so treat as a low-confidence pass. Criterion 1 (ISRO source licence) is still unassessed.

---

## Re-score 06/12/2026 — rules.json

### Unblock attempts
- Fetched `https://www.isro.gov.in/Website_Policy.html` (`curl`, HTTP `200`):
  > "Material featured on this site belongs to the DOS/ISRO and the same may be reproduced free of charge in any format or media without requiring specific permission. This is subject to the material being reproduced accurately and not being used in a derogatory manner or in a misleading context. Wherever the material is being published or issued to others, the source must be prominently acknowledged"
- Fetched real current records directly from `https://www.isro.gov.in/LaunchMissions.html` (`98 PSLV-C59/Proba-3 Mission Dec 05, 2024`, `97 SSLV-D3/EOS-08 Mission Aug 16, 2024`, `96 GSLV-F14/INSAT-3DS Mission Feb 17, 2024`) and `https://www.isro.gov.in/SpacecraftMissions.html` (`49 NISAR 30-07-2025 GSLV-F16 Operational`, `50 ANVESHA (EOS-N1) 12-01-2026 PSLV-C62 Launch unsuccessful`, `51 EOS-05 04-09-2026 GSLV-F17`).

## Verdict 06/12/2026: go

- Hard gates: Licence `pass` (`isro.gov.in/Website_Policy.html`), Competitor `pass` (`isro/api` stale since 01/2025 & unlicensed; Launch Library 2 15 req/h & 0 spacecraft entries), Real records `pass` (launches + spacecraft up to Sep 2026 fetched).
- **Ranking score (rules.json):** `gap_strength=2` (6) + `demand=1` (2) + `data_quality=2` (4) + `scope_small=1` (1) + `cadence_cronable=1` (1) = **14 / 21**.
- Moved to `shortlisted` under `## Ready to build`.
