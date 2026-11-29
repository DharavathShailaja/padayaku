
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import { getSavedUser, saveUser, clearSavedUser } from "../api.js";
import "./Pages.css";

export default function Settings() {
  const navigate = useNavigate();
  const user = getSavedUser();

  const [activeTab, setActiveTab] = useState("profile");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");

  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") !== "false"
  );

  const [sound, setSound] = useState(
    localStorage.getItem("sound") !== "false"
  );

  function saveProfile(event) {
    event.preventDefault();

    saveUser({
      ...user,
      name,
      email,
    });

    setMessage("Profile updated successfully!");
  }

  function savePreferences() {
    localStorage.setItem("notifications", String(notifications));
    localStorage.setItem("sound", String(sound));
    setMessage("Settings saved successfully!");
  }

  function handleLogout() {
    clearSavedUser();
    navigate("/login", { replace: true });
  }

  const buttonStyle = (active) => ({
    padding: "12px 18px",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    background: active ? "#15803d" : "#f1f5f9",
    color: active ? "#ffffff" : "#1e293b",
    fontWeight: "600",
  });

  return (
    <>
      <Navbar />

      <main className="dashboard-container">
        <h1>Account</h1>
        <p className="muted">Manage your account</p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", margin: "22px 0" }}>
          <button
            style={buttonStyle(activeTab === "profile")}
            onClick={() => {
              setActiveTab("profile");
              setMessage("");
            }}
          >
            Profile
          </button>

          <button
            style={buttonStyle(activeTab === "settings")}
            onClick={() => {
              setActiveTab("settings");
              setMessage("");
            }}
          >
            Settings
          </button>

          <button
            style={buttonStyle(false)}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        {message && (
          <p style={{ color: "#15803d", fontWeight: "600" }}>
            {message}
          </p>
        )}

        {activeTab === "profile" && (
          <section className="stat-card" style={{ maxWidth: "550px" }}>
            <h2>My Profile</h2>

            <form onSubmit={saveProfile}>
              <label>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={inputStyle}
              />

              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />

              <button type="submit" style={saveButtonStyle}>
                Save Changes
              </button>
            </form>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="stat-card" style={{ maxWidth: "550px" }}>
            <h2>Settings</h2>

            <label style={checkStyle}>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
              />
              Enable Notifications
            </label>

            <label style={checkStyle}>
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => setSound(e.target.checked)}
              />
              Enable Sound Alerts
            </label>

            <button
              onClick={savePreferences}
              style={saveButtonStyle}
            >
              Save Settings
            </button>
          </section>
        )}
      </main>
    </>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "11px",
  margin: "8px 0 18px",
  border: "1px solid #cbd5e1",
  borderRadius: "7px",
};

const saveButtonStyle = {
  padding: "11px 18px",
  border: "none",
  borderRadius: "7px",
  background: "#15803d",
  color: "#ffffff",
  cursor: "pointer",
  fontWeight: "600",
};

const checkStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  margin: "18px 0",
};
