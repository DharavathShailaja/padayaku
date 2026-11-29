
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { apiRequest } from "../api.js";
import "./Pages.css";

export default function WasteReports() {
  const [dustbins, setDustbins] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/dustbins");
      setDustbins(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load waste reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  async function fetchReports() {
    try {
      const data = await apiRequest("/dustbins");
      setDustbins(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load waste reports.");
    } finally {
      setLoading(false);
    }
  }

  fetchReports();
}, []);

  const highFill = dustbins.filter(
    (d) => Number(d.fillLevel || 0) >= 80
  ).length;

  const totalFill = dustbins.reduce(
    (sum, d) => sum + Number(d.fillLevel || 0),
    0
  );

  const averageFill = dustbins.length
    ? Math.round(totalFill / dustbins.length)
    : 0;

  return (
    <>
      <Navbar />

      <main className="dashboard-container">
        <h1>Waste Reports</h1>
        <p className="muted">
          View waste detection and dustbin fill-level reports.
        </p>

        <button
          onClick={loadReports}
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? "Loading..." : "Refresh Reports"}
        </button>

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        <section className="stats-grid" style={{ marginTop: "24px" }}>
          <article className="stat-card">
            <span>Total Dustbins</span>
            <h2>{loading ? "..." : dustbins.length}</h2>
          </article>

          <article className="stat-card">
            <span>High Fill Level (80%+)</span>
            <h2>{loading ? "..." : highFill}</h2>
          </article>

          <article className="stat-card">
            <span>Average Fill Level</span>
            <h2>{loading ? "..." : `${averageFill}%`}</h2>
          </article>
        </section>

        <h2 style={{ marginTop: "30px" }}>
          Dustbin Fill-Level Report
        </h2>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dustbin Code</th>
                <th>Location</th>
                <th>Category</th>
                <th>Fill Level</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading reports...</td>
                </tr>
              ) : dustbins.length > 0 ? (
                dustbins.map((d) => {
                  const fill = Number(d.fillLevel || 0);

                  return (
                    <tr key={d.id || d.dustbinCode}>
                      <td>{d.dustbinCode}</td>
                      <td>{d.location}</td>
                      <td>{d.category}</td>
                      <td>
                        <div>{fill}%</div>
                        <div
                          style={{
                            height: "7px",
                            background: "#e2e8f0",
                            borderRadius: "5px",
                            marginTop: "6px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${Math.min(100, Math.max(0, fill))}%`,
                              background: fill >= 80 ? "#dc2626" : "#15803d",
                            }}
                          />
                        </div>
                      </td>
                      <td>{d.status || "UNKNOWN"}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5">No reports available yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="muted" style={{ marginTop: "20px" }}>
          Note: Waste detection results will appear here when they are
          saved by the waste-detection backend.
        </p>
      </main>
    </>
  );
}

const buttonStyle = {
  padding: "10px 18px",
  border: "none",
  borderRadius: "7px",
  background: "#15803d",
  color: "#ffffff",
  cursor: "pointer",
};
