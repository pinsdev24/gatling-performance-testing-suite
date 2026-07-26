const express = require("express");
const cors = require("cors");
const { initSchema, dbPath } = require("./db");
const authRoutes = require("./routes/auth");
const stationsRoutes = require("./routes/stations");
const tripsRoutes = require("./routes/trips");
const bookingsRoutes = require("./routes/bookings");

initSchema();

const app = express();
const port = Number(process.env.PORT || 8080);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "UP",
    service: "railbook-api",
    dbPath,
    timestamp: new Date().toISOString()
  });
});

app.get("/metrics/summary", (_req, res) => {
  const summary = {
    users: require("./db").db.prepare("SELECT COUNT(*) AS c FROM users").get().c,
    stations: require("./db").db.prepare("SELECT COUNT(*) AS c FROM stations").get().c,
    trips: require("./db").db.prepare("SELECT COUNT(*) AS c FROM trips").get().c,
    bookings: require("./db").db.prepare("SELECT COUNT(*) AS c FROM bookings").get().c,
    paidBookings: require("./db")
      .db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE status = 'PAID'")
      .get().c
  };
  res.json(summary);
});

app.use("/api/auth", authRoutes);
app.use("/api/stations", stationsRoutes);
app.use("/api/trips", tripsRoutes);
app.use("/api/bookings", bookingsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(port, () => {
  console.log(`RailBook API listening on http://localhost:${port}`);
  console.log(`SQLite database: ${dbPath}`);
});
