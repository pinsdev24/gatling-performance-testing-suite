import { csv, jsonPath, pause, scenario } from "@gatling.io/core";
import { http, status } from "@gatling.io/http";
import { travelDate } from "../config/httpProtocol";

const routesFeeder = csv("routes.csv").random();

/**
 * Browse-heavy user profile (~60% of peak traffic in the workload model):
 * list stations → search trips → open trip details. No booking.
 */
export const browseJourney = scenario("Browse trips")
  .feed(routesFeeder)
  .exec(
    http("List stations")
      .get("/api/stations")
      .check(status().is(200))
      .check(jsonPath("$.stations[0].code").exists())
  )
  .pause(1, 2)
  .exec((session) => session.set("travelDate", travelDate()))
  .exec(
    http("Search trips")
      .get("/api/trips/search")
      .queryParam("from", "#{from}")
      .queryParam("to", "#{to}")
      .queryParam("date", "#{travelDate}")
      .check(status().is(200))
      .check(jsonPath("$.trips[0].id").optional().saveAs("tripId"))
  )
  .pause(1, 3)
  .doIf((session) => session.contains("tripId"))
  .then(
    http("Get trip details")
      .get("/api/trips/#{tripId}")
      .check(status().is(200))
  );
