import { constantUsersPerSec, getParameter, simulation } from "@gatling.io/core";
import { httpProtocol } from "./config/httpProtocol";
import { defaultSloAssertions } from "./config/slo";
import { bookJourney } from "./journeys/bookJourney";
import { browseJourney } from "./journeys/browseJourney";

/**
 * Endurance (soak) Testing campaign — sustained moderate load to surface leaks / drift.
 * Default duration is short for local demos; raise sustainMinutes for real soak runs.
 */
export default simulation((setUp) => {
  const browseRate = Number(getParameter("browseRate", "3"));
  const bookRate = Number(getParameter("bookRate", "2"));
  const sustainMinutes = Number(getParameter("sustainMinutes", "3"));
  const sustainSeconds = sustainMinutes * 60;

  setUp(
    browseJourney.injectOpen(constantUsersPerSec(browseRate).during(sustainSeconds)),
    bookJourney.injectOpen(constantUsersPerSec(bookRate).during(sustainSeconds))
  )
    .assertions(...defaultSloAssertions())
    .protocols(httpProtocol());
});
