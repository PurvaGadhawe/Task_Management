const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const db = require("../config/db");

// CREATE PROJECT ✅
router.post("/", authMiddleware, (req, res) => {
  const { name, description, status, priority, due_date, color } = req.body;
  const userId = req.user.id;

  if (!name) {
    return res.status(400).json({ success: false, message: "Project name is required" });
  }

  const sql = "INSERT INTO projects (user_id, name, description, status, priority, due_date, color) VALUES (?, ?, ?, ?, ?, ?, ?)";

  db.query(sql, [userId, name, description, status || "planning", priority || "medium", due_date, color], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.status(201).json({ success: true, message: "Project created!", projectId: result.insertId });
  });
});

// GET ALL PROJECTS ✅
router.get("/", authMiddleware, (req, res) => {
  const userId = req.user.id;
  db.query("SELECT * FROM projects WHERE user_id = ?", [userId], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, projects: results });
  });
});

// UPDATE PROJECT ✅ (हे नव्हतंच — add केलं)
router.put("/:id", authMiddleware, (req, res) => {
  const { name, description, status, priority, due_date, color } = req.body;
  const userId = req.user.id;

  const sql = "INSERT INTO projects (user_id, name, title, description, status, priority, due_date, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

db.query(sql, [userId, name, name, description, status || "planning", priority || "medium", due_date, color], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, message: "Project updated!" });
  });
});

// DELETE PROJECT ✅
router.delete("/:id", authMiddleware, (req, res) => {
  const userId = req.user.id;
  db.query("DELETE FROM projects WHERE id=? AND user_id=?", [req.params.id, userId], (err) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, message: "Project deleted!" });
  });
});

module.exports = router;