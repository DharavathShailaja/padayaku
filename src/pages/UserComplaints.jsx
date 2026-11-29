import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import Navbar from "../components/Navbar.jsx";
import "./Pages.css";

const complaintTypes = [
  "Dustbin Overflow",
  "Dustbin Damaged",
  "Waste Not Collected",
  "Bad Smell",
  "Wrong Location",
  "Other",
];

const initialForm = {
  dustbinCode: "",
  location: "",
  complaintType: "Dustbin Overflow",
  description: "",
};

export default function UserComplaints() {
  const [form, setForm] = useState(initialForm);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch complaint history
  useEffect(() => {
    let active = true;

    async function fetchComplaints() {
      setLoading(true);

      try {
        const data = await apiRequest("/complaints");

        if (!active) return;

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.complaints)
          ? data.complaints
          : [];

        setComplaints(list);
      } catch (err) {
        if (active) {
          setError(
            err.message ||
              "Unable to load complaints."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchComplaints();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Handle form changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Submit complaint
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.dustbinCode.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append(
        "dustbinCode",
        form.dustbinCode.trim()
      );

      // Map frontend values to backend-supported issue types
      let issueType = "Other";

      switch (form.complaintType) {
        case "Dustbin Overflow":
          issueType = "Overflow";
          break;

        case "Dustbin Damaged":
          issueType = "Damaged Dustbin";
          break;

        case "Bad Smell":
          issueType = "Bad Smell";
          break;

        case "Waste Not Collected":
        case "Wrong Location":
        case "Other":
          issueType = "Other";
          break;

        default:
          issueType = "Other";
      }

      formData.append("issueType", issueType);

      // Current backend accepts description but not location separately
      const completeDescription =
        `Location: ${form.location.trim()}\n` +
        `Details: ${form.description.trim()}`;

      formData.append(
        "description",
        completeDescription
      );

      const result = await apiRequest("/complaints", {
        method: "POST",
        body: formData,
      });

      setSuccess(
        result?.message ||
          "Complaint submitted successfully!"
      );

      setForm({ ...initialForm });

      // Refresh history after successful submission
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Complaint submission error:", err);

      setError(
        err.message ||
          "Unable to submit complaint. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Status styles
  function getStatusStyle(status) {
    const value = String(status || "OPEN")
      .toUpperCase()
      .replace(/\s+/g, "_");

    if (value === "RESOLVED" || value === "CLOSED") {
      return {
        ...styles.badge,
        background: "#dcfce7",
        color: "#166534",
      };
    }

    if (value === "IN_PROGRESS") {
      return {
        ...styles.badge,
        background: "#dbeafe",
        color: "#1d4ed8",
      };
    }

    return {
      ...styles.badge,
      background: "#fef3c7",
      color: "#92400e",
    };
  }

  return (
    <>
      <Navbar />

      <main
        className="dashboard-container"
        style={styles.container}
      >
        <h1 style={styles.heading}>
          My Complaints
        </h1>

        <p style={styles.subtitle}>
          Report dustbin problems and track your complaint status.
        </p>

        {/* Complaint form */}
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>
            Submit a Complaint
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              {/* Dustbin code */}
              <div style={styles.field}>
                <label htmlFor="dustbinCode">
                  Dustbin Code *
                </label>

                <input
                  id="dustbinCode"
                  name="dustbinCode"
                  type="text"
                  value={form.dustbinCode}
                  onChange={handleChange}
                  placeholder="Example: BIN001"
                  required
                  style={styles.input}
                />
              </div>

              {/* Location */}
              <div style={styles.field}>
                <label htmlFor="location">
                  Dustbin Location *
                </label>

                <input
                  id="location"
                  name="location"
                  type="text"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter dustbin location"
                  required
                  style={styles.input}
                />
              </div>

              {/* Complaint type */}
              <div style={styles.field}>
                <label htmlFor="complaintType">
                  Complaint Type *
                </label>

                <select
                  id="complaintType"
                  name="complaintType"
                  value={form.complaintType}
                  onChange={handleChange}
                  required
                  style={styles.input}
                >
                  {complaintTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div style={styles.field}>
                <label htmlFor="description">
                  Description *
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the dustbin problem..."
                  rows={4}
                  required
                  style={{
                    ...styles.input,
                    resize: "vertical",
                  }}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <p role="alert" style={styles.error}>
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p role="status" style={styles.success}>
                {success}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              style={{
                ...styles.submitButton,
                opacity: submitting ? 0.7 : 1,
                cursor: submitting
                  ? "not-allowed"
                  : "pointer",
              }}
            >
              {submitting
                ? "Submitting..."
                : "Submit Complaint"}
            </button>
          </form>
        </section>

        {/* Complaint history */}
        <section style={styles.card}>
          <div style={styles.historyHeader}>
            <h2 style={styles.sectionTitle}>
              Complaint History
            </h2>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
              style={{
                ...styles.refreshButton,
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <p>Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <p style={styles.empty}>
              No complaints found. Submit your first complaint.
            </p>
          ) : (
            <div className="table-wrap">
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>
                      Complaint ID
                    </th>

                    <th style={styles.th}>
                      Dustbin Code
                    </th>

                    <th style={styles.th}>
                      Location
                    </th>

                    <th style={styles.th}>
                      Complaint Type
                    </th>

                    <th style={styles.th}>
                      Description
                    </th>

                    <th style={styles.th}>
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((complaint, index) => (
                    <tr key={complaint.id ?? index}>
                      <td style={styles.td}>
                        {complaint.id ?? "N/A"}
                      </td>

                      <td style={styles.td}>
                        {complaint.dustbinCode || "N/A"}
                      </td>

                      <td style={styles.td}>
                        {complaint.location ||
                          extractLocation(
                            complaint.description
                          )}
                      </td>

                      <td style={styles.td}>
                        {complaint.complaintType ||
                          complaint.issueType ||
                          complaint.type ||
                          "N/A"}
                      </td>

                      <td style={styles.td}>
                        {complaint.description || "N/A"}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={getStatusStyle(
                            complaint.status
                          )}
                        >
                          {String(
                            complaint.status || "OPEN"
                          ).replace(/_/g, " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

// Extract location from description if backend has no location column
function extractLocation(description) {
  if (!description) return "N/A";

  const match = String(description).match(
    /Location:\s*(.*)/
  );

  if (match) {
    return match[1].split("\n")[0].trim();
  }

  return "N/A";
}

// Styles
const styles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "28px 20px",
    boxSizing: "border-box",
  },

  heading: {
    marginBottom: "8px",
    color: "#0f172a",
  },

  subtitle: {
    color: "#64748b",
    marginBottom: "24px",
  },

  card: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },

  sectionTitle: {
    marginTop: 0,
    marginBottom: "20px",
    fontSize: "21px",
    color: "#0f172a",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    fontSize: "14px",
    background: "#ffffff",
  },

  submitButton: {
    marginTop: "20px",
    padding: "12px 20px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    fontSize: "15px",
    cursor: "pointer",
  },

  error: {
    color: "#b91c1c",
    background: "#fee2e2",
    padding: "12px",
    borderRadius: "7px",
  },

  success: {
    color: "#166534",
    background: "#dcfce7",
    padding: "12px",
    borderRadius: "7px",
  },

  historyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },

  refreshButton: {
    padding: "9px 15px",
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    borderRadius: "7px",
    cursor: "pointer",
  },

  empty: {
    color: "#64748b",
    padding: "16px 0",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },

  th: {
    padding: "12px",
    background: "#f1f5f9",
    borderBottom: "1px solid #cbd5e1",
  },

  td: {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
    verticalAlign: "top",
  },

  badge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    whiteSpace: "nowrap",
  },
};