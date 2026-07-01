import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Login({ setToken }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || loading) return;
    try {
      setLoading(true);
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token); // ✅ Fix
      showToast("Welcome back! 🚀", "success");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      showToast(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const inp = (hasErr) => ({
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    boxSizing: "border-box",
    border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
    background: "rgba(255,255,255,0.05)",
    color: "#f1f5f9",
    outline: "none",
    fontSize: 14,
    fontFamily: "inherit",
    transition: "border-color .15s"
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter','Segoe UI',sans-serif",
        position: "relative",
        overflow: "hidden",
        backgroundImage:     "url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box }
        input::placeholder { color: #475569 }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes spin { to { transform: rotate(360deg) } }
        .login-btn:hover:not(:disabled) { background: linear-gradient(135deg,#4f46e5,#2563eb) !important; transform: translateY(-1px); }
        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .toggle-pass:hover { color: #f1f5f9 !important; }
      `}</style>

      <div style={{ position: "fixed", inset: 0, background: "rgba(6,11,24,0.75)", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 400, margin: "0 16px", animation: "fadeUp .4s ease" }}>
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 20,
            padding: "36px 32px",
            backdropFilter: "blur(16px)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <div
              style={{
                width: 40, height: 40, borderRadius: 11,
                background: "linear-gradient(135deg,#6366f1,#38bdf8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700, color: "#fff"
              }}
            >T</div>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>TaskFlow</span>
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: "0 0 6px" }}>Welcome back</h2>
          <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 28px" }}>Sign in to your workspace</p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6 }}>EMAIL</label>
              <input
                name="email" type="email" placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={inp(errors.email)}
              />
              {errors.email && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 5 }}>{errors.email}</div>}
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6 }}>PASSWORD</label>
              <div style={{ position: "relative" }}>
                <input
                  name="password" type={showPass ? "text" : "password"} placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{ ...inp(errors.password), paddingRight: 42 }}
                />
                <span
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#64748b" }}
                >
                  {showPass ? "🙈" : "👁️"}
                </span>
              </div>
              {errors.password && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 5 }}>{errors.password}</div>}
            </div>

            <button
              type="submit" disabled={loading} className="login-btn"
              style={{
                width: "100%", padding: "12px", borderRadius: 10, border: "none",
                background: "linear-gradient(135deg,#6366f1,#3b82f6)",
                color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer"
              }}
            >
              {loading ? "Signing in..." : "Sign in →"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 18, color: "#64748b", fontSize: 13 }}>
            Don't have an account?{" "}
            <span onClick={() => navigate("/register")} style={{ color: "#6366f1", cursor: "pointer", fontWeight: 600 }}>
              Register Now →
            </span>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "#334155", marginTop: 20 }}>
          © 2025 TaskFlow — Smart Task Management
        </p>
      </div>

      {toast && (
        <div
          style={{
            position: "fixed", bottom: 24, right: 24, padding: "12px 18px", borderRadius: 10,
            background: toast.type === "success" ? "#0a1f12" : "#1f0a0a",
            color: toast.type === "success" ? "#10b981" : "#ef4444",
            border: `1px solid ${toast.type === "success" ? "#10b981" : "#ef4444"}`
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}