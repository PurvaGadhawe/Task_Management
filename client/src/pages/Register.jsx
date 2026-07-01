// // src/pages/Register.jsx
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import API from "../services/api";

// export default function Register() {
//   const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
//   const [errors, setErrors]   = useState({});
//   const [loading, setLoading] = useState(false);
//   const [showPass, setShowPass] = useState(false);
//   const [toast, setToast]     = useState(null);
//   const navigate = useNavigate();

//   const showToast = (msg, type = "error") => {
//     setToast({ msg, type });
//     setTimeout(() => setToast(null), 3500);
//   };

//   const validate = () => {
//     const e = {};
//     if (!form.name.trim())                        e.name     = "Name is required";
//     if (!form.email.trim())                       e.email    = "Email is required";
//     else if (!/\S+@\S+\.\S+/.test(form.email))   e.email    = "Enter a valid email";
//     if (!form.password)                           e.password = "Password is required";
//     else if (form.password.length < 6)            e.password = "Minimum 6 characters";
//     if (!form.confirm)                            e.confirm  = "Please confirm password";
//     else if (form.confirm !== form.password)      e.confirm  = "Passwords do not match";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validate() || loading) return;
//     try {
//       setLoading(true);
//       await API.post("/auth/register", {
//         name:     form.name.trim(),
//         email:    form.email.trim(),
//         password: form.password,
//       });
//       showToast("Account created! Redirecting…", "success");
//       setTimeout(() => navigate("/login"), 1200);
//     } catch (err) {
//       showToast(err.response?.data?.message || "Registration failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const inp = (hasErr) => ({
//     width: "100%", padding: "11px 14px", borderRadius: 10, boxSizing: "border-box",
//     border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
//     background: "rgba(255,255,255,0.05)", color: "#f1f5f9",
//     outline: "none", fontSize: 14, fontFamily: "inherit",
//     transition: "border-color .15s",
//   });

//   const fields = [
//     { key: "name",     label: "FULL NAME",        type: "text",     placeholder: "Aarav Patil"        },
//     { key: "email",    label: "EMAIL",             type: "email",    placeholder: "you@example.com"    },
//     { key: "password", label: "PASSWORD",          type: "password", placeholder: "Min. 6 characters"  },
//     { key: "confirm",  label: "CONFIRM PASSWORD",  type: "password", placeholder: "Re-enter password"  },
//   ];

//   // Password strength
//   const strength = () => {
//     const p = form.password;
//     if (!p) return null;
//     if (p.length < 6)  return { label: "Weak",   color: "#ef4444", width: "25%" };
//     if (p.length < 10) return { label: "Fair",   color: "#f59e0b", width: "55%" };
//     if (!/[A-Z]/.test(p) || !/[0-9]/.test(p)) return { label: "Good", color: "#38bdf8", width: "75%" };
//     return { label: "Strong", color: "#10b981", width: "100%" };
//   };
//   const s = strength();

//   return (
//     <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter','Segoe UI',sans-serif", position: "relative", overflow: "hidden" }}>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
//         * { box-sizing: border-box }
//         input::placeholder { color: #475569 }
//         @keyframes fadeUp  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
//         @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
//         @keyframes spin    { to{transform:rotate(360deg)} }
//         .reg-btn:hover:not(:disabled) { background: linear-gradient(135deg,#4f46e5,#2563eb) !important; transform: translateY(-1px); }
//         .reg-btn:active:not(:disabled){ transform: translateY(0); }
//       `}</style>

//       {/* Background — same as Login */}
//       <div style={{ position: "fixed", inset: 0, background: "linear-gradient(135deg,#060b18 0%,#0d1526 50%,#060b18 100%)", zIndex: 0 }}>
//         <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.04) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
//         <div style={{ position: "absolute", top: "-15%", left: "-5%",   width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.1) 0%,transparent 70%)" }} />
//         <div style={{ position: "absolute", bottom: "-10%", right: "-5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle,rgba(56,189,248,0.07) 0%,transparent 70%)" }} />
//       </div>

//       {/* Card */}
//       <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420, margin: "24px 16px", animation: "fadeUp .4s ease" }}>
//         <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 20, padding: "36px 32px", backdropFilter: "blur(16px)" }}>

//           {/* Logo */}
//           <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 26 }}>
//             <div style={{ width: 40, height: 40, borderRadius: 11, background: "linear-gradient(135deg,#6366f1,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "#fff" }}>T</div>
//             <span style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>TaskFlow</span>
//           </div>

//           <h2 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", margin: "0 0 6px" }}>Create account</h2>
//           <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 26px" }}>Start managing your projects today</p>

//           <form onSubmit={handleSubmit}>
//             {fields.map(({ key, label, type, placeholder }) => {
//               const isPass = key === "password" || key === "confirm";
//               const actualType = isPass && showPass ? "text" : type;
//               return (
//                 <div key={key} style={{ marginBottom: 14 }}>
//                   <label style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", display: "block", marginBottom: 6, letterSpacing: "0.04em" }}>
//                     {label}
//                   </label>
//                   <div style={{ position: "relative" }}>
//                     <input
//                       name={key}
//                       type={actualType}
//                       placeholder={placeholder}
//                       value={form[key]}
//                       onChange={e => { setForm({ ...form, [key]: e.target.value }); if (errors[key]) setErrors({ ...errors, [key]: "" }); }}
//                       onFocus={e => e.target.style.borderColor = "#6366f1"}
//                       onBlur={e => e.target.style.borderColor = errors[key] ? "#ef4444" : "rgba(255,255,255,0.1)"}
//                       style={{ ...inp(errors[key]), paddingRight: isPass ? 42 : 14 }}
//                     />
//                     {/* Show/hide toggle only on password field */}
//                     {key === "password" && (
//                       <span onClick={() => setShowPass(s => !s)}
//                         style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: 15, color: "#64748b", userSelect: "none" }}>
//                         {showPass ? "🙈" : "👁️"}
//                       </span>
//                     )}
//                   </div>

//                   {/* Password strength bar */}
//                   {key === "password" && s && (
//                     <div style={{ marginTop: 7 }}>
//                       <div style={{ height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
//                         <div style={{ height: "100%", width: s.width, background: s.color, borderRadius: 2, transition: "width .3s, background .3s" }} />
//                       </div>
//                       <span style={{ fontSize: 11, color: s.color, marginTop: 3, display: "block" }}>{s.label}</span>
//                     </div>
//                   )}

//                   {errors[key] && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 5 }}>⚠ {errors[key]}</div>}
//                 </div>
//               );
//             })}

//             {/* Submit */}
//             <button type="submit" className="reg-btn" disabled={loading}
//               style={{
//                 width: "100%", padding: "12px", marginTop: 8, borderRadius: 10, border: "none",
//                 background: "linear-gradient(135deg,#6366f1,#3b82f6)",
//                 color: "#fff", fontWeight: 600, fontSize: 15,
//                 cursor: loading ? "not-allowed" : "pointer",
//                 opacity: loading ? 0.75 : 1, fontFamily: "inherit",
//                 transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
//               }}>
//               {loading
//                 ? <><span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} /> Creating account…</>
//                 : "Create account →"
//               }
//             </button>
//           </form>

//           {/* Divider */}
//           <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "22px 0" }}>
//             <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
//             <span style={{ fontSize: 12, color: "#475569" }}>or</span>
//             <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
//           </div>

//           <p style={{ textAlign: "center", fontSize: 13, color: "#64748b", margin: 0 }}>
//             Already have an account?{" "}
//             <span onClick={() => navigate("/login")} style={{ color: "#6366f1", cursor: "pointer", fontWeight: 600 }}>
//               Sign in →
//             </span>
//           </p>
//         </div>

//         <p style={{ textAlign: "center", fontSize: 12, color: "#334155", marginTop: 20 }}>
//           © 2025 TaskFlow — Smart Task Management
//         </p>
//       </div>

//       {/* Toast */}
//       {toast && (
//         <div style={{
//           position: "fixed", bottom: 24, right: 24, zIndex: 999,
//           padding: "12px 18px", borderRadius: 11, fontSize: 13, fontWeight: 500,
//           display: "flex", alignItems: "center", gap: 8,
//           background: toast.type === "success" ? "#0a1f12" : "#1f0a0a",
//           border: `1px solid ${toast.type === "success" ? "#10b981" : "#ef4444"}`,
//           color: toast.type === "success" ? "#10b981" : "#ef4444",
//           boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
//           animation: "toastIn .25s ease",
//         }}>
//           {toast.type === "success" ? "✅" : "❌"} {toast.msg}
//         </div>
//       )}
//     </div>
//   );
// }

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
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
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (!form.confirm) e.confirm = "Please confirm password";
    else if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || loading) return;

    try {
      setLoading(true);
      await API.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      showToast("Account created!", "success");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      showToast(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inp = (hasErr) => ({
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.15)"}`,
    background: "rgba(255,255,255,0.06)",
    color: "#f1f5f9",
    outline: "none",
    fontSize: 14,
  });

  const fields = [
    { key: "name", label: "FULL NAME", type: "text", placeholder: "Aarav Patil" },
    { key: "email", label: "EMAIL", type: "email", placeholder: "you@example.com" },
    { key: "password", label: "PASSWORD", type: "password", placeholder: "Min 6 characters" },
    { key: "confirm", label: "CONFIRM PASSWORD", type: "password", placeholder: "Re-enter password" },
  ];

  const s = (() => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6) return { label: "Weak", color: "#ef4444", width: "25%" };
    if (p.length < 10) return { label: "Fair", color: "#f59e0b", width: "55%" };
    if (!/[A-Z]/.test(p) || !/[0-9]/.test(p)) return { label: "Good", color: "#38bdf8", width: "75%" };
    return { label: "Strong", color: "#10b981", width: "100%" };
  })();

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
      }}
    >
      {/* BACKGROUND IMAGE */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage:
  "url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: 0,
        }}
      />

      {/* DARK OVERLAY */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(10,15,25,0.65)",
          zIndex: 0,
        }}
      />

      {/* CARD */}
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420 }}>
        <div
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 18,
            padding: 32,
            backdropFilter: "blur(18px)",
          }}
        >
          <h2 style={{ color: "#fff", marginBottom: 6 }}>Create account</h2>
          <p style={{ color: "#94a3b8", marginBottom: 20 }}>Start managing your work</p>

          <form onSubmit={handleSubmit}>
            {fields.map(({ key, label, type, placeholder }) => {
              const isPass = key === "password" || key === "confirm";
              const actualType = isPass && showPass ? "text" : type;

              return (
                <div key={key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: "#cbd5e1" }}>{label}</label>

                  <div style={{ position: "relative" }}>
                    <input
                      name={key}
                      type={actualType}
                      placeholder={placeholder}
                      value={form[key]}
                      onChange={(e) => {
                        setForm({
                          ...form,
                          [key]: e.target.value,
                        });

                        if (errors[key]) {
                          setErrors({
                            ...errors,
                            [key]: "",
                          });
                        }
                      }}

                     
                    style={{ ...inp(errors[key]), paddingRight: isPass ? 40 : 14 }}
                    />
x
                    {isPass && (
                      <span
                        onClick={() => setShowPass(!showPass)}
                        style={{
                          position: "absolute",
                          right: 12,
                          top: "50%",
                          transform: "translateY(-50%)",
                          cursor: "pointer",
                          color: "#94a3b8",
                        }}
                      >
                        {showPass ? "🙈" : "👁️"}
                      </span>
                    )}
                  </div>

                  {key === "password" && s && (
                    <div style={{ marginTop: 6 }}>
                      <div style={{ height: 3, background: "#1f2937", borderRadius: 2 }}>
                        <div style={{ width: s.width, height: "100%", background: s.color }} />
                      </div>
                      <span style={{ fontSize: 11, color: s.color }}>{s.label}</span>
                    </div>
                  )}

                  {errors[key] && (
                    <div style={{ fontSize: 11, color: "#ef4444" }}>{errors[key]}</div>
                  )}
                </div>
              );
            })}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 10,
                border: "none",
                background: "#111827",
                color: "#fff",
                fontWeight: 500,
                marginTop: 10,
                cursor: "pointer",
              }}
            >
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}