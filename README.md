# India ISRO Launch & Spacecraft API

Free, keyless REST API for official Indian Space Research Organisation (ISRO) launch missions, launch vehicles, and spacecraft specifications from `isro.gov.in`.

Source: Indian Space Research Organisation (ISRO), Department of Space, Government of India (`https://www.isro.gov.in/LaunchMissions.html`, `https://www.isro.gov.in/SpacecraftMissions.html`), reused under ISRO's Website Policy (`https://www.isro.gov.in/Website_Policy.html`). Every API response carries `meta.attribution` and `source_url`.

## Endpoints

| Route | Returns |
|---|---|
| `GET /health` | API name, dataset counts, coverage years, and endpoint list |
| `GET /v1/spacecraft[?q=&vehicle=&category=&status=&year=&limit=&offset=]` | Filter and paginate ISRO spacecraft (`limit` default 20, max 100) |
| `GET /v1/spacecraft/:id` | Single spacecraft record by slug ID (e.g. `49-nisar`) |
| `GET /v1/launches[?q=&vehicle=&year=&outcome=&limit=&offset=]` | Filter and paginate ISRO launch missions (`limit` default 20, max 100) |
| `GET /v1/launches/:id` | Single launch mission record by slug ID (e.g. `98-pslv-c59-proba-3-mission`) |
| `GET /v1/vehicles` | Distinct launcher types with launch and spacecraft counts |
| `GET /v1/meta` | Dataset coverage, counts, categories, statuses, and latest mission records |

## Run locally

Node 22 or newer:

```bash
npm install
npm start
cd frontend && npm install && npm run build
```

## Verify

```bash
npm run verify
```

## Licence

- **Code:** MIT
- **Data:** ISRO / DOS Website Policy (`https://www.isro.gov.in/Website_Policy.html`) — free reproduction with attribution.

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-isro-missions-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [37 more on the About page](https://india-isro-missions-api.vercel.app/about#more-apis).
<!-- identity:end -->
