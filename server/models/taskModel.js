const db = require("../config/db");

const Task = {
  create: (title, callback) => {
    const sql = "INSERT INTO tasks (title, status) VALUES (?, ?)";
    db.query(sql, [title, "Pending"], callback);
  },

  getAll: (callback) => {
    const sql = "SELECT * FROM tasks";
    db.query(sql, callback);
  },

  update: (id, title, status, callback) => {
    const sql = "UPDATE tasks SET title=?, status=? WHERE id=?";
    db.query(sql, [title, status, id], callback);
  },

  delete: (id, callback) => {
    const sql = "DELETE FROM tasks WHERE id=?";
    db.query(sql, [id], callback);
  },
};

module.exports = Task;