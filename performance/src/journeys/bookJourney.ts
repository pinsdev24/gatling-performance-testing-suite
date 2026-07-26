import { csv, jsonPath, pause, scenario, StringBody } from "@gatling.io/core";
import { http, status } from "@gatling.io/http";
import { travelDate } from "../config/httpProtocol";

const usersFeeder = csv("users.csv").circular();
const routesFeeder = csv("routes.csv").random();

/**
 * Booker user profile (~40% of peak traffic):
 * login → search → reserve → pay → fetch booking.
 */
export const bookJourney = scenario("Book and pay")
  .feed(usersFeeder)
  .feed(routesFeeder)
  .exec(
    http("Login")
      .post("/api/auth/login")
      .asJson()
      .body(StringBody('{"email":"#{email}","password":"#{password}"}'))
      .check(status().is(200))
      .check(jsonPath("$.token").saveAs("token"))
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
      .check(jsonPath("$.trips[0].id").saveAs("tripId"))
  )
  .pause(1, 2)
  .exec(
    http("Create booking")
      .post("/api/bookings")
      .header("Authorization", "Bearer #{token}")
      .asJson()
      .body(StringBody('{"tripId":#{tripId},"passengers":1}'))
      .check(status().in(201, 409))
      .check(jsonPath("$.id").optional().saveAs("bookingId"))
  )
  .pause(1, 2)
  .doIf((session) => session.contains("bookingId"))
  .then(
    http("Pay booking")
      .post("/api/bookings/#{bookingId}/pay")
      .header("Authorization", "Bearer #{token}")
      .asJson()
      .check(status().is(200))
      .check(jsonPath("$.status").is("PAID"))
  )
  .pause(1)
  .doIf((session) => session.contains("bookingId"))
  .then(
    http("Get booking")
      .get("/api/bookings/#{bookingId}")
      .header("Authorization", "Bearer #{token}")
      .check(status().is(200))
  );
