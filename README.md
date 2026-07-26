# Gatling Performance Testing Suite — RailBook

Portfolio project that demonstrates **junior performance testing** skills aligned with modern delivery practices: preparing campaigns, modelling workloads, scripting with **Gatling (TypeScript)**, validating **REST APIs** + **SQL** data, checking **SLOs/NFRs**, integrating tests in **CI/CD**, and producing analysis artefacts.

> Demo context: a small **railway booking API** (search → reserve → pay), useful for interview conversations about public-transport digital systems.

## Why this project exists

It maps directly to day-to-day performance testing activities:

| JD theme | Where it shows in this repo |
| --- | --- |
| Load / Stress / Endurance / Scalability | `performance/src/*Simulation.gatling.ts` |
| Workload models & user profiles | `docs/workload-model.md`, CSV feeders, browse/book journeys |
| Gatling scripts & assets | `performance/` |
| CI/CD integration | `.github/workflows/performance-ci.yml` |
| REST APIs | `api/` Express service |
| Relational DB + SQL | SQLite schema, seed queries, indexes |
| Environment readiness | `docs/environment-checklist.md` |
| Metrics & bottleneck analysis | Gatling HTML reports + `docs/sample-analysis-report.md` |
| SLOs / NFRs | `docs/nfr-slo.md`, `performance/src/config/slo.ts` |
| Git collaboration | GitHub Actions on PR/push |

## Architecture

```text
┌─────────────────┐     REST/JSON      ┌──────────────────────┐
│ Gatling TS      │ ─────────────────► │ RailBook API (Node)  │
│ campaigns       │                    │ Express + SQLite     │
└─────────────────┘                    └──────────────────────┘
        │                                         │
        ▼                                         ▼
 HTML report + SLO assertions              SQL seed / bookings
```

## Prerequisites

- **Node.js 24+** and npm 11+ (required by Gatling JS SDK)
- Git
- curl (for health checks)

## Quick start

### 1. Start the API

```bash
cd api
npm install
npm run seed
npm start
```

API: `http://localhost:8080`  
Health: `GET /health`

### 2. Run a performance campaign

In another terminal:

```bash
cd performance
npm install
npm run smoke        # CI-friendly
npm run load         # peak workload
npm run stress       # beyond capacity
npm run endurance    # soak (default 3 min)
npm run scalability  # stepped ramp
```

Open the latest report under `performance/target/gatling/*/index.html`.

### Useful parameters

```bash
npx gatling run --typescript --simulation loadSimulation \
  baseUrl=http://localhost:8080 \
  peakBrowse=8 \
  peakBook=5 \
  travelDate=2026-07-26
```

## API surface (under test)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Environment readiness |
| GET | `/metrics/summary` | Pre/post DB sanity |
| POST | `/api/auth/login` | Authenticate test user |
| GET | `/api/stations` | Station catalogue |
| GET | `/api/trips/search` | Search by route + date |
| GET | `/api/trips/:id` | Trip details |
| POST | `/api/bookings` | Reserve seats |
| POST | `/api/bookings/:id/pay` | Pay reservation |
| GET | `/api/bookings/:id` | Fetch booking |

Test users are seeded with password `Passw0rd!` (see `performance/resources/users.csv`).

## Campaign cheat-sheet

| npm script | Campaign | Intent |
| --- | --- | --- |
| `npm run smoke` | Smoke | Script + connectivity + basic SLO gate (CI) |
| `npm run load` | Load | Expected peak, SLO assertions |
| `npm run stress` | Stress | Find degradation / breaking point |
| `npm run endurance` | Endurance | Sustained load / stability |
| `npm run scalability` | Scalability | Stepped increase |

## Sample Gatling analysis

Screenshots from a **Load** campaign (`loadSimulation`, ~1m05s, browse/book mix). Full narrative: [sample analysis report](docs/sample-analysis-report.md).

### Global overview — SLO assertions & request stats

Error rate stayed under 1%, but **p95 breached** the Load SLO (global p95 ≈ 5.2s vs target under 1.5s) — exactly the kind of signal used for bottleneck follow-up.

![Gatling load report — global overview with response time ranges, OK/KO, and SLO assertions](docs/assets/gatling-load-overview.png)

### Details — Search trips (primary latency contributor)

Request-level view for `Search trips`: distribution, percentiles, and a rare empty-result check failure under concurrent load.

![Gatling load report — Search trips detail with percentiles and response time distribution](docs/assets/gatling-search-trips-detail.png)

## Documentation

- [Workload model](docs/workload-model.md)
- [NFRs & SLOs](docs/nfr-slo.md)
- [Environment checklist](docs/environment-checklist.md)
- [Sample analysis report](docs/sample-analysis-report.md)

## CI/CD

GitHub Actions workflow **Performance CI**:

1. Installs & seeds the API  
2. Starts the service  
3. Runs the Gatling **smoke** simulation  
4. Uploads the HTML report as an artifact  
5. Fails the job if smoke SLO assertions fail  

## CV / LinkedIn blurb (copy-paste)

> Built a Gatling (TypeScript) performance testing suite against a mock railway booking REST API: designed workload models and user profiles, implemented Load/Stress/Endurance/Scalability campaigns with SLO assertions, integrated smoke tests in GitHub Actions CI/CD, and produced analysis templates for bottleneck identification (APIs, SQL, metrics).

## Interview talking points

1. How you derived **user profiles** and a **60/40 workload mix** from a simple business flow  
2. Difference between **Load vs Stress vs Endurance vs Scalability** and when you pick each  
3. Why **assertions** encode SLOs in the pipeline (shift-left performance)  
4. How you would investigate a rising **search p95** (demo includes intentional search latency)  
5. What you verify in an **environment checklist** before a qualification campaign  

## Project layout

```text
api/                  Mock RailBook REST API + SQLite
performance/          Gatling TypeScript simulations & feeders
docs/                 Workload model, SLOs, checklist, report template
.github/workflows/    CI smoke performance gate
```

## License

MIT — feel free to fork and adapt for your own portfolio.
