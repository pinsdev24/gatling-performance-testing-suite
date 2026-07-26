import { global, details } from "@gatling.io/core";

/**
 * Non-Functional Requirements / Service Level Objectives used as Gatling assertions.
 * Tuned for local demo runs; tighten for staging qualification.
 */
export function defaultSloAssertions() {
  return [
    global().failedRequests().percent().lt(1.0),
    global().responseTime().percentile3().lt(1500),
    details("Search trips").responseTime().percentile3().lt(1200),
    details("Create booking").failedRequests().percent().lt(2.0)
  ];
}

export function smokeSloAssertions() {
  // Slightly looser than load SLOs to absorb cold-start / CI variance
  return [
    global().failedRequests().percent().lt(1.0),
    global().responseTime().percentile3().lt(3000)
  ];
}
