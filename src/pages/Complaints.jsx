import { useEffect, useState } from "react";
import "./Complaints.css";

const API_URL = "http://localhost:8082/api/complaints";

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadComplaints() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      const responseText = await response.text();

      let data = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = { message: responseText };
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Unable to load complaints (${response.status}).`
        );
      }

      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend connect avvaledu. Spring Boot running lo undho check cheyyi."
          : err.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function fetchComplaints() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL);
        const responseText = await response.text();

        let data = {};

        if (responseText) {
          try {
            data = JSON.parse(responseText);
          } catch {
            data = { message: responseText };
          }
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              data.error ||
              `Unable to load complaints (${response.status}).`
          );
        }

        if (isMounted) {
          setComplaints(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message === "Failed to fetch"
              ? "Backend connect avvaledu. Spring Boot running lo undho check cheyyi."
              : err.message || "Unable to load complaints."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchComplaints();

    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusClass = (status) => {
    switch ((status || "").toUpperCase()) {
      case "OPEN":
        return "complaint-status-open";
      case "RESOLVED":
        return "complaint-status-resolved";
      case "IN_PROGRESS":
        return "complaint-status-progress";
      case "CLOSED":
        return "complaint-status-closed";
      default:
        return "complaint-status-default";
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString();
  };

  return (
    <div className="complaints-page">
      <header className="complaints-header">
        <div>
          <span className="complaints-eyebrow">
            SMART DUSTBIN MANAGEMENT
          </span>

          <h1>Complaints Management</h1>

          <p>
            Monitor and manage complaints submitted about dustbins.
          </p>
        </div>

        <button
          type="button"
          className="complaints-refresh-button"
          onClick={loadComplaints}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </header>

      <section className="complaints-summary">
        <div className="complaints-summary-icon">☰</div>

        <div>
          <p>Total Complaints</p>
          <h2>{loading ? "—" : complaints.length}</h2>
          <span>Complaints recorded in the database</span>
        </div>
      </section>

      {error && (
        <div className="complaints-error" role="alert">
          <div>
            <strong>Unable to load complaints</strong>
            <p>{error}</p>
            <small>
              If you see 401 or 403, check Spring Security
              authorization for the complaints API.
            </small>
          </div>

          <button type="button" onClick={loadComplaints}>
            Try Again
          </button>
        </div>
      )}

      <section className="complaints-table-section">
        <div className="complaints-section-heading">
          <div>
            <h2>All Complaints</h2>
            <p>Review complaint details and current status.</p>
          </div>

          <span className="complaints-count">
            {loading ? "Loading..." : `${complaints.length} records`}
          </span>
        </div>

        {loading ? (
          <div className="complaints-message">
            <div className="complaints-spinner" />
            <p>Loading complaints...</p>
          </div>
        ) : !error && complaints.length === 0 ? (
          <div className="complaints-message">
            <div className="complaints-empty-icon">☑</div>
            <h3>No complaints found</h3>
            <p>
              Complaints submitted by users will appear here.
            </p>
          </div>
        ) : !error ? (
          <div className="complaints-table-wrapper">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Dustbin Code</th>
                  <th>Issue Type</th>
                  <th>Description</th>
                  <th>Photo</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint, index) => (
                  <tr key={complaint.id ?? index}>
                    <td className="complaint-id">
                      {complaint.id ?? "—"}
                    </td>

                    <td className="complaint-dustbin-code">
                      {complaint.dustbinCode || "—"}
                    </td>

                    <td>{complaint.issueType || "—"}</td>

                    <td className="complaint-description">
                      {complaint.description || "No description"}
                    </td>

                    <td>
                      {complaint.photoFileName ? (
                        <span
                          className="complaint-photo-name"
                          title={complaint.photoFileName}
                        >
                          ▧ {complaint.photoFileName}
                        </span>
                      ) : (
                        <span className="complaint-no-photo">
                          No photo
                        </span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`complaint-status ${getStatusClass(
                          complaint.status
                        )}`}
                      >
                        {complaint.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td className="complaint-date">
                      {formatDate(complaint.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}