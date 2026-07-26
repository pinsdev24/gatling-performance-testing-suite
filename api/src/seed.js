const { db, initSchema, withTransaction } = require("./db");

const stations = [
  ["BRU", "Bruxelles-Midi", "Brussels"],
  ["ANR", "Antwerpen-Centraal", "Antwerp"],
  ["GNT", "Gent-Sint-Pieters", "Ghent"],
  ["LGG", "Liège-Guillemins", "Liège"],
  ["BRG", "Brugge", "Bruges"],
  ["NMB", "Namur", "Namur"],
  ["CRL", "Charleroi-Sud", "Charleroi"],
  ["OST", "Oostende", "Ostend"]
];

const users = [
  ["alice.commuter@example.com", "Passw0rd!", "Alice Commuter"],
  ["bob.traveler@example.com", "Passw0rd!", "Bob Traveler"],
  ["carla.business@example.com", "Passw0rd!", "Carla Business"],
  ["david.student@example.com", "Passw0rd!", "David Student"],
  ["emma.family@example.com", "Passw0rd!", "Emma Family"],
  ["frank.peak@example.com", "Passw0rd!", "Frank Peak"],
  ["gina.weekend@example.com", "Passw0rd!", "Gina Weekend"],
  ["hugo.night@example.com", "Passw0rd!", "Hugo Night"],
  ["iris.remote@example.com", "Passw0rd!", "Iris Remote"],
  ["jonas.tester@example.com", "Passw0rd!", "Jonas Tester"]
];

const routes = [
  ["BRU", "ANR", 1490],
  ["BRU", "GNT", 1290],
  ["BRU", "LGG", 1890],
  ["BRU", "BRG", 1690],
  ["ANR", "BRU", 1490],
  ["GNT", "BRU", 1290],
  ["LGG", "BRU", 1890],
  ["BRG", "OST", 990],
  ["BRU", "NMB", 1390],
  ["CRL", "BRU", 1190]
];

function seed() {
  initSchema();

  const insertStation = db.prepare(
    "INSERT INTO stations (code, name, city) VALUES (?, ?, ?)"
  );
  const insertUser = db.prepare(
    "INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)"
  );
  const insertTrip = db.prepare(`
    INSERT INTO trips
      (from_station, to_station, departure_at, arrival_at, price_cents, seats_available)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  withTransaction(() => {
    db.exec("DELETE FROM bookings");
    db.exec("DELETE FROM trips");
    db.exec("DELETE FROM users");
    db.exec("DELETE FROM stations");

    for (const station of stations) {
      insertStation.run(...station);
    }
    for (const user of users) {
      insertUser.run(...user);
    }

    for (let day = 0; day < 14; day += 1) {
      for (const [from, to, price] of routes) {
        for (const hour of [6, 8, 10, 12, 14, 16, 18, 20]) {
          const departure = new Date();
          departure.setUTCDate(departure.getUTCDate() + day);
          departure.setUTCHours(hour, 0, 0, 0);

          const arrival = new Date(departure.getTime() + 55 * 60 * 1000);
          insertTrip.run(
            from,
            to,
            departure.toISOString(),
            arrival.toISOString(),
            price,
            120
          );
        }
      }
    }
  });

  const counts = {
    stations: db.prepare("SELECT COUNT(*) AS c FROM stations").get().c,
    users: db.prepare("SELECT COUNT(*) AS c FROM users").get().c,
    trips: db.prepare("SELECT COUNT(*) AS c FROM trips").get().c
  };

  console.log("Seed complete:", counts);
}

seed();
