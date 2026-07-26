# Workload Model — RailBook Performance Suite

This document describes the **user profiles**, **workload distribution** and **campaign types** used for performance testing. It mirrors how a junior performance tester would translate NFRs into executable Gatling scenarios.

## Business context

RailBook is a demo railway booking API (search → reserve → pay). Peak traffic is assumed around weekday commute windows and weekend leisure travel.

## User profiles

| Profile | Share of peak | Journey | Think time |
| --- | --- | --- | --- |
| **Browser** | ~60% | List stations → Search trips → View trip details | 1–3 s |
| **Booker** | ~40% | Login → Search → Create booking → Pay → Get booking | 1–2 s |

Test data is driven from CSV feeders:

- `resources/users.csv` — authenticated bookers
- `resources/routes.csv` — Belgian station pairs (BRU↔ANR, BRU↔GNT, …)

## Campaign types

| Campaign | Goal | Injection pattern | Script |
| --- | --- | --- | --- |
| **Smoke** | Script + environment readiness | Few users at once | `smokeSimulation` |
| **Load** | Validate SLOs at expected peak | Ramp then constant arrival rate | `loadSimulation` |
| **Stress** | Find breaking point / degradation | Ramp + stress peak | `stressSimulation` |
| **Endurance** | Stability over time (leaks, drift) | Constant moderate rate | `enduranceSimulation` |
| **Scalability** | Behaviour as load steps up | Stepped ramp | `scalabilitySimulation` |

## Workload parameters

Override via Gatling parameters, for example:

```bash
npx gatling run --typescript --simulation loadSimulation \
  baseUrl=http://localhost:8080 \
  peakBrowse=8 \
  peakBook=5 \
  rampSeconds=45 \
  sustainSeconds=120
```

## Mapping to NFRs / SLOs

See [nfr-slo.md](./nfr-slo.md) for response-time and error-rate targets asserted in Gatling.
