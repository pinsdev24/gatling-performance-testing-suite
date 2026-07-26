import { getParameter, rampUsersPerSec, simulation } from "@gatling.io/core";
import { httpProtocol } from "./config/httpProtocol";
import { bookJourney } from "./journeys/bookJourney";
import { browseJourney } from "./journeys/browseJourney";

/**
 * Scalability Testing campaign — stepped arrival-rate increase to observe scaling behaviour.
 */
export default simulation((setUp) => {
  const stepSeconds = Number(getParameter("stepSeconds", "30"));

  setUp(
    browseJourney.injectOpen(
      rampUsersPerSec(1).to(3).during(stepSeconds),
      rampUsersPerSec(3).to(6).during(stepSeconds),
      rampUsersPerSec(6).to(10).during(stepSeconds),
      rampUsersPerSec(10).to(14).during(stepSeconds)
    ),
    bookJourney.injectOpen(
      rampUsersPerSec(1).to(2).during(stepSeconds),
      rampUsersPerSec(2).to(4).during(stepSeconds),
      rampUsersPerSec(4).to(6).during(stepSeconds),
      rampUsersPerSec(6).to(8).during(stepSeconds)
    )
  )
    .protocols(httpProtocol());
});
