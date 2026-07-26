import {
  getParameter,
  rampUsersPerSec,
  simulation,
  stressPeakUsers
} from "@gatling.io/core";
import { httpProtocol } from "./config/httpProtocol";
import { bookJourney } from "./journeys/bookJourney";
import { browseJourney } from "./journeys/browseJourney";

/**
 * Stress Testing campaign — push beyond expected capacity to find breaking points.
 * Assertions are intentionally looser; focus is on degradation patterns.
 */
export default simulation((setUp) => {
  const peakUsers = Number(getParameter("peakUsers", "80"));
  const rampSeconds = Number(getParameter("rampSeconds", "45"));

  setUp(
    browseJourney.injectOpen(
      rampUsersPerSec(2).to(12).during(rampSeconds),
      stressPeakUsers(peakUsers).during(30)
    ),
    bookJourney.injectOpen(
      rampUsersPerSec(1).to(8).during(rampSeconds),
      stressPeakUsers(Math.floor(peakUsers * 0.5)).during(30)
    )
  )
    .protocols(httpProtocol());
});
