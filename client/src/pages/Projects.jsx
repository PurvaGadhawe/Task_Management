// src/pages/Projects.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const COLORS = ["#6366f1","#38bdf8","#10b981","#f59e0b","#ef4444","#a855f7","#ec4899","#14b8a6"];

const STATUS_CONFIG = {
  planning:    { label: "Planning",    color: "#a855f7", bg: "rgba(168,85,247,0.12)"  },
  active:      { label: "Active",      color: "#10b981", bg: "rgba(16,185,129,0.12)"  },
  "in-progress":{ label: "In Progress",color: "#38bdf8", bg: "rgba(56,189,248,0.12)"  },
  completed:   { label: "Completed",   color: "#6366f1", bg: "rgba(99,102,241,0.12)"  },
  "on-hold":   { label: "On Hold",     color: "#f59e0b", bg: "rgba(245,158,11,0.12)"  },
};

const PRIORITY_CONFIG = {
  low:    { label: "Low",    color: "#10b981" },
  medium: { label: "Medium", color: "#f59e0b" },
  high:   { label: "High",   color: "#ef4444" },
};

const EMPTY_FORM = { name: "", description: "", status: "planning", priority: "medium", due_date: "", color: COLORS[0] };

export default function Projects() {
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
  const [filterStatus, setFilterStatus] = useState("all");
  const [deleteId, setDeleteId]     = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchProjects(); }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  // ✅ FIX 1: ISO date → yyyy-MM-dd convert
  const fetchProjects = async () => {
    try {
      setLoading(true); setApiError("");
      const res = await API.get("/projects");
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.projects)
        ? res.data.projects
        : [];
      const cleaned = data
        .filter(p => p && p.id)
        .map(p => ({
          ...p,
          due_date: p.due_date ? p.due_date.slice(0, 10) : "",
        }));
      setProjects(cleaned);
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to load projects.");
    } finally { setLoading(false); }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name     = "Project name is required";
    if (!form.due_date)    e.due_date = "Due date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openCreate = () => { setForm(EMPTY_FORM); setErrors({}); setEditTarget(null); setShowModal(true); };

  // ✅ FIX 2: openEdit madhe pn date slice karo
  const openEdit = (p) => {
    setForm({
      name:        p.name || "",
      description: p.description || "",
      status:      p.status || "planning",
      priority:    p.priority || "medium",
      due_date:    p.due_date ? p.due_date.slice(0, 10) : "",
      color:       p.color || COLORS[0],
    });
    setErrors({}); setEditTarget(p); setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditTarget(null); setErrors({}); };

  // ✅ FIX 3: payload madhe date clean karoon pathavto — 500 error fix
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    try {
      setSubmitting(true);
      const payload = {
        ...form,
        due_date: form.due_date ? form.due_date.slice(0, 10) : "",
      };
      if (editTarget) {
        await API.put(`/projects/${editTarget.id}`, payload);
        showToast("Project updated!");
      } else {
        await API.post("/projects", payload);
        showToast("Project created!");
      }
      closeModal();
      await fetchProjects();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setProjects(prev => prev.filter(p => p.id !== deleteId));
      await API.delete(`/projects/${deleteId}`);
      showToast("Project deleted", "warn");
    } catch {
      showToast("Failed to delete.", "error");
      fetchProjects();
    } finally { setDeleteId(null); }
  };

  const today = new Date().toISOString().slice(0, 10);

  const filtered = projects.filter(p => {
    const name = (p.name || "").toLowerCase();
    const desc = (p.description || "").toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ✅ FIX 4: Overdue — completed/on-hold dono exclude karo
  const stats = [
    { label: "Total",     value: projects.length, color: "#6366f1", icon: "📁" },
    { label: "Active",    value: projects.filter(p => p.status === "active" || p.status === "in-progress").length, color: "#10b981", icon: "🚀" },
    { label: "Completed", value: projects.filter(p => p.status === "completed").length, color: "#38bdf8", icon: "✅" },
    { label: "Overdue",   value: projects.filter(p => {
      if (!p.due_date) return false;
      if (p.status === "completed" || p.status === "on-hold") return false;
      return p.due_date < today;
    }).length, color: "#ef4444", icon: "⚠️" },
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
        .proj-card { transition: transform .2s, border-color .2s, box-shadow .2s; }
        .proj-card:hover { transform: translateY(-4px) !important; border-color: rgba(99,102,241,0.4) !important; box-shadow: 0 8px 32px rgba(0,0,0,0.3) !important; }
        .filter-chip { transition: background .15s, color .15s; cursor: pointer; }
        .filter-chip:hover { background: rgba(99,102,241,0.2) !important; }
        .action-btn { transition: background .15s, opacity .15s; }
        .action-btn:hover { opacity: 1 !important; }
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
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, animation: "fadeUp .35s ease", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>📁 Projects</h1>
                <p style={{ color: "#64748b", fontSize: 13, marginTop: 5 }}>{projects.length} project{projects.length !== 1 ? "s" : ""} in workspace</p>
              </div>
              <button onClick={openCreate}
                style={{ padding: "10px 20px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", transition: "all .2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                + New project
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

            {/* Search + filter */}
            <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#475569" }}>🔍</span>
                <input placeholder="Search projects…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ ...inp(false), paddingLeft: 38 }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["all","planning","active","in-progress","completed","on-hold"].map(s => (
                  <div key={s} className="filter-chip" onClick={() => setFilterStatus(s)}
                    style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: filterStatus === s ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.05)", color: filterStatus === s ? "#818cf8" : "#64748b", border: `1px solid ${filterStatus === s ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}` }}>
                    {s === "all" ? "All" : STATUS_CONFIG[s]?.label || s}
                  </div>
                ))}
              </div>
            </div>

            {/* API error */}
            {apiError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", borderRadius: 10, padding: "11px 16px", marginBottom: 20, fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>
                ⚠️ {apiError}
                <button onClick={fetchProjects} style={{ marginLeft: "auto", background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>Retry</button>
              </div>
            )}

            {/* Projects grid */}
            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 16, padding: 22, border: "1px solid rgba(255,255,255,0.07)", height: 200 }}>
                    {[70,90,50,60].map((w,j) => (
                      <div key={j} style={{ height: j===0?18:12, width:`${w}%`, background:"rgba(255,255,255,0.07)", borderRadius:6, marginBottom:12, animation:`pulse 1.6s ${j*0.15}s infinite` }} />
                    ))}
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "70px 0", color: "#475569" }}>
                <div style={{ fontSize: 52, marginBottom: 14 }}>📭</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>
                  {search || filterStatus !== "all" ? "No projects match your filter" : "No projects yet"}
                </div>
                <div style={{ fontSize: 13, marginBottom: 20 }}>
                  {search || filterStatus !== "all" ? "Try a different search or filter." : "Create your first project to get started."}
                </div>
                {!search && filterStatus === "all" && (
                  <button onClick={openCreate} style={{ padding: "10px 22px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                    + Create project
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
                {filtered.map((p, i) => {
                  const sc  = STATUS_CONFIG[p.status]     || STATUS_CONFIG.planning;
                  const pc  = PRIORITY_CONFIG[p.priority] || PRIORITY_CONFIG.medium;
                  const col = p.color || COLORS[i % COLORS.length];
                  // ✅ FIX 5: card madhe pn overdue correct check
                  const overdue = p.due_date && p.due_date < today && p.status !== "completed" && p.status !== "on-hold";
                  const progress = p.progress ?? 0;
                  return (
                    <div key={p.id} className="proj-card"
                      style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${overdue ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.08)"}`, borderRadius: 16, padding: "20px 22px", backdropFilter: "blur(10px)", display: "flex", flexDirection: "column", gap: 12, position: "relative", overflow: "hidden", animation: `fadeUp .35s ${i * 0.05}s ease both` }}>

                      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: overdue ? "#ef4444" : col, borderRadius: "16px 16px 0 0" }} />

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginTop: 4 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{ fontSize: 15, fontWeight: 600, margin: "0 0 4px", color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</h3>
                          {p.description && <p style={{ fontSize: 12, color: "#64748b", margin: 0, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.description}</p>}
                        </div>
                        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                          <button className="action-btn" onClick={() => openEdit(p)}
                            style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#94a3b8", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.7 }}
                            title="Edit">✏️</button>
                          <button className="action-btn" onClick={() => setDeleteId(p.id)}
                            style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.08)", color: "#ef4444", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.7 }}
                            title="Delete">🗑️</button>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: sc.bg, color: sc.color }}>{sc.label}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: `${pc.color}18`, color: pc.color }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: pc.color, display: "inline-block", marginRight: 4 }} />
                          {pc.label}
                        </span>
                        {/* ✅ FIX 6: Overdue badge card var dakhavto */}
                        {overdue && (
                          <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
                            ⚠️ Overdue
                          </span>
                        )}
                      </div>

                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#475569", marginBottom: 5 }}>
                          <span>Progress</span>
                          <span style={{ color: col, fontWeight: 600 }}>{progress}%</span>
                        </div>
                        <div style={{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${progress}%`, background: col, borderRadius: 3, transition: "width .5s ease" }} />
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "#475569", marginTop: 2 }}>
                        <span style={{ color: overdue ? "#ef4444" : "#475569" }}>
                          {overdue ? "⚠️" : "📅"} {p.due_date || "No due date"}{overdue ? " — Overdue" : ""}
                        </span>
                        <span style={{ color: "#6366f1", cursor: "pointer", fontWeight: 500, fontSize: 12 }} onClick={() => navigate("/tasks")}>
                          View tasks →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}
          onClick={e => e.target === e.currentTarget && closeModal()}>
          <div style={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, width: "100%", maxWidth: 480, padding: "28px 28px", animation: "modalIn .25s ease", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{editTarget ? "Edit project" : "New project"}</h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 22, lineHeight: 1, padding: 4 }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>PROJECT NAME *</label>
                <input placeholder="e.g. E-Commerce Redesign" value={form.name}
                  onChange={e => { setForm({ ...form, name: e.target.value }); if (errors.name) setErrors({ ...errors, name: "" }); }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = errors.name ? "#ef4444" : "rgba(255,255,255,0.1)"}
                  style={inp(errors.name)} />
                {errors.name && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.name}</div>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>DESCRIPTION</label>
                <textarea placeholder="What is this project about?" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                  rows={3} style={{ ...inp(false), resize: "vertical", lineHeight: 1.5 }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>STATUS</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                      <option key={val} value={val}>{cfg.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>PRIORITY</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🔴 High</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>DUE DATE *</label>
                <input type="date" value={form.due_date}
                  onChange={e => { setForm({ ...form, due_date: e.target.value }); if (errors.due_date) setErrors({ ...errors, due_date: "" }); }}
                  style={{ ...inp(errors.due_date), colorScheme: "dark" }} />
                {errors.due_date && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.due_date}</div>}
              </div>
              <div style={{ marginBottom: 22 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 8, letterSpacing: "0.04em" }}>PROJECT COLOR</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setForm({ ...form, color: c })}
                      style={{ width: 26, height: 26, borderRadius: "50%", background: c, cursor: "pointer", border: form.color === c ? "3px solid #fff" : "3px solid transparent", transition: "border .15s, transform .15s", transform: form.color === c ? "scale(1.15)" : "scale(1)" }} />
                  ))}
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
                    : editTarget ? "Save changes" : "Create project"
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#0d1526", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 16, padding: "28px 28px", maxWidth: 360, width: "100%", animation: "modalIn .2s ease", textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>Delete project?</h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 24px", lineHeight: 1.6 }}>This action cannot be undone. All tasks in this project will also be removed.</p>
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