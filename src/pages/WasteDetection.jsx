
import { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import "./Pages.css";

export default function WasteDetection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleFileChange(e) {
    const selectedFile = e.target.files?.[0] || null;

    setFile(selectedFile);
    setResult(null);
    setError("");

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setFile(null);
        setPreview("");
        setError("Please select a valid image file.");
        return;
      }

      setPreview(URL.createObjectURL(selectedFile));
    } else {
      setPreview("");
    }
  }

  async function analyze(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8082/api/waste-detection/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Request failed with status ${response.status}`
        );
      }

      setResult(data);
    } catch (err) {
      console.error("Waste detection error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Backend connect avvatledu. Eclipse lo Spring Boot running lo undo check cheyyi."
          : err.message || "Waste analysis failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="dashboard-container">
        <h1>Waste Detection</h1>

        <p className="muted">
          Upload or capture a dustbin photo for analysis.
        </p>

        <form className="detection-card" onSubmit={analyze}>
          <label htmlFor="waste-image">Choose dustbin image</label>

          <input
            id="waste-image"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
          />

          {file && (
            <div className="selected-image">
              <p>
                <strong>Selected:</strong> {file.name}
              </p>

              {preview && (
                <img
                  src={preview}
                  alt="Selected dustbin"
                  style={{
                    display: "block",
                    width: "100%",
                    maxWidth: "400px",
                    maxHeight: "300px",
                    objectFit: "contain",
                    marginTop: "12px",
                    borderRadius: "12px",
                  }}
                />
              )}
            </div>
          )}

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Analyze Waste"}
          </button>
        </form>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {result && (
          <section className="stat-card result-card">
            <h2>Analysis Result</h2>

            <p>{result.message}</p>

            {result.supportedMaterials && (
              <div>
                <h3>Supported Materials</h3>

                <ul>
                  {result.supportedMaterials.map((material) => (
                    <li key={material}>{material}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.aiDetectionConnected === false && (
              <p className="muted">
               
              </p>
            )}
          </section>
        )}
      </main>
    </>
  );
}
