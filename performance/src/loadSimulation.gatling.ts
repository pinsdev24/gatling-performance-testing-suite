import {
  constantUsersPerSec,
  getParameter,
  rampUsersPerSec,
  simulation
} from "@gatling.io/core";
import { httpProtocol } from "./config/httpProtocol";
import { defaultSloAssertions } from "./config/slo";
import { bookJourney } from "./journeys/bookJourney";
import { browseJourney } from "./journeys/browseJourney";

/**
 * Load Testing campaign — realistic peak workload mix.
 * Workload distribution: ~60% browse / ~40% book (see docs/workload-model.md).
 */
export default simulation((setUp) => {
  const peakBrowse = Number(getParameter("peakBrowse", "6"));
  const peakBook = Number(getParameter("peakBook", "4"));
  const rampSeconds = Number(getParameter("rampSeconds", "30"));
  const sustainSeconds = Number(getParameter("sustainSeconds", "60"));

  setUp(
    browseJourney.injectOpen(
      rampUsersPerSec(1).to(peakBrowse).during(rampSeconds),
      constantUsersPerSec(peakBrowse).during(sustainSeconds)
    ),
    bookJourney.injectOpen(
      rampUsersPerSec(1).to(peakBook).during(rampSeconds),
      constantUsersPerSec(peakBook).during(sustainSeconds)
    )
  )
    .assertions(...defaultSloAssertions())
    .protocols(httpProtocol());
});
