import { getParameter } from "@gatling.io/core";
import { http } from "@gatling.io/http";

export function baseUrl(): string {
  return getParameter("baseUrl", "http://localhost:8080");
}

export function httpProtocol() {
  return http
    .baseUrl(baseUrl())
    .acceptHeader("application/json")
    .contentTypeHeader("application/json")
    .userAgentHeader("RailBook-Gatling-Suite/1.0");
}

/** Travel date used by search feeders (YYYY-MM-DD). Defaults to tomorrow UTC. */
export function travelDate(): string {
  const override = getParameter("travelDate", "");
  if (override) {
    return override;
  }
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
