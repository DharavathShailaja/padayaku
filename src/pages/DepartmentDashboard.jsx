
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import {
  apiRequest,
  getSavedUser,
  clearSavedUser,
} from "../api.js";

import "./Pages.css";

export default function DepartmentDashboard() {
  const user = getSavedUser();
  const navigate = useNavigate();
  const location = useLocation();

  const [dustbins, setDustbins] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/dustbins")
      .then((data) => {
        setDustbins(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const attention = dustbins.filter(
    (d) => Number(d.fillLevel || 0) >= 80
  );

  function handleLogout() {
    clearSavedUser();
    navigate("/login", { replace: true });
  }

  const menuItems = [
    {
      label: "Dashboard",
      path: "/department-dashboard",
      icon: "📊",
    },
    {
      label: "Waste Reports",
      path: "/department-waste-reports",
      icon: "📋",
    },
    {
      label: "Settings",
      path: "/department-settings",
      icon: "⚙️",
    },
  ];

  return (
    <>
      <Navbar />

      <div style={styles.layout}>
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>Department Panel</h2>

          <p style={styles.userName}>
            Welcome, {user?.name || "Department"}!
          </p>

          <nav style={styles.navigation}>
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  ...styles.menuLink,
                  ...(location.pathname === item.path
                    ? styles.activeLink
                    : {}),
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}

            <button
              type="button"
              onClick={handleLogout}
              style={styles.logoutButton}
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <main style={styles.content}>
          <h1 style={styles.heading}>Department Dashboard</h1>

          <p style={styles.description}>
            Monitor dustbins and manage waste collection efficiently.
          </p>

          {error && (
            <p style={styles.error}>
              {error}. Please check whether your backend is running.
            </p>
          )}

          <section style={styles.statsGrid}>
            <article style={styles.statCard}>
              <p style={styles.statLabel}>Dustbins Listed</p>
              <h2 style={styles.statValue}>
                {loading ? "..." : dustbins.length}
              </h2>
            </article>

            <article style={styles.statCard}>
              <p style={styles.statLabel}>Needs Collection</p>
              <h2 style={styles.statValue}>
                {loading ? "..." : attention.length}
              </h2>
            </article>

            <article style={styles.statCard}>
              <p style={styles.statLabel}>Collection Priority</p>
              <h2
                style={{
                  ...styles.statValue,
                  color: attention.length > 0 ? "#dc2626" : "#15803d",
                }}
              >
                {loading
                  ? "..."
                  : attention.length > 0
                  ? "High"
                  : "Normal"}
              </h2>
            </article>
          </section>

          <section style={styles.tableSection}>
            <h2 style={styles.sectionTitle}>
              Dustbins Requiring Attention
            </h2>

            <p style={styles.description}>
              Dustbins with a fill level of 80% or above.
            </p>

            <div className="table-wrap">
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Code</th>
                    <th style={styles.th}>Location</th>
                    <th style={styles.th}>Fill Level</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td style={styles.td} colSpan="4">
                        Loading dustbin details...
                      </td>
                    </tr>
                  ) : attention.length > 0 ? (
                    attention.map((d) => (
                      <tr key={d.id || d.dustbinCode}>
                        <td style={styles.td}>
                          {d.dustbinCode || "N/A"}
                        </td>
                        <td style={styles.td}>
                          {d.location || "N/A"}
                        </td>
                        <td style={styles.td}>
                          {Number(d.fillLevel || 0)}%
                        </td>
                        <td style={styles.td}>
                          {d.status || "NEEDS CHECK"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td style={styles.td} colSpan="4">
                        No dustbins currently need collection.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

const styles = {
  layout: {
    display: "flex",
    minHeight: "calc(100vh - 60px)",
    background: "#f1f5f9",
    color: "#0f172a",
  },

  sidebar: {
    width: "245px",
    minWidth: "200px",
    background: "#0f172a",
    color: "#ffffff",
    padding: "24px 16px",
    boxSizing: "border-box",
  },

  sidebarTitle: {
    fontSize: "21px",
    margin: "0 0 12px",
  },

  userName: {
    color: "#cbd5e1",
    fontSize: "14px",
    marginBottom: "28px",
    overflowWrap: "anywhere",
  },

  navigation: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  menuLink: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 12px",
    borderRadius: "7px",
    color: "#e2e8f0",
    textDecoration: "none",
    background: "#1e293b",
  },

  activeLink: {
    background: "#2563eb",
    color: "#ffffff",
  },

  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 12px",
    border: "none",
    borderRadius: "7px",
    background: "#dc2626",
    color: "#ffffff",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "15px",
    marginTop: "12px",
  },

  content: {
    flex: 1,
    minWidth: 0,
    padding: "28px",
    boxSizing: "border-box",
  },

  heading: {
    margin: "0 0 8px",
    fontSize: "28px",
  },

  description: {
    color: "#64748b",
    marginBottom: "24px",
  },

  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "8px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "18px",
    marginBottom: "30px",
  },

  statCard: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },

  statLabel: {
    color: "#64748b",
    margin: "0 0 12px",
  },

  statValue: {
    fontSize: "28px",
    margin: 0,
  },

  tableSection: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },

  sectionTitle: {
    marginTop: 0,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },

  th: {
    padding: "13px",
    background: "#e2e8f0",
    borderBottom: "1px solid #cbd5e1",
  },

  td: {
    padding: "13px",
    borderBottom: "1px solid #e2e8f0",
  },
};
