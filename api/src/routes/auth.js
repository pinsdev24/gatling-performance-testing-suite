const express = require("express");
const { db } = require("../db");

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  const user = db
    .prepare(
      "SELECT id, email, full_name, password FROM users WHERE email = ?"
    )
    .get(email);

  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.json({
    token: `tok_${user.id}_${user.email}`,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name
    }
  });
});

module.exports = router;
