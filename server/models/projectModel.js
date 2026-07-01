const db = require("../config/db");

const Project = {
  create: (name, callback) => {
    const sql = "INSERT INTO projects (name) VALUES (?)";
    db.query(sql, [name], callback);
  },

  getAll: (callback) => {
    const sql = "SELECT * FROM projects";
    db.query(sql, callback);
  },

  update: (id, name, callback) => {
    const sql = "UPDATE projects SET name=? WHERE id=?";
    db.query(sql, [name, id], callback);
  },

  delete: (id, callback) => {
    const sql = "DELETE FROM projects WHERE id=?";
    db.query(sql, [id], callback);
  },
};

module.exports = Project;