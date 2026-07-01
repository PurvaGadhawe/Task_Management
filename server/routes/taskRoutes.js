const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const db = require("../config/db");

/* CREATE TASK */
router.post("/", authMiddleware, (req, res) => {
  const { project_id, title, description, priority, due_date, assigned_to, assigned_name } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  const insertTask = (pid) => {
    const sql = "INSERT INTO tasks (project_id, title, description, priority, due_date, assigned_to, assigned_name) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [pid, title, description, priority || "medium", due_date, assigned_to || null, assigned_name || null], (err, result) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });
      res.status(201).json({ success: true, message: "Task created successfully 🚀", taskId: result.insertId });
    });
  };

  if (project_id) {
    insertTask(project_id);
  } else {
    db.query("SELECT id FROM projects LIMIT 1", (err, rows) => {
      if (err) return res.status(500).json({ success: false, message: "DB Error", err });
      if (rows.length === 0) return res.status(400).json({ success: false, message: "No project found. Please create a project first." });
      insertTask(rows[0].id);
    });
  }
});

/* GET ALL TASKS */
router.get("/", authMiddleware, (req, res) => {
  db.query("SELECT * FROM tasks", (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, tasks: results });
  });
});

/* GET TASKS BY PROJECT */
router.get("/:projectId", authMiddleware, (req, res) => {
  db.query("SELECT * FROM tasks WHERE project_id = ?", [req.params.projectId], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, tasks: results });
  });
});

/* UPDATE TASK */
router.put("/:id", authMiddleware, (req, res) => {
  const { title, description, priority, status, due_date, assigned_to, assigned_name } = req.body;
  const sql = "UPDATE tasks SET title=?, description=?, priority=?, status=?, due_date=?, assigned_to=?, assigned_name=? WHERE id=?";
  db.query(sql, [title, description, priority, status, due_date, assigned_to || null, assigned_name || null, req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, message: "Task updated successfully 🚀" });
  });
});

/* DELETE TASK */
router.delete("/:id", authMiddleware, (req, res) => {
  db.query("DELETE FROM tasks WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, message: "DB Error", err });
    res.json({ success: true, message: "Task deleted successfully 🚀" });
  });
});

module.exports = router;