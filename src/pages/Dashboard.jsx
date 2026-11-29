
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, getSavedUser } from "../api.js";
import "./Dashboard.css";

const quickActions = [
  {
    title: "My Dustbins",
    description: "View and manage registered dustbins",
    icon: "▤",
    color: "green",
    path: "/my-dustbins",
  },
  {
    title: "Waste Detection",
    description: "Analyze waste using an image",
    icon: "◎",
    color: "blue",
    path: "/waste-detection",
  },
  {
    title: "Waste Reports",
    description: "Review waste detection reports",
    icon: "▥",
    color: "purple",
    path: "/waste-reports",
  },
  {
    title: "Complaints",
    description: "View and manage complaints",
    icon: "✉",
    color: "orange",
    path: "/complaints",
  },
];

function getStatus(dustbin) {
  const fill = Number(dustbin.fillLevel ?? 0);
  const status = String(dustbin.status ?? "").toUpperCase();

  if (fill >= 100 || status === "FULL") {
    return { label: "Full", className: "status-full" };
  }

  if (fill >= 80 || status === "WARNING") {
    return { label: "Warning", className: "status-warning" };
  }

  if (status === "IN_USE") {
    return { label: "In Use", className: "status-in-use" };
  }

  return { label: "Empty", className: "status-empty" };
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [dustbins, setDustbins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = getSavedUser() || {};

  const displayName =
    user.name ||
    user.fullName ||
    user.username ||
    user.email ||
    "User";

  const userId =
    user.id ??
    user.userId ??
    user.userID ??
    "N/A";

  const initial =
    String(displayName).trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    let active = true;

    async function fetchDustbins() {
      try {
        const response = await apiRequest("/dustbins");

        if (!active) return;

        if (Array.isArray(response)) {
          setDustbins(response);
        } else if (Array.isArray(response?.data)) {
          setDustbins(response.data);
        } else {
          setDustbins([]);
        }

        setError("");
      } catch (err) {
        if (active) {
          setError(
            err?.message || "Unable to load dustbin information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchDustbins();

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/dustbins");

      if (Array.isArray(response)) {
        setDustbins(response);
      } else if (Array.isArray(response?.data)) {
        setDustbins(response.data);
      } else {
        setDustbins([]);
      }
    } catch (err) {
      setError(
        err?.message || "Unable to refresh dustbin information."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("loggedInUserId");

    navigate("/login", { replace: true });
  };

  const total = dustbins.length;

  const full = dustbins.filter(
    (dustbin) => getStatus(dustbin).label === "Full"
  ).length;

  const warning = dustbins.filter(
    (dustbin) => getStatus(dustbin).label === "Warning"
  ).length;

  const empty = dustbins.filter(
    (dustbin) => getStatus(dustbin).label === "Empty"
  ).length;

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">♻</div>

          <div>
            <h1>Smart Dustbin</h1>
            <p>Management System</p>
          </div>
        </div>

        <div className="dashboard-header-right">
          <div className="dashboard-user-info">
            <div className="dashboard-user-avatar">{initial}</div>

            <div className="dashboard-user-details">
              <strong>{displayName}</strong>
              <span>User ID: {userId}</span>
            </div>
          </div>

          <button
            className="dashboard-refresh-button"
            type="button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <span>↻</span>
            Refresh
          </button>

          <button
            className="dashboard-logout-button"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h2>Welcome back, {displayName}!</h2>
          <p>
            Monitor your dustbins, track waste levels, and keep
            your surroundings clean.
          </p>
        </div>

        <div className="dashboard-live-indicator">
          <span className="dashboard-live-dot" />
          Management Dashboard
        </div>
      </section>

      {error && (
        <div className="dashboard-error" role="alert">
          <div>
            <strong>Unable to load data</strong>
            <p>{error}</p>
          </div>

          <button type="button" onClick={handleRefresh}>
            Try again
          </button>
        </div>
      )}

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Dustbin Overview</h2>
            <p>Current status of your registered dustbins</p>
          </div>

          <span className="dashboard-count-label">
            {loading ? "Loading..." : `${total} dustbins`}
          </span>
        </div>

        <div className="dashboard-stats">
          <article className="dashboard-stat-card stat-total">
            <div className="dashboard-stat-top">
              <span>Total Dustbins</span>
              <span className="dashboard-stat-icon">▤</span>
            </div>
            <strong>{loading ? "—" : total}</strong>
            <p>Registered in the system</p>
            <div className="dashboard-stat-bottom">
              <span className="stat-indicator" />
              All registered units
            </div>
          </article>

          <article className="dashboard-stat-card stat-empty">
            <div className="dashboard-stat-top">
              <span>Empty Dustbins</span>
              <span className="dashboard-stat-icon">✓</span>
            </div>
            <strong>{loading ? "—" : empty}</strong>
            <p>Available capacity</p>
            <div className="dashboard-stat-bottom">
              <span className="stat-indicator" />
              Fill level below 80%
            </div>
          </article>

          <article className="dashboard-stat-card stat-warning">
            <div className="dashboard-stat-top">
              <span>Warning</span>
              <span className="dashboard-stat-icon">!</span>
            </div>
            <strong>{loading ? "—" : warning}</strong>
            <p>Requires attention</p>
            <div className="dashboard-stat-bottom">
              <span className="stat-indicator" />
              Fill level at 80–99%
            </div>
          </article>

          <article className="dashboard-stat-card stat-full">
            <div className="dashboard-stat-top">
              <span>Full Dustbins</span>
              <span className="dashboard-stat-icon">↑</span>
            </div>
            <strong>{loading ? "—" : full}</strong>
            <p>Needs immediate clearing</p>
            <div className="dashboard-stat-bottom">
              <span className="stat-indicator" />
              Fill level at 100%
            </div>
          </article>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access your project features</p>
          </div>
        </div>

        <div className="quick-actions-grid">
          {quickActions.map((action) => (
            <button
              className="dashboard-action-card"
              key={action.title}
              type="button"
              onClick={() => navigate(action.path)}
            >
              <span
                className={`dashboard-action-icon action-${action.color}`}
              >
                {action.icon}
              </span>

              <span className="dashboard-action-content">
                <strong>{action.title}</strong>
                <span>{action.description}</span>
              </span>

              <span className="dashboard-action-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      <section className="dashboard-section dashboard-table-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Dustbins</h2>
            <p>Latest dustbin records available in the system</p>
          </div>

          <button
            className="dashboard-view-all"
            type="button"
            onClick={() => navigate("/my-dustbins")}
          >
            View all →
          </button>
        </div>

        <div className="dustbin-table-container">
          <table className="dustbin-table">
            <thead>
              <tr>
                <th>Dustbin ID</th>
                <th>Location</th>
                <th>Category</th>
                <th>Fill Level</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="dashboard-table-message">
                    <span className="dashboard-spinner" />
                    Loading dustbin records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="dashboard-table-message">
                    Dustbin records could not be loaded.
                  </td>
                </tr>
              ) : dustbins.length === 0 ? (
                <tr>
                  <td colSpan="5" className="dashboard-table-message">
                    <strong>No dustbins found</strong>
                    <span>
                      Register a dustbin to see records here.
                    </span>
                  </td>
                </tr>
              ) : (
                dustbins.slice(0, 5).map((dustbin, index) => {
                  const status = getStatus(dustbin);

                  const fillLevel = Math.min(
                    100,
                    Math.max(0, Number(dustbin.fillLevel ?? 0))
                  );

                  return (
                    <tr
                      key={
                        dustbin.id ??
                        dustbin.dustbinCode ??
                        index
                      }
                    >
                      <td>
                        <span className="dustbin-id">
                          {dustbin.dustbinCode ||
                            dustbin.id ||
                            "N/A"}
                        </span>
                      </td>

                      <td>{dustbin.location || "Not specified"}</td>

                      <td>
                        <span className="dustbin-category">
                          {dustbin.category || "General"}
                        </span>
                      </td>

                      <td>
                        <div className="fill-level-cell">
                          <div className="fill-level-track">
                            <span
                              className={`fill-level-value ${status.className}`}
                              style={{ width: `${fillLevel}%` }}
                            />
                          </div>

                          <span className="fill-level-number">
                            {fillLevel}%
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`dustbin-status ${status.className}`}
                        >
                          <span className="status-dot" />
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="dashboard-table-footer">
          <span>
            Showing {Math.min(dustbins.length, 5)} of {dustbins.length} records
          </span>
          <span>Smart Dustbin Management System</span>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>
          © {new Date().getFullYear()} Smart Dustbin Management System
        </span>
        <span>Cleaner surroundings, smarter waste management.</span>
      </footer>
    </main>
  );
}