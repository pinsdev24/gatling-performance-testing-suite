# Sample Performance Analysis Report

**Application:** RailBook API (demo)  
**Campaign:** Load Testing (`loadSimulation`)  
**Environment:** local  
**Date:** 2026-07-25  
**Build:** local workspace  
**Evidence:** [Gatling global overview](./assets/gatling-load-overview.png) · [Search trips detail](./assets/gatling-search-trips-detail.png)

## 1. Objectives

- Validate peak workload mix (≈60% browse / 40% book) against agreed SLOs.
- Produce evidence for delivery teams (pass/fail + bottleneck hints).

## 2. Test setup

| Item | Value |
| --- | --- |
| Tool | Gatling JS/TS 3.15 |
| Simulation | `loadSimulation` |
| Base URL | `http://localhost:8080` |
| Ramp | 20 s |
| Sustain | 40 s |
| Peak arrival | Browse 4 VU/s · Book 3 VU/s |
| Duration | ~1 m 05 s |
| Dataset | Seeded SQLite + CSV feeders |

## 3. SLO results

| SLO | Target | Observed | Status |
| --- | --- | --- | --- |
| Global error rate | < 1% | 0.07% (1 / 1424) | **PASS** |
| Global p95 | < 1500 ms | **5213 ms** | **FAIL** |
| Search trips p95 | < 1200 ms | **3400 ms** | **FAIL** |
| Create booking errors | < 2% | 0% | **PASS** |

## 4. Observations

1. **Throughput** ≈ 21.6 req/s with near-zero functional failures (1 KO).
2. **Latency dominates the fail gate**: ~37% of responses were ≥ 1200 ms.
3. **Search trips** is a major contributor (p95 3400 ms, mean 935 ms) — matches the intentional search latency / single-threaded Node event-loop saturation under concurrency.
4. One search returned an empty trip list (`jsonPath($.trips[0].id)` missing), which also broke a follow-up booking that expected `tripId`.

## 5. Bottleneck hypotheses

| Symptom | Likely cause | Next investigation |
| --- | --- | --- |
| Global / Search p95 ≫ SLO | CPU busy-wait on search + event-loop contention | Remove/reduce `SEARCH_LATENCY_MS`; profile CPU; add caching |
| Long tail up to ~8.5 s | Queueing under concurrent VU arrival | Cap arrival rate; horizontal scale; async I/O |
| Rare empty search result | Date/route edge case or race on inventory view | Harden feeder dates; distinguish “no trips” from system error |

## 6. Recommendations

1. Keep **Smoke** in CI; treat this Load result as a **qualification fail** until p95 is recovered.
2. Split business empty-results from system 5xx in checks/reporting.
3. Re-run Load after removing artificial search latency to establish a clean baseline, then re-introduce realistic think times only.
4. For endurance, extend soak once Load SLOs pass.

## 7. Conclusion

**FAIL** — reliability SLOs met, latency SLOs missed. Not ready for the next qualification gate until Search/global p95 are brought under target.
