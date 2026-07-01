// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]); // ✅ users state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ 
    title: "", description: "", priority: "medium", due_date: "",
    assigned_to: "", assigned_name: "" // ✅ assign fields
  });

  useEffect(() => { fetchTasks(); fetchUsers(); }, []); // ✅ fetchUsers add
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchTasks = async () => {
    try {
      setLoading(true); setApiError("");
      const res = await API.get("/tasks");
      const data = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.tasks) ? res.data.tasks : [];
      setTasks(data);
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to load tasks.");
    } finally { setLoading(false); }
  };

  // ✅ users fetch
  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(Array.isArray(res.data?.users) ? res.data.users : []);
    } catch (err) {
      console.error("Failed to load users", err);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.due_date) e.due_date = "Due date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    try {
      setSubmitting(true);
      await API.post("/tasks", { 
        ...form, 
        title: form.title.trim(), 
        description: form.description.trim() 
      });
      setForm({ title: "", description: "", priority: "medium", due_date: "", assigned_to: "", assigned_name: "" });
      setErrors({});
      setToast({ msg: "Task created!", type: "success" });
      await fetchTasks();
    } catch (err) {
      setToast({ msg: err.response?.data?.message || "Failed to create task.", type: "error" });
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      setTasks(prev => prev.filter(t => t.id !== id));
      await API.delete(`/tasks/${id}`);
      setToast({ msg: "Task deleted", type: "warn" });
    } catch {
      setToast({ msg: "Failed to delete.", type: "error" });
      fetchTasks();
    }
  };

  const pri = {
    high:   { color: "#ef4444", bg: "rgba(239,68,68,0.15)",  label: "High",   icon: "🔴" },
    medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.15)", label: "Medium", icon: "🟡" },
    low:    { color: "#10b981", bg: "rgba(16,185,129,0.15)", label: "Low",    icon: "🟢" },
  };

  const toastStyle = {
    success: { bg: "#0a1f12", border: "#10b981", color: "#10b981", icon: "✅" },
    error:   { bg: "#1f0a0a", border: "#ef4444", color: "#ef4444", icon: "❌" },
    warn:    { bg: "#1c160a", border: "#f59e0b", color: "#f59e0b", icon: "⚠️" },
  };

  const toDate = (iso) => iso ? iso.slice(0, 10) : "";
  const today = new Date().toISOString().slice(0, 10);

  const inp = (hasErr) => ({
    padding: "9px 13px", borderRadius: 9, width: "100%", boxSizing: "border-box",
    border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
    background: "rgba(255,255,255,0.06)", color: "#f1f5f9",
    outline: "none", fontSize: 14, fontFamily: "inherit",
    transition: "border-color .15s",
  });

  const stats = [
    { label: "Total", value: tasks.length, color: "#6366f1", bg: "rgba(99,102,241,0.12)", icon: "📋" },
    { label: "High priority", value: tasks.filter(t => t.priority === "high").length, color: "#ef4444", bg: "rgba(239,68,68,0.12)", icon: "🔴" },
    { label: "Due today", value: tasks.filter(t => toDate(t.due_date) === today).length, color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: "📅" },
    { label: "Overdue", value: tasks.filter(t => toDate(t.due_date) && toDate(t.due_date) < today && !t.completed).length, color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: "✅" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter','Segoe UI',sans-serif", color: "#f1f5f9", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box }
        input::placeholder, textarea::placeholder { color: #475569 }
        select option { background: #1e293b }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.5; cursor: pointer }
        @keyframes pulse { 0%,100%{opacity:.35} 50%{opacity:.7} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:3px}
        .task-card:hover .delete-btn { opacity: 1 !important }
      `}</style>

      <div style={{ position: "fixed", inset: 0, zIndex: 0, background: "linear-gradient(135deg, #060b18 0%, #0d1526 40%, #090f1f 70%, #060b18 100%)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)`, backgroundSize: "48px 48px" }} />
        <div style={{ position: "absolute", top: "-10%", left: "20%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "0%", right: "10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, display: "flex", width: "100%", minHeight: "100vh" }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Navbar />
          <div style={{ padding: "28px 32px", flex: 1 }}>

            <div style={{ marginBottom: 28, animation: "fadeUp .4s ease" }}>
              <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>🚀 Task Dashboard</h1>
              <p style={{ color: "#64748b", fontSize: 13, marginTop: 5 }}>{tasks.length} task{tasks.length !== 1 ? "s" : ""} in workspace</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: 28 }}>
              {stats.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", backdropFilter: "blur(8px)" }}>
                  <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{s.label}</div>
                </motion.div>
              ))}
            </div>

            {apiError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", borderRadius: 10, padding: "11px 16px", marginBottom: 20, fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>
                ⚠️ {apiError}
                <button onClick={fetchTasks} style={{ marginLeft: "auto", background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 600, fontSize: 12, textDecoration: "underline" }}>Retry</button>
              </div>
            )}

            <motion.form onSubmit={handleCreate} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 16, padding: "20px 22px", marginBottom: 28, backdropFilter: "blur(10px)" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", marginBottom: 14, letterSpacing: "0.03em" }}>NEW TASK</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div style={{ gridColumn: "1/-1" }}>
                  <input placeholder="Task title *" value={form.title}
                    onChange={e => { setForm({ ...form, title: e.target.value }); if (errors.title) setErrors({ ...errors, title: "" }); }}
                    onFocus={e => e.target.style.borderColor = "#6366f1"}
                    onBlur={e => e.target.style.borderColor = errors.title ? "#ef4444" : "rgba(255,255,255,0.1)"}
                    style={inp(errors.title)} />
                  {errors.title && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>{errors.title}</div>}
                </div>

                <div style={{ gridColumn: "1/-1" }}>
                  <input placeholder="Description (optional)" value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    onFocus={e => e.target.style.borderColor = "#6366f1"}
                    onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                    style={inp(false)} />
                </div>

                <div>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                    style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="low">🟢 Low priority</option>
                    <option value="medium">🟡 Medium priority</option>
                    <option value="high">🔴 High priority</option>
                  </select>
                </div>

                <div>
                  <input type="date" value={form.due_date}
                    onChange={e => { setForm({ ...form, due_date: e.target.value }); if (errors.due_date) setErrors({ ...errors, due_date: "" }); }}
                    style={{ ...inp(errors.due_date), colorScheme: "dark" }} />
                  {errors.due_date && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>{errors.due_date}</div>}
                </div>

                {/* ✅ Assign To Dropdown */}
                <div style={{ gridColumn: "1/-1" }}>
                  <select
                    value={form.assigned_to}
                    onChange={e => {
                      const selected = users.find(u => u.id === parseInt(e.target.value));
                      setForm({ ...form, assigned_to: e.target.value, assigned_name: selected ? selected.name : "" });
                    }}
                    style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="">👤 Assign to (optional)</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>👤 {u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting} style={{
                padding: "10px 22px", background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                border: "none", borderRadius: 9, color: "#fff", fontWeight: 600, fontSize: 13,
                cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1,
                fontFamily: "inherit", letterSpacing: "0.01em",
              }}>
                {submitting ? "Creating…" : "➕ Add task"}
              </button>
            </motion.form>

            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: 20, border: "1px solid rgba(255,255,255,0.07)" }}>
                    {[65, 85, 45].map((w, j) => (
                      <div key={j} style={{ height: j === 0 ? 16 : 12, width: `${w}%`, background: "rgba(255,255,255,0.07)", borderRadius: 6, marginBottom: 10, animation: `pulse 1.6s ${j * 0.15}s infinite` }} />
                    ))}
                  </div>
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div style={{ textAlign: "center", padding: "70px 0", color: "#475569" }}>
                <div style={{ fontSize: 48, marginBottom: 14 }}>📋</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>No tasks yet</div>
                <div style={{ fontSize: 13, color: "#475569" }}>Fill in the form above to add your first task.</div>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
                  {tasks.map((task, i) => {
                    const p = pri[task.priority] || pri.medium;
                    const taskDate = toDate(task.due_date);
                    const overdue = taskDate && taskDate < today && !task.completed;
                    return (
                      <motion.div className="task-card" key={task.id} layout
                        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ delay: i * 0.04, duration: 0.2 }}
                        whileHover={{ y: -3 }}
                        style={{ padding: "18px 20px", borderRadius: 14, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)", display: "flex", flexDirection: "column", gap: 10, position: "relative", overflow: "hidden" }}>

                        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: p.color, borderRadius: "14px 14px 0 0", opacity: 0.7 }} />

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginTop: 4 }}>
                          <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, lineHeight: 1.4, color: "#f1f5f9" }}>{task.title}</h3>
                          <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, flexShrink: 0, background: p.bg, color: p.color, border: `1px solid ${p.color}22` }}>
                            {p.label}
                          </span>
                        </div>

                        {task.description && (
                          <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.5 }}>{task.description}</p>
                        )}

                        {taskDate && (
                          <div style={{ fontSize: 12, color: overdue ? "#ef4444" : "#475569", display: "flex", alignItems: "center", gap: 5 }}>
                            <span>{overdue ? "⚠️" : "📅"}</span>
                            <span>{taskDate}{overdue ? " — Overdue" : ""}</span>
                          </div>
                        )}

                        {/* ✅ Assigned user दाखव */}
                        {task.assigned_name && (
                          <div style={{ fontSize: 12, color: "#6366f1", display: "flex", alignItems: "center", gap: 5 }}>
                            <span>👤</span>
                            <span>{task.assigned_name}</span>
                          </div>
                        )}

                        <button className="delete-btn" onClick={() => handleDelete(task.id)}
                          style={{ alignSelf: "flex-end", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", padding: "5px 14px", color: "#ef4444", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit", opacity: 0, transition: "opacity .15s, background .15s" }}
                          onMouseEnter={e => e.target.style.background = "rgba(239,68,68,0.18)"}
                          onMouseLeave={e => e.target.style.background = "rgba(239,68,68,0.08)"}>
                          Delete
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toast && (() => { const s = toastStyle[toast.type]; return (
          <motion.div key="toast" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            style={{ position: "fixed", bottom: 24, right: 24, zIndex: 999, padding: "12px 18px", borderRadius: 11, fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8, background: s.bg, border: `1px solid ${s.border}`, color: s.color, boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}>
            {s.icon} {toast.msg}
          </motion.div>
        ); })()}
      </AnimatePresence>
    </div>
  );
}