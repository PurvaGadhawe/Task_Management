import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Settings() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#08111f", color: "white" }}>
      <Sidebar />

      <div style={{ flex: 1 }}>
        <Navbar />

        <div style={{ padding: "30px" }}>
          {/* Header */}
          <h1 style={{ marginBottom: 5 }}>⚙️ Settings</h1>
          <p style={{ color: "#94a3b8", marginBottom: 25 }}>
            Manage your account settings
          </p>

          {/* Profile */}
          <div style={card}>
            <h2>👤 Profile</h2>

            <input
              type="text"
              placeholder="Full Name"
              defaultValue="Purva Gadhawe"
              style={input}
            />

            <input
              type="email"
              placeholder="Email"
              defaultValue="Purva@gmail.com"
              style={input}
            />

            <button style={saveBtn}>Save Profile</button>
          </div>

          {/* Password */}
          <div style={card}>
            <h2>🔒 Change Password</h2>

            <input
              type="password"
              placeholder="Current Password"
              style={input}
            />

            <input
              type="password"
              placeholder="New Password"
              style={input}
            />

            <input
              type="password"
              placeholder="Confirm Password"
              style={input}
            />

            <button style={saveBtn}>Update Password</button>
          </div>

          {/* Preferences */}
          <div style={card}>
            <h2>🎨 Preferences</h2>

            <label style={label}>
              <input type="checkbox" defaultChecked />
              &nbsp; Enable Notifications
            </label>

            <label style={label}>
              <input type="checkbox" defaultChecked />
              &nbsp; Dark Mode
            </label>
          </div>

          {/* Logout */}
          <div style={card}>
            <h2>🚪 Account</h2>

            <button style={logoutBtn}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const card = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  padding: "20px",
  marginBottom: "20px",
};

const input = {
  width: "100%",
  padding: "12px",
  marginTop: "12px",
  marginBottom: "12px",
  background: "#111827",
  color: "white",
  border: "1px solid #334155",
  borderRadius: "8px",
  outline: "none",
  boxSizing: "border-box",
};

const label = {
  display: "block",
  marginTop: "12px",
  color: "#cbd5e1",
};

const saveBtn = {
  background: "#4f46e5",
  color: "#fff",
  border: "none",
  padding: "10px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  marginTop: "10px",
};

const logoutBtn = {
  background: "#dc2626",
  color: "#fff",
  border: "none",
  padding: "10px 18px",
  borderRadius: "8px",
  cursor: "pointer",
};