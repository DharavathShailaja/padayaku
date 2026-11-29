import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import "./Pages.css";

const API_URL = "http://localhost:8082/api";

export default function ComplaintPage() {
  const { dustbinCode } = useParams();
  const fileInputRef = useRef(null);

  const [issueType, setIssueType] = useState("Overflow");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submitComplaint(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    // Dustbin ID check
    if (!dustbinCode || !dustbinCode.trim()) {
      setError("Dustbin ID is missing. Please scan the dustbin QR code.");
      return;
    }

    // Description check
    if (!description.trim()) {
      setError("Please describe the problem.");
      return;
    }

    if (description.trim().length > 1000) {
      setError("Description cannot exceed 1000 characters.");
      return;
    }

    const formData = new FormData();

    formData.append("dustbinCode", dustbinCode.trim());
    formData.append("issueType", issueType);
    formData.append("description", description.trim());

    if (photo) {
      formData.append("photo", photo);
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = { message: responseText };
      }

      if (!response.ok) {
        const backendMessage =
          data.message ||
          data.error ||
          data.detail ||
          responseText ||
          "Unknown backend error";

        throw new Error(
          `Complaint submission failed (${response.status}): ${backendMessage}`
        );
      }

      setMessage(
        data.message || "Complaint submitted successfully!"
      );

      setDescription("");
      setPhoto(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend connection failed. Check Spring Boot and port 8082."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard-container">
      <section className="detection-card">

        <h1>Dustbin Complaint</h1>

        <p className="muted">
          Report a problem with this dustbin.
          Login is not required.
        </p>

        <form onSubmit={submitComplaint}>

          {/* Dustbin ID */}
          <label htmlFor="dustbinCode">
            Dustbin ID
          </label>

          <input
            id="dustbinCode"
            type="text"
            value={dustbinCode || ""}
            readOnly
          />

          <br />
          <br />

          {/* Issue Type */}
          <label htmlFor="issueType">
            Problem Type
          </label>

          <br />

          <select
            id="issueType"
            value={issueType}
            onChange={(e) => setIssueType(e.target.value)}
          >
            <option value="Overflow">Overflow</option>
            <option value="Damaged Dustbin">
              Damaged Dustbin
            </option>
            <option value="Bad Smell">
              Bad Smell
            </option>
            <option value="Other">
              Other
            </option>
          </select>

          <br />
          <br />

          {/* Description */}
          <label htmlFor="description">
            Describe the Problem
          </label>

          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the problem..."
            maxLength={1000}
            required
          />

          <br />
          <br />

          {/* Photo Upload */}
          <label htmlFor="complaint-photo">
            Photo (optional)
          </label>

          <input
            ref={fileInputRef}
            id="complaint-photo"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) =>
              setPhoto(e.target.files?.[0] || null)
            }
          />

          {photo && (
            <p>
              Selected photo: {photo.name}
            </p>
          )}

          {/* Error Message */}
          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {/* Success Message */}
          {message && (
            <p
              role="status"
              style={{ color: "green" }}
            >
              {message}
            </p>
          )}

          {/* Submit Button */}
          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Submitting..."
              : "Submit Complaint"}
          </button>

        </form>
      </section>
    </main>
  );
}