const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { db, withTransaction } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/", requireAuth, (req, res) => {
  const { tripId, passengers } = req.body || {};
  const pax = Number(passengers || 1);

  if (!tripId || Number.isNaN(pax) || pax < 1 || pax > 8) {
    return res.status(400).json({
      error: "tripId and passengers (1-8) are required"
    });
  }

  const result = withTransaction(() => {
    const trip = db
      .prepare("SELECT id, seats_available, price_cents FROM trips WHERE id = ?")
      .get(Number(tripId));

    if (!trip) {
      return { status: 404, body: { error: "Trip not found" } };
    }

    if (trip.seats_available < pax) {
      return { status: 409, body: { error: "Not enough seats available" } };
    }

    const bookingId = uuidv4();
    const createdAt = new Date().toISOString();

    db.prepare(
      `
      INSERT INTO bookings (id, user_id, trip_id, passengers, status, created_at)
      VALUES (?, ?, ?, ?, 'RESERVED', ?)
    `
    ).run(bookingId, req.user.id, trip.id, pax, createdAt);

    db.prepare(
      "UPDATE trips SET seats_available = seats_available - ? WHERE id = ?"
    ).run(pax, trip.id);

    return {
      status: 201,
      body: {
        id: bookingId,
        tripId: trip.id,
        passengers: pax,
        status: "RESERVED",
        totalCents: trip.price_cents * pax,
        createdAt
      }
    };
  });

  return res.status(result.status).json(result.body);
});

router.get("/:id", requireAuth, (req, res) => {
  const booking = db
    .prepare(
      `
      SELECT
        b.id,
        b.trip_id AS tripId,
        b.passengers,
        b.status,
        b.created_at AS createdAt,
        t.from_station AS fromStation,
        t.to_station AS toStation,
        t.departure_at AS departureAt,
        t.price_cents AS priceCents
      FROM bookings b
      JOIN trips t ON t.id = b.trip_id
      WHERE b.id = ? AND b.user_id = ?
    `
    )
    .get(req.params.id, req.user.id);

  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  return res.json(booking);
});

router.post("/:id/pay", requireAuth, (req, res) => {
  const booking = db
    .prepare(
      "SELECT id, status FROM bookings WHERE id = ? AND user_id = ?"
    )
    .get(req.params.id, req.user.id);

  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }

  if (booking.status === "PAID") {
    return res.json({ id: booking.id, status: "PAID", message: "Already paid" });
  }

  if (booking.status !== "RESERVED") {
    return res.status(409).json({ error: `Cannot pay booking in status ${booking.status}` });
  }

  // Simulate payment processing latency
  const delayMs = Number(process.env.PAYMENT_LATENCY_MS || 20);
  const end = Date.now() + delayMs;
  while (Date.now() < end) {
    // intentional demo latency
  }

  db.prepare("UPDATE bookings SET status = 'PAID' WHERE id = ?").run(booking.id);

  return res.json({
    id: booking.id,
    status: "PAID",
    paidAt: new Date().toISOString()
  });
});

module.exports = router;
