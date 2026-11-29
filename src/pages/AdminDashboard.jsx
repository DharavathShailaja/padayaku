
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import { apiRequest } from "../api.js";
import "./Pages.css";

export default function AdminDashboard() {
  const [dustbins, setDustbins] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    apiRequest("/dustbins")
      .then((data) => {
        setDustbins(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        setError(err.message || "Unable to load dustbins.");
      })
      .finally(() => setLoading(false));
  }, []);

  const needsAttention = dustbins.filter(
    (d) =>
      Number(d.fillLevel || 0) >= 80 ||
      ["FULL", "WARNING"].includes(
        String(d.status || "").toUpperCase()
      )
  ).length;

  const availableDustbins = dustbins.filter(
    (d) =>
      Number(d.fillLevel || 0) === 0 ||
      String(d.status || "").toUpperCase() === "EMPTY"
  ).length;

  const menuItems = [
    { label: "Dashboard", path: "/admin-dashboard", icon: "▦" },
    {
      label: "Manage Complaints",
      path: "/admin-dashboard/complaints",
      icon: "☰",
    },
    {
      label: "Settings",
      path: "/admin-dashboard/settings",
      icon: "⚙",
    },
  ];

  const sidebarStyle = {
    width: "250px",
    minWidth: "250px",
    minHeight: "calc(100vh - 70px)",
    background: "#0f172a",
    color: "#ffffff",
    padding: "24px 14px",
    boxSizing: "border-box",
  };

  const contentStyle = {
    flex: 1,
    minWidth: 0,
    padding: "30px",
    background: "#f8fafc",
    color: "#0f172a",
    minHeight: "calc(100vh - 70px)",
    boxSizing: "border-box",
    overflowX: "auto",
  };

  return (
    <>
      <Navbar />

      <div style={{ display: "flex", alignItems: "stretch" }}>
        <aside style={sidebarStyle}>
          <h2
            style={{
              fontSize: "21px",
              margin: "5px 10px 8px",
              color: "#ffffff",
            }}
          >
            Admin Panel
          </h2>

          <p
            style={{
              color: "#94a3b8",
              fontSize: "13px",
              margin: "0 10px 30px",
            }}
          >
            Smart Dustbin Management
          </p>

          <nav style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {menuItems.map((item) => {
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px 12px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    color: "#ffffff",
                    background: active ? "#15803d" : "transparent",
                    fontWeight: active ? "600" : "400",
                    transition: "background 0.2s",
                  }}
                >
                  <span style={{ fontSize: "20px" }}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main style={contentStyle}>
          <h1 style={{ marginTop: 0 }}>Admin Dashboard</h1>

          <p style={{ color: "#64748b" }}>
            System overview and dustbin management
          </p>

          {error && (
            <p style={{ color: "#dc2626", fontWeight: "600" }}>
              {error}
            </p>
          )}

          <section className="stats-grid">
            <article className="stat-card">
              <span>Total Dustbins</span>
              <h2>{loading ? "..." : dustbins.length}</h2>
            </article>

            <article className="stat-card">
              <span>Needs Attention</span>
              <h2>{loading ? "..." : needsAttention}</h2>
            </article>

            <article className="stat-card">
              <span>Available / Empty</span>
              <h2>{loading ? "..." : availableDustbins}</h2>
            </article>
          </section>

          <h2 style={{ marginTop: "30px" }}>
            All Registered Dustbins
          </h2>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Fill Level</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5">Loading dustbins...</td>
                  </tr>
                ) : dustbins.length > 0 ? (
                  dustbins.map((d) => (
                    <tr key={d.id || d.dustbinCode}>
                      <td>{d.dustbinCode}</td>
                      <td>{d.location}</td>
                      <td>{d.category}</td>
                      <td>{Number(d.fillLevel || 0)}%</td>
                      <td>{d.status || "UNKNOWN"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">
                      No dustbins registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}
