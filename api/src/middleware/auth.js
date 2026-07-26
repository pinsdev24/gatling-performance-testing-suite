const { db } = require("../db");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  // Demo token format: tok_<userId>_<email>
  const match = /^tok_(\d+)_/.exec(token);
  if (!match) {
    return res.status(401).json({ error: "Invalid token" });
  }

  const user = db
    .prepare("SELECT id, email, full_name FROM users WHERE id = ?")
    .get(Number(match[1]));

  if (!user) {
    return res.status(401).json({ error: "Unknown user" });
  }

  req.user = user;
  return next();
}

module.exports = { requireAuth };
