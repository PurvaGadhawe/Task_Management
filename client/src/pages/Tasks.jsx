// src/pages/Tasks.jsx
import { useEffect, useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const PRIORITY_CONFIG = {
  low:    { label: "Low",    color: "#10b981", bg: "rgba(16,185,129,0.12)"  },
  medium: { label: "Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.12)"  },
  high:   { label: "High",   color: "#ef4444", bg: "rgba(239,68,68,0.12)"   },
};

const STATUS_CONFIG = {
  todo:          { label: "Todo",        color: "#94a3b8", bg: "rgba(148,163,184,0.12)" },
  "in-progress": { label: "In Progress", color: "#38bdf8", bg: "rgba(56,189,248,0.12)"  },
  done:          { label: "Done",        color: "#10b981", bg: "rgba(16,185,129,0.12)"  },
};

const EMPTY_FORM = { title: "", description: "", priority: "medium", status: "todo", due_date: "", project_id: "" };

export default function Tasks() {
  const [tasks, setTasks]           = useState([]);
  const [projects, setProjects]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [errors, setErrors]         = useState({});
  const [apiError, setApiError]     = useState("");
  const [toast, setToast]           = useState(null);
  const [search, setSearch]         = useState("");
  const [filterStatus, setFilterStatus]     = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [deleteId, setDeleteId]     = useState(null);

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  // ✅ FIX 1: ISO date → yyyy-MM-dd convert
  const fetchAll = async () => {
    try {
      setLoading(true); setApiError("");
      const [tRes, pRes] = await Promise.all([API.get("/tasks"), API.get("/projects")]);
      const tData = Array.isArray(tRes.data) ? tRes.data : Array.isArray(tRes.data?.tasks) ? tRes.data.tasks : [];
      const pData = Array.isArray(pRes.data) ? pRes.data : Array.isArray(pRes.data?.projects) ? pRes.data.projects : [];
      setTasks(tData.filter(t => t && t.id).map(t => ({ ...t, due_date: t.due_date ? t.due_date.slice(0, 10) : "" })));
      setProjects(pData.filter(p => p && p.id));
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to load tasks.");
    } finally { setLoading(false); }
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title    = "Title is required";
    if (!form.due_date)     e.due_date = "Due date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openCreate = () => { setForm(EMPTY_FORM); setErrors({}); setEditTarget(null); setShowModal(true); };

  // ✅ FIX 2: openEdit madhe pn date slice
  const openEdit = (t) => {
    setForm({
      title:       t.title || "",
      description: t.description || "",
      priority:    t.priority || "medium",
      status:      t.status || "todo",
      due_date:    t.due_date ? t.due_date.slice(0, 10) : "",
      project_id:  t.project_id || "",
    });
    setErrors({}); setEditTarget(t); setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditTarget(null); setErrors({}); };

  // ✅ FIX 3: payload madhe clean date pathavto — 500 error fix
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    try {
      setSubmitting(true);
      const payload = { ...form, due_date: form.due_date ? form.due_date.slice(0, 10) : "" };
      if (editTarget) {
        await API.put(`/tasks/${editTarget.id}`, payload);
        showToast("Task updated!");
      } else {
        await API.post("/tasks", payload);
        showToast("Task created!");
      }
      closeModal();
      await fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setTasks(prev => prev.filter(t => t.id !== deleteId));
      await API.delete(`/tasks/${deleteId}`);
      showToast("Task deleted", "warn");
    } catch {
      showToast("Failed to delete.", "error");
      fetchAll();
    } finally { setDeleteId(null); }
  };

  // ✅ FIX 4: toggleStatus madhe pn date clean pathavto
  const toggleStatus = async (task) => {
    const next = task.status === "done" ? "todo" : task.status === "todo" ? "in-progress" : "done";
    try {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: next } : t));
      await API.put(`/tasks/${task.id}`, {
        ...task,
        status: next,
        due_date: task.due_date ? task.due_date.slice(0, 10) : "",
      });
    } catch {
      showToast("Failed to update status.", "error");
      fetchAll();
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  const filtered = tasks.filter(t => {
    const title = (t.title || "").toLowerCase();
    const desc  = (t.description || "").toLowerCase();
    const matchSearch   = title.includes(search.toLowerCase()) || desc.includes(search.toLowerCase());
    const matchStatus   = filterStatus === "all"   || t.status === filterStatus;
    const matchPriority = filterPriority === "all" || t.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  const stats = [
    { label: "Total",       value: tasks.length, color: "#6366f1", icon: "📋" },
    { label: "In Progress", value: tasks.filter(t => t.status === "in-progress").length, color: "#38bdf8", icon: "🔄" },
    { label: "Done",        value: tasks.filter(t => t.status === "done").length, color: "#10b981", icon: "✅" },
    { label: "Overdue",     value: tasks.filter(t => t.due_date && t.due_date < today && t.status !== "done").length, color: "#ef4444", icon: "⚠️" },
  ];

  const inp = (hasErr) => ({
    width: "100%", padding: "10px 13px", borderRadius: 9, boxSizing: "border-box",
    border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
    background: "rgba(255,255,255,0.05)", color: "#f1f5f9",
    outline: "none", fontSize: 14, fontFamily: "inherit", transition: "border-color .15s",
  });

  const toastStyle = {
    success: { bg: "#0a1f12", border: "#10b981", color: "#10b981", icon: "✅" },
    error:   { bg: "#1f0a0a", border: "#ef4444", color: "#ef4444", icon: "❌" },
    warn:    { bg: "#1c160a", border: "#f59e0b", color: "#f59e0b", icon: "⚠️" },
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter','Segoe UI',sans-serif", color: "#f1f5f9", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box }
        input::placeholder, textarea::placeholder { color: #475569 }
        select option { background: #1e293b }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.5; cursor: pointer }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:.35} 50%{opacity:.7} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        .task-row { transition: background .15s, border-color .15s; }
        .task-row:hover { background: rgba(255,255,255,0.06) !important; border-color: rgba(99,102,241,0.3) !important; }
        .task-row:hover .row-actions { opacity: 1 !important; }
        .filter-chip { transition: background .15s, color .15s; cursor: pointer; }
        .filter-chip:hover { background: rgba(99,102,241,0.2) !important; }
        .status-btn { transition: all .15s; cursor: pointer; }
        .status-btn:hover { transform: scale(1.1); }
      `}</style>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, background: "linear-gradient(135deg,#060b18 0%,#0d1526 50%,#060b18 100%)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.04) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        <div style={{ position: "absolute", top: "-10%", left: "20%",   width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.08) 0%,transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "0",  right: "10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(56,189,248,0.05) 0%,transparent 70%)" }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, display: "flex", width: "100%" }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Navbar />
          <div style={{ padding: "28px 32px", flex: 1 }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12, animation: "fadeUp .35s ease" }}>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>✅ Tasks</h1>
                <p style={{ color: "#64748b", fontSize: 13, marginTop: 5 }}>{tasks.length} task{tasks.length !== 1 ? "s" : ""} in workspace</p>
              </div>
              <button onClick={openCreate}
                style={{ padding: "10px 20px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", transition: "all .2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                + New task
              </button>
            </div>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12, marginBottom: 24 }}>
              {stats.map((s, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", backdropFilter: "blur(8px)", animation: `fadeUp .35s ${i * 0.07}s ease both` }}>
                  <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Search + filters */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#475569" }}>🔍</span>
                <input placeholder="Search tasks…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ ...inp(false), paddingLeft: 38 }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["all","todo","in-progress","done"].map(s => (
                  <div key={s} className="filter-chip" onClick={() => setFilterStatus(s)}
                    style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: filterStatus === s ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.05)", color: filterStatus === s ? "#818cf8" : "#64748b", border: `1px solid ${filterStatus === s ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}` }}>
                    {s === "all" ? "All" : STATUS_CONFIG[s]?.label || s}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["all","high","medium","low"].map(p => (
                  <div key={p} className="filter-chip" onClick={() => setFilterPriority(p)}
                    style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: filterPriority === p ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.05)", color: filterPriority === p ? "#818cf8" : "#64748b", border: `1px solid ${filterPriority === p ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}` }}>
                    {p === "all" ? "All Priority" : PRIORITY_CONFIG[p]?.label}
                  </div>
                ))}
              </div>
            </div>

            {/* API error */}
            {apiError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", borderRadius: 10, padding: "11px 16px", marginBottom: 20, fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>
                ⚠️ {apiError}
                <button onClick={fetchAll} style={{ marginLeft: "auto", background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>Retry</button>
              </div>
            )}

            {/* Task list */}
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "16px 20px", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.07)", flexShrink: 0, animation: `pulse 1.6s ${i*0.1}s infinite` }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 14, width: "50%", background: "rgba(255,255,255,0.07)", borderRadius: 6, marginBottom: 8, animation: `pulse 1.6s ${i*0.1}s infinite` }} />
                      <div style={{ height: 11, width: "30%", background: "rgba(255,255,255,0.05)", borderRadius: 6, animation: `pulse 1.6s ${i*0.15}s infinite` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "70px 0", color: "#475569" }}>
                <div style={{ fontSize: 52, marginBottom: 14 }}>📭</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>
                  {search || filterStatus !== "all" || filterPriority !== "all" ? "No tasks match your filter" : "No tasks yet"}
                </div>
                <div style={{ fontSize: 13, marginBottom: 20 }}>
                  {search || filterStatus !== "all" || filterPriority !== "all" ? "Try a different search or filter." : "Create your first task to get started."}
                </div>
                {!search && filterStatus === "all" && filterPriority === "all" && (
                  <button onClick={openCreate} style={{ padding: "10px 22px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                    + Create task
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {filtered.map((task, i) => {
                  const pc      = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
                  const sc      = STATUS_CONFIG[task.status]     || STATUS_CONFIG.todo;
                  const overdue = task.due_date && task.due_date < today && task.status !== "done";
                  const proj    = projects.find(p => p.id === task.project_id || p.id === Number(task.project_id));
                  return (
                    <div key={task.id} className="task-row"
                      style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${overdue ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.08)"}`, borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, animation: `fadeUp .3s ${i * 0.04}s ease both`, position: "relative" }}>

                      {/* Status toggle */}
                      <div className="status-btn" onClick={() => toggleStatus(task)}
                        title={`Click to change: ${sc.label}`}
                        style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${sc.color}`, background: task.status === "done" ? sc.color : "transparent", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {task.status === "done" && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
                      </div>

                      {/* Title + meta */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 500, color: task.status === "done" ? "#475569" : "#f1f5f9", textDecoration: task.status === "done" ? "line-through" : "none", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {task.title}
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: pc.bg, color: pc.color }}>
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: pc.color, display: "inline-block", marginRight: 4 }} />
                            {pc.label}
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: sc.bg, color: sc.color }}>{sc.label}</span>
                          {proj && <span style={{ fontSize: 11, color: "#475569", background: "rgba(255,255,255,0.05)", padding: "2px 8px", borderRadius: 20 }}>📁 {proj.name}</span>}
                          {task.due_date && (
                            <span style={{ fontSize: 11, color: overdue ? "#ef4444" : "#475569" }}>
                              {overdue ? "⚠️" : "📅"} {task.due_date}{overdue ? " — Overdue" : ""}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="row-actions" style={{ display: "flex", gap: 6, opacity: 0, transition: "opacity .15s", flexShrink: 0 }}>
                        <button onClick={() => openEdit(task)}
                          style={{ width: 30, height: 30, borderRadius: 7, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#94a3b8", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}
                          title="Edit">✏️</button>
                        <button onClick={() => setDeleteId(task.id)}
                          style={{ width: 30, height: 30, borderRadius: 7, border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.08)", color: "#ef4444", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}
                          title="Delete">🗑️</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}
          onClick={e => e.target === e.currentTarget && closeModal()}>
          <div style={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, width: "100%", maxWidth: 480, padding: "28px", animation: "modalIn .25s ease", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{editTarget ? "Edit task" : "New task"}</h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 22, lineHeight: 1, padding: 4 }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>TASK TITLE *</label>
                <input placeholder="What needs to be done?" value={form.title}
                  onChange={e => { setForm({ ...form, title: e.target.value }); if (errors.title) setErrors({ ...errors, title: "" }); }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = errors.title ? "#ef4444" : "rgba(255,255,255,0.1)"}
                  style={inp(errors.title)} />
                {errors.title && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.title}</div>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>DESCRIPTION</label>
                <textarea placeholder="Optional details…" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                  rows={3} style={{ ...inp(false), resize: "vertical", lineHeight: 1.5 }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>PRIORITY</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🔴 High</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>STATUS</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>DUE DATE *</label>
                  <input type="date" value={form.due_date}
                    onChange={e => { setForm({ ...form, due_date: e.target.value }); if (errors.due_date) setErrors({ ...errors, due_date: "" }); }}
                    style={{ ...inp(errors.due_date), colorScheme: "dark" }} />
                  {errors.due_date && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.due_date}</div>}
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>PROJECT</label>
                  <select value={form.project_id} onChange={e => setForm({ ...form, project_id: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="">— None —</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" onClick={closeModal}
                  style={{ padding: "10px 20px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, color: "#64748b", cursor: "pointer", fontSize: 14, fontFamily: "inherit" }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  style={{ padding: "10px 22px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 9, color: "#fff", fontWeight: 600, fontSize: 14, cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.75 : 1, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8 }}>
                  {submitting
                    ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} /> Saving…</>
                    : editTarget ? "Save changes" : "Create task"
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#0d1526", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 16, padding: "28px", maxWidth: 360, width: "100%", animation: "modalIn .2s ease", textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>Delete task?</h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 24px", lineHeight: 1.6 }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button onClick={() => setDeleteId(null)}
                style={{ padding: "10px 22px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, color: "#64748b", cursor: "pointer", fontSize: 14, fontFamily: "inherit" }}>
                Cancel
              </button>
              <button onClick={handleDelete}
                style={{ padding: "10px 22px", background: "linear-gradient(135deg,#ef4444,#b91c1c)", border: "none", borderRadius: 9, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (() => { const s = toastStyle[toast.type]; return (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 200, padding: "12px 18px", borderRadius: 11, fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8, background: s.bg, border: `1px solid ${s.border}`, color: s.color, boxShadow: "0 8px 32px rgba(0,0,0,0.5)", animation: "toastIn .25s ease" }}>
          {s.icon} {toast.msg}
        </div>
      ); })()}
    </div>
  );
}