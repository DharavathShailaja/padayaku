
import { useState } from "react";
import { registerDustbin } from "../services/dustbinService";

function DustbinForm({ onRegistered }) {
  const [formData, setFormData] = useState({
    dustbinCode: "",
    location: "",
    category: "Plastic",
    userId: "",
    latitude: "",
    longitude: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = {
        dustbinCode: formData.dustbinCode.trim(),
        location: formData.location.trim(),
        category: formData.category,
        userId: Number(formData.userId),
        latitude: formData.latitude === ""
          ? null
          : Number(formData.latitude),
        longitude: formData.longitude === ""
          ? null
          : Number(formData.longitude)
      };

      if (!data.dustbinCode || !data.location || !data.userId) {
        throw new Error("Please fill in all required fields.");
      }

      if (!Number.isInteger(data.userId) || data.userId <= 0) {
        throw new Error("Enter a valid existing User ID.");
      }

      await registerDustbin(data);

      setMessage("Dustbin registered successfully!");

      setFormData({
        dustbinCode: "",
        location: "",
        category: "Plastic",
        userId: "",
        latitude: "",
        longitude: ""
      });

      if (onRegistered) {
        await onRegistered();
      }
    } catch (err) {
      setError(err.message || "Unable to register dustbin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="form-section">
      <h2>Register New Dustbin</h2>
      <p className="form-description">
        Add a dustbin to the monitoring dashboard.
      </p>

      <form className="dustbin-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Dustbin Code *
            <input
              name="dustbinCode"
              value={formData.dustbinCode}
              onChange={handleChange}
              placeholder="BIN001"
              required
            />
          </label>

          <label>
            Location *
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Hyderabad"
              required
            />
          </label>

          <label>
            Waste Category *
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="Plastic">Plastic</option>
              <option value="Paper">Paper</option>
              <option value="Metal">Metal</option>
              <option value="Mixed Waste">Mixed Waste</option>
            </select>
          </label>

          <label>
            Existing User ID *
            <input
              name="userId"
              type="number"
              min="1"
              value={formData.userId}
              onChange={handleChange}
              placeholder="Enter database User ID"
              required
            />
          </label>

          <label>
            Latitude (optional)
            <input
              name="latitude"
              type="number"
              step="any"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="17.3850"
            />
          </label>

          <label>
            Longitude (optional)
            <input
              name="longitude"
              type="number"
              step="any"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="78.4867"
            />
          </label>
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Registering..." : "Register Dustbin"}
        </button>
      </form>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

export default DustbinForm;
