import { atOnceUsers, simulation } from "@gatling.io/core";
import { httpProtocol } from "./config/httpProtocol";
import { smokeSloAssertions } from "./config/slo";
import { bookJourney } from "./journeys/bookJourney";
import { browseJourney } from "./journeys/browseJourney";

/**
 * Smoke campaign — CI-friendly validation of scripts, connectivity and basic SLOs.
 */
export default simulation((setUp) => {
  setUp(
    browseJourney.injectOpen(atOnceUsers(2)),
    bookJourney.injectOpen(atOnceUsers(2))
  )
    .assertions(...smokeSloAssertions())
    .protocols(httpProtocol());
});
