const express = require("express");
const { db } = require("../db");

const router = express.Router();

function artificialLatency(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // Busy-wait to simulate CPU-bound work under load (demo bottleneck)
  }
}

router.get("/search", (req, res) => {
  const { from, to, date } = req.query;

  if (!from || !to || !date) {
    return res.status(400).json({
      error: "Query params from, to and date (YYYY-MM-DD) are required"
    });
  }

  // Intentional demo bottleneck: search becomes slower under concurrent load
  if (process.env.ENABLE_SEARCH_LATENCY !== "false") {
    artificialLatency(Number(process.env.SEARCH_LATENCY_MS || 15));
  }

  const trips = db
    .prepare(
      `
      SELECT
        t.id,
        t.from_station AS fromStation,
        fs.name AS fromName,
        t.to_station AS toStation,
        ts.name AS toName,
        t.departure_at AS departureAt,
        t.arrival_at AS arrivalAt,
        t.price_cents AS priceCents,
        t.seats_available AS seatsAvailable
      FROM trips t
      JOIN stations fs ON fs.code = t.from_station
      JOIN stations ts ON ts.code = t.to_station
      WHERE t.from_station = ?
        AND t.to_station = ?
        AND date(t.departure_at) = date(?)
        AND t.seats_available > 0
      ORDER BY t.departure_at
      LIMIT 50
    `
    )
    .all(String(from).toUpperCase(), String(to).toUpperCase(), String(date));

  return res.json({
    from: String(from).toUpperCase(),
    to: String(to).toUpperCase(),
    date,
    count: trips.length,
    trips
  });
});

router.get("/:id", (req, res) => {
  const trip = db
    .prepare(
      `
      SELECT
        t.id,
        t.from_station AS fromStation,
        t.to_station AS toStation,
        t.departure_at AS departureAt,
        t.arrival_at AS arrivalAt,
        t.price_cents AS priceCents,
        t.seats_available AS seatsAvailable
      FROM trips t
      WHERE t.id = ?
    `
    )
    .get(Number(req.params.id));

  if (!trip) {
    return res.status(404).json({ error: "Trip not found" });
  }

  return res.json(trip);
});

module.exports = router;
