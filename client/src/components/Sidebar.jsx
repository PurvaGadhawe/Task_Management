import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const LINKS = [
  { path: "/dashboard", icon: "🏠", label: "Dashboard" },
  { path: "/projects",  icon: "📁", label: "Projects"  },
  { path: "/tasks",     icon: "✅", label: "Tasks"     },
  { path: "/team",      icon: "👥", label: "Team"      },
  { path: "/settings",  icon: "⚙️", label: "Settings"  },
];

// ✅ Token मधून user info काढण्याचा function
function getUserFromToken() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return { name: "User", email: "" };
    const payload = JSON.parse(atob(token.split(".")[1]));
    return {
      name: payload.name || payload.email?.split("@")[0] || "User",
      email: payload.email || "",
    };
  } catch {
    return { name: "User", email: "" };
  }
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();

  const user = getUserFromToken(); // ✅ Real user info
  const initials = user.name.slice(0, 2).toUpperCase(); // ✅ Real initials

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("token"); // ✅ Token clear करा
    navigate("/login");
  };

  return (
    <>
      <style>{`
        .sb-item { transition: background .18s, transform .15s; }
        .sb-item:hover { background: rgba(255,255,255,0.07) !important; transform: translateX(3px); }
        .sb-item.active:hover { background: rgba(99,102,241,0.85) !important; }
        .sb-toggle:hover { background: rgba(255,255,255,0.1) !important; }
        .sb-logout:hover { background: rgba(239,68,68,0.15) !important; color: #ef4444 !important; }
        @keyframes fadeIn { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      <div style={{
        width: collapsed ? 68 : 230,
        minHeight: "100vh",
        background: "rgba(6,11,24,0.95)",
        backdropFilter: "blur(12px)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        flexDirection: "column",
        padding: "14px 10px",
        transition: "width .25s cubic-bezier(.4,0,.2,1)",
        flexShrink: 0,
        position: "relative",
        zIndex: 10,
      }}>

        {/* Logo + toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28, padding: "0 4px" }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9, flexShrink: 0,
            background: "linear-gradient(135deg,#6366f1,#38bdf8)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 700, color: "#fff",
          }}>T</div>

          {!collapsed && (
            <span style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9", animation: "fadeIn .2s ease", whiteSpace: "nowrap" }}>
              TaskFlow
            </span>
          )}

          <button
            className="sb-toggle"
            onClick={() => setCollapsed(c => !c)}
            style={{
              marginLeft: "auto", background: "transparent",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 7, width: 28, height: 28,
              color: "#64748b", cursor: "pointer",
              fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, transition: "background .15s",
            }}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          {LINKS.map(({ path, icon, label }) => {
            const active = isActive(path);
            return (
              <div
                key={path}
                className={`sb-item${active ? " active" : ""}`}
                onClick={() => navigate(path)}
                title={collapsed ? label : undefined}
                style={{
                  display: "flex", alignItems: "center", gap: 11,
                  padding: collapsed ? "10px 0" : "10px 12px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  borderRadius: 9, cursor: "pointer",
                  background: active ? "rgba(99,102,241,0.75)" : "transparent",
                  color: active ? "#fff" : "#94a3b8",
                  fontWeight: active ? 600 : 400,
                  fontSize: 14,
                  borderLeft: active ? "3px solid #818cf8" : "3px solid transparent",
                  boxShadow: active ? "0 0 16px rgba(99,102,241,0.2)" : "none",
                  transition: "all .18s",
                }}
              >
                <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
                {!collapsed && (
                  <span style={{ animation: "fadeIn .2s ease", whiteSpace: "nowrap" }}>{label}</span>
                )}
              </div>
            );
          })}
        </nav>

        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "10px 4px" }} />

        {/* ✅ User info — token मधून येतो आता */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "0 0 4px" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: collapsed ? "8px 0" : "8px 10px",
            justifyContent: collapsed ? "center" : "flex-start",
            borderRadius: 9,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg,#6366f1,#7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, color: "#fff",
            }}>{initials}</div>  {/* ✅ Real initials */}
            {!collapsed && (
              <div style={{ animation: "fadeIn .2s ease", minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", whiteSpace: "nowrap" }}>
                  {user.name}  {/* ✅ Real name */}
                </div>
                <div style={{ fontSize: 11, color: "#475569", whiteSpace: "nowrap" }}>
                  {user.email}  {/* ✅ Real email */}
                </div>
              </div>
            )}
          </div>

          {/* ✅ Logout — token पण clear होतो */}
          <div
            className="sb-logout"
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            style={{
              display: "flex", alignItems: "center", gap: 11,
              padding: collapsed ? "9px 0" : "9px 12px",
              justifyContent: collapsed ? "center" : "flex-start",
              borderRadius: 9, cursor: "pointer",
              color: "#64748b", fontSize: 14,
              transition: "all .18s",
            }}
          >
            <span style={{ fontSize: 18 }}>🚪</span>
            {!collapsed && <span style={{ animation: "fadeIn .2s ease" }}>Logout</span>}
          </div>
        </div>
      </div>
    </>
  );
}