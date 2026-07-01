// src/pages/Team.jsx
import { useEffect, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API from "../services/api";

const ROLE_CONFIG = {
  admin:     { label: "Admin",     color: "#ef4444", bg: "rgba(239,68,68,0.12)"   },
  manager:   { label: "Manager",   color: "#f59e0b", bg: "rgba(245,158,11,0.12)"  },
  developer: { label: "Developer", color: "#38bdf8", bg: "rgba(56,189,248,0.12)"  },
  designer:  { label: "Designer",  color: "#a855f7", bg: "rgba(168,85,247,0.12)"  },
  member:    { label: "Member",    color: "#10b981", bg: "rgba(16,185,129,0.12)"  },
};

const AVATAR_COLORS = ["#6366f1","#38bdf8","#10b981","#f59e0b","#ef4444","#a855f7","#ec4899","#14b8a6"];

const EMPTY_FORM = { name: "", email: "", role: "member", phone: "" };

export default function Team() {
  const [members, setMembers]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [errors, setErrors]         = useState({});
  const [apiError, setApiError]     = useState("");
  const [toast, setToast]           = useState(null);
  const [search, setSearch]         = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [deleteId, setDeleteId]     = useState(null);

  useEffect(() => { fetchMembers(); }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const fetchMembers = async () => {
    try {
      setLoading(true); setApiError("");
      const res = await API.get("/users");
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.users)
        ? res.data.users
        : [];
      setMembers(data.filter(m => m && m.id));
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to load team members.");
    } finally { setLoading(false); }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())               e.name  = "Name is required";
    if (!form.email.trim())              e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openCreate = () => { setForm(EMPTY_FORM); setErrors({}); setEditTarget(null); setShowModal(true); };
  const openEdit   = (m) => {
    setForm({ name: m.name || "", email: m.email || "", role: m.role || "member", phone: m.phone || "" });
    setErrors({}); setEditTarget(m); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditTarget(null); setErrors({}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    try {
      setSubmitting(true);
      if (editTarget) {
        await API.put(`/users/${editTarget.id}`, form);
        showToast("Member updated!");
      } else {
        await API.post("/users", form);
        showToast("Member added!");
      }
      closeModal();
      await fetchMembers();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setMembers(prev => prev.filter(m => m.id !== deleteId));
      await API.delete(`/users/${deleteId}`);
      showToast("Member removed", "warn");
    } catch {
      showToast("Failed to remove member.", "error");
      fetchMembers();
    } finally { setDeleteId(null); }
  };

  // Avatar initials
  const getInitials = (name = "") =>
    name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  const filtered = members.filter(m => {
    const name  = (m.name  || "").toLowerCase();
    const email = (m.email || "").toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
    const matchRole   = filterRole === "all" || m.role === filterRole;
    return matchSearch && matchRole;
  });

  const stats = [
    { label: "Total",      value: members.length,                                        color: "#6366f1", icon: "👥" },
    { label: "Admins",     value: members.filter(m => m.role === "admin").length,        color: "#ef4444", icon: "👑" },
    { label: "Developers", value: members.filter(m => m.role === "developer").length,    color: "#38bdf8", icon: "💻" },
    { label: "Designers",  value: members.filter(m => m.role === "designer").length,     color: "#a855f7", icon: "🎨" },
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
        input::placeholder { color: #475569 }
        select option { background: #1e293b }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:.35} 50%{opacity:.7} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        .member-card { transition: transform .2s, border-color .2s, box-shadow .2s; }
        .member-card:hover { transform: translateY(-4px) !important; border-color: rgba(99,102,241,0.4) !important; box-shadow: 0 8px 32px rgba(0,0,0,0.3) !important; }
        .member-card:hover .card-actions { opacity: 1 !important; }
        .filter-chip { transition: background .15s, color .15s; cursor: pointer; }
        .filter-chip:hover { background: rgba(99,102,241,0.2) !important; }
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
                <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>👥 Team</h1>
                <p style={{ color: "#64748b", fontSize: 13, marginTop: 5 }}>{members.length} member{members.length !== 1 ? "s" : ""} in workspace</p>
              </div>
              <button onClick={openCreate}
                style={{ padding: "10px 20px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", transition: "all .2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                + Invite member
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
                <input placeholder="Search members…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ ...inp(false), paddingLeft: 38 }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["all","admin","manager","developer","designer","member"].map(r => (
                  <div key={r} className="filter-chip" onClick={() => setFilterRole(r)}
                    style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: filterRole === r ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.05)", color: filterRole === r ? "#818cf8" : "#64748b", border: `1px solid ${filterRole === r ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}` }}>
                    {r === "all" ? "All" : ROLE_CONFIG[r]?.label || r}
                  </div>
                ))}
              </div>
            </div>

            {/* API error */}
            {apiError && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", borderRadius: 10, padding: "11px 16px", marginBottom: 20, fontSize: 13, display: "flex", alignItems: "center", gap: 10 }}>
                ⚠️ {apiError}
                <button onClick={fetchMembers} style={{ marginLeft: "auto", background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 600, fontSize: 12 }}>Retry</button>
              </div>
            )}

            {/* Members grid */}
            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 16, padding: 22, border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(255,255,255,0.07)", margin: "0 auto 14px", animation: `pulse 1.6s ${i*0.1}s infinite` }} />
                    {[50,70,40].map((w,j) => (
                      <div key={j} style={{ height: 12, width: `${w}%`, background: "rgba(255,255,255,0.06)", borderRadius: 6, margin: "0 auto 10px", animation: `pulse 1.6s ${j*0.15}s infinite` }} />
                    ))}
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "70px 0", color: "#475569" }}>
                <div style={{ fontSize: 52, marginBottom: 14 }}>👤</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>
                  {search || filterRole !== "all" ? "No members match your filter" : "No team members yet"}
                </div>
                <div style={{ fontSize: 13, marginBottom: 20 }}>
                  {search || filterRole !== "all" ? "Try a different search or filter." : "Invite your first team member."}
                </div>
                {!search && filterRole === "all" && (
                  <button onClick={openCreate} style={{ padding: "10px 22px", background: "linear-gradient(135deg,#6366f1,#3b82f6)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                    + Invite member
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
                {filtered.map((m, i) => {
                  const rc  = ROLE_CONFIG[m.role] || ROLE_CONFIG.member;
                  const col = AVATAR_COLORS[i % AVATAR_COLORS.length];
                  return (
                    <div key={m.id} className="member-card"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "22px 20px", backdropFilter: "blur(10px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative", animation: `fadeUp .35s ${i * 0.05}s ease both`, textAlign: "center" }}>

                      {/* Actions */}
                      <div className="card-actions" style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 4, opacity: 0, transition: "opacity .15s" }}>
                        <button onClick={() => openEdit(m)}
                          style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#94a3b8", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}
                          title="Edit">✏️</button>
                        <button onClick={() => setDeleteId(m.id)}
                          style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.08)", color: "#ef4444", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}
                          title="Remove">🗑️</button>
                      </div>

                      {/* Avatar */}
                      <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg,${col},${col}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "#fff", border: `3px solid ${col}44`, flexShrink: 0 }}>
                        {getInitials(m.name)}
                      </div>

                      {/* Name + email */}
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", marginBottom: 3 }}>{m.name}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{m.email}</div>
                        {m.phone && <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>📞 {m.phone}</div>}
                      </div>

                      {/* Role badge */}
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 12px", borderRadius: 20, background: rc.bg, color: rc.color, border: `1px solid ${rc.color}22` }}>
                        {rc.label}
                      </span>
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
          <div style={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, width: "100%", maxWidth: 440, padding: "28px", animation: "modalIn .25s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{editTarget ? "Edit member" : "Invite member"}</h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 22, lineHeight: 1 }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>FULL NAME *</label>
                <input placeholder="e.g. Aarav Patil" value={form.name}
                  onChange={e => { setForm({ ...form, name: e.target.value }); if (errors.name) setErrors({ ...errors, name: "" }); }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = errors.name ? "#ef4444" : "rgba(255,255,255,0.1)"}
                  style={inp(errors.name)} />
                {errors.name && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.name}</div>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>EMAIL *</label>
                <input type="email" placeholder="aarav@example.com" value={form.email}
                  onChange={e => { setForm({ ...form, email: e.target.value }); if (errors.email) setErrors({ ...errors, email: "" }); }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = errors.email ? "#ef4444" : "rgba(255,255,255,0.1)"}
                  style={inp(errors.email)} />
                {errors.email && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.email}</div>}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>ROLE</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={{ ...inp(false), appearance: "none", cursor: "pointer" }}>
                    {Object.entries(ROLE_CONFIG).map(([val, cfg]) => (
                      <option key={val} value={val}>{cfg.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>PHONE</label>
                  <input placeholder="+91 9876543210" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    onFocus={e => e.target.style.borderColor = "#6366f1"}
                    onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                    style={inp(false)} />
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
                    : editTarget ? "Save changes" : "Send invite"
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
            <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>Remove member?</h3>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 24px", lineHeight: 1.6 }}>This member will be removed from the workspace.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button onClick={() => setDeleteId(null)}
                style={{ padding: "10px 22px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, color: "#64748b", cursor: "pointer", fontSize: 14, fontFamily: "inherit" }}>
                Cancel
              </button>
              <button onClick={handleDelete}
                style={{ padding: "10px 22px", background: "linear-gradient(135deg,#ef4444,#b91c1c)", border: "none", borderRadius: 9, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                Yes, remove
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