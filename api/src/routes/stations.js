const express = require("express");
const { db } = require("../db");

const router = express.Router();

router.get("/", (_req, res) => {
  const stations = db
    .prepare("SELECT code, name, city FROM stations ORDER BY city, name")
    .all();
  res.json({ stations });
});

module.exports = router;
