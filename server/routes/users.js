const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const db = require("../config/db");

router.get("/", authMiddleware, (req, res) => {
  db.query("SELECT id, name, email FROM users", (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, users: results });
  });
});

module.exports = router;