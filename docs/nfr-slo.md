# Non-Functional Requirements & Service Level Objectives

These targets are encoded as **Gatling assertions** in `performance/src/config/slo.ts` so CI can fail when campaigns breach SLOs.

## Functional scope under test

- REST APIs: auth, stations, trip search, booking, payment
- Persistence: SQLite (stand-in for a relational DB in a real estate)
- Auth: bearer token issued at login

## SLOs (local / demo baseline)

| Metric | Target | Applies to |
| --- | --- | --- |
| Global error rate | < 1% | Smoke, Load, Endurance |
| Global p95 response time | < 3000 ms | Smoke (allows cold-start / CI variance) |
| Global p95 response time | < 1500 ms | Load, Endurance |
| Search trips p95 | < 1200 ms | Load, Endurance |
| Create booking error rate | < 2% | Load, Endurance (includes expected 409 seat conflicts under concurrency) |

> Stress and Scalability campaigns intentionally omit strict assertions so analysts can observe degradation curves without forcing a red build.

## How to tighten for staging

1. Lower percentile thresholds after measuring a healthy baseline.
2. Split “business errors” (409) from “system errors” (5xx) with finer request naming / checks.
3. Add throughput SLOs (e.g. bookings/min) once capacity is known.

## Evidence artefacts

After each run, Gatling writes an HTML report under `performance/target/gatling/`.

Use [sample-analysis-report.md](./sample-analysis-report.md) as a template for communicating findings to delivery teams.
