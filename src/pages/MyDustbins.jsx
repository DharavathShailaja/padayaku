
import { useEffect, useState } from "react";
import { apiRequest, getSavedUser } from "../api.js";
import QRCodeDisplay from "../components/QRCodeDisplay.jsx";
import "./MyDustbins.css";

export default function MyDustbins() {
  const user = getSavedUser();

  const [dustbins, setDustbins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");

  const [form, setForm] = useState({
    dustbinCode: "",
    location: "",
    category: "GENERAL",
    latitude: "",
    longitude: "",
  });

  // FETCH DUSTBINS
  async function refreshDustbins() {
    if (!user?.id) {
      setError("User details not found. Please login again.");
      setDustbins([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(`/dustbins/my/${user.id}`);
      setDustbins(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load your dustbins.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchDustbins() {
      if (!user?.id) {
        setError("User details not found. Please login again.");
        setDustbins([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await apiRequest(`/dustbins/my/${user.id}`);

        if (active) {
          setDustbins(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load your dustbins.");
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
  }, [user?.id]);

  // FORM CHANGE
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // REGISTER DUSTBIN
  async function handleRegister(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.dustbinCode.trim() || !form.location.trim()) {
      setError("Please enter the dustbin code and location.");
      return;
    }

    if (!user?.id) {
      setError("User details not found. Please login again.");
      return;
    }

    const payload = {
      dustbinCode: form.dustbinCode.trim(),
      location: form.location.trim(),
      category: form.category,
      userId: Number(user.id),
      latitude: form.latitude.trim()
        ? Number(form.latitude)
        : null,
      longitude: form.longitude.trim()
        ? Number(form.longitude)
        : null,
    };

    setSaving(true);

    try {
      const result = await apiRequest("/dustbins/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(
        result.message || "Dustbin registered successfully!"
      );

      setForm({
        dustbinCode: "",
        location: "",
        category: "GENERAL",
        latitude: "",
        longitude: "",
      });

      await refreshDustbins();
    } catch (err) {
      setError(err.message || "Dustbin registration failed.");
    } finally {
      setSaving(false);
    }
  }

  // DELETE DUSTBIN
  async function handleDelete(dustbinCode) {
    if (!window.confirm(`Delete dustbin ${dustbinCode}?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(
        `/dustbins/${encodeURIComponent(dustbinCode)}`,
        { method: "DELETE" }
      );

      setSuccess(
        result.message || "Dustbin deleted successfully."
      );

      await refreshDustbins();
    } catch (err) {
      setError(err.message || "Could not delete dustbin.");
    }
  }

  // UPDATE FILL LEVEL
  async function handleFillLevel(dustbinCode) {
    const input = window.prompt(
      "Enter fill level from 0 to 100:"
    );

    if (input === null) return;

    const fillLevel = Number(input);

    if (
      input.trim() === "" ||
      !Number.isInteger(fillLevel) ||
      fillLevel < 0 ||
      fillLevel > 100
    ) {
      setError("Enter a whole number between 0 and 100.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(
        `/dustbins/${encodeURIComponent(dustbinCode)}/fill-level`,
        {
          method: "PATCH",
          body: JSON.stringify({ fillLevel }),
        }
      );

      setSuccess(
        result.message || "Fill level updated successfully."
      );

      await refreshDustbins();
    } catch (err) {
      setError(err.message || "Could not update fill level.");
    }
  }

  // GET FILL LEVEL
  function getFillLevel(dustbin) {
    const level = Number(dustbin.fillLevel ?? 0);
    return Math.max(0, Math.min(100, level));
  }

  // GET STATUS
  function getStatus(dustbin) {
    const level = getFillLevel(dustbin);

    if (level >= 100) return "FULL";
    if (level >= 80) return "WARNING";
    if (level <= 0) return "EMPTY";

    return dustbin.status || "IN_USE";
  }

  // SEARCH AND FILTER
  const filteredDustbins = dustbins.filter((dustbin) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch = [
      dustbin.dustbinCode,
      dustbin.location,
      dustbin.category,
      dustbin.status,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(searchText)
    );

    const matchesStatus =
      filterStatus === "ALL" ||
      getStatus(dustbin) === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // DASHBOARD STATISTICS
  const totalDustbins = dustbins.length;

  const emptyDustbins = dustbins.filter(
    (dustbin) => getFillLevel(dustbin) === 0
  ).length;

  const warningDustbins = dustbins.filter(
    (dustbin) =>
      getFillLevel(dustbin) >= 80 &&
      getFillLevel(dustbin) < 100
  ).length;

  const fullDustbins = dustbins.filter(
    (dustbin) => getFillLevel(dustbin) >= 100
  ).length;

  // QR CODE PREVIEW
  const previewDustbin = {
    id: form.dustbinCode.trim() || "new-dustbin",
    dustbinCode: form.dustbinCode.trim(),
    location: form.location.trim(),
  };

  return (
    <div className="my-dustbins-page">

      {/* PAGE HEADING */}
      <div className="dustbins-page-heading">
        <div>
          <p className="dustbins-eyebrow">
            SMART WASTE MANAGEMENT
          </p>

          <h1>My Dustbins</h1>

          <p className="dustbins-subtitle">
            Register, monitor and manage your dustbins.
          </p>
        </div>

        <button
          type="button"
          className="dustbins-refresh-btn"
          onClick={refreshDustbins}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="dustbins-alert dustbins-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            ×
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="dustbins-alert dustbins-success" role="status">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            ×
          </button>
        </div>
      )}

      {/* DASHBOARD STATISTICS */}
      <div className="dustbins-stats-grid">

        <div className="dustbins-stat-card">
          <span className="dustbins-stat-icon">♻</span>
          <div>
            <p>Total Dustbins</p>
            <h2>{totalDustbins}</h2>
          </div>
        </div>

        <div className="dustbins-stat-card">
          <span className="dustbins-stat-icon">✓</span>
          <div>
            <p>Empty</p>
            <h2>{emptyDustbins}</h2>
          </div>
        </div>

        <div className="dustbins-stat-card">
          <span className="dustbins-stat-icon">⚠</span>
          <div>
            <p>Warning</p>
            <h2>{warningDustbins}</h2>
          </div>
        </div>

        <div className="dustbins-stat-card">
          <span className="dustbins-stat-icon">!</span>
          <div>
            <p>Full</p>
            <h2>{fullDustbins}</h2>
          </div>
        </div>

      </div>

      {/* REGISTER NEW DUSTBIN */}
      <section className="dustbins-panel">

        <div className="dustbins-panel-heading">
          <div>
            <h2>Register New Dustbin</h2>
            <p>Add a dustbin to your dashboard.</p>
          </div>
        </div>

        <div className="register-qr-layout">

          {/* REGISTRATION FORM */}
          <div className="register-form-side">

            <form
              onSubmit={handleRegister}
              className="dustbins-form"
            >

              <div className="dustbins-form-group">
                <label htmlFor="dustbinCode">
                  Dustbin Code *
                </label>

                <input
                  id="dustbinCode"
                  name="dustbinCode"
                  value={form.dustbinCode}
                  onChange={handleChange}
                  placeholder="Example: BIN001"
                  required
                />
              </div>

              <div className="dustbins-form-group">
                <label htmlFor="location">
                  Location *
                </label>

                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Example: College Block A"
                  required
                />
              </div>

              <div className="dustbins-form-group">
                <label htmlFor="category">
                  Waste Category
                </label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="GENERAL">General</option>
                  <option value="PLASTIC">Plastic</option>
                  <option value="PAPER">Paper</option>
                  <option value="METAL">Metal</option>
                  <option value="MIXED">Mixed Waste</option>
                  <option value="RECYCLABLE">Recyclable</option>
                </select>
              </div>

              <div className="dustbins-form-group">
                <label htmlFor="latitude">
                  Latitude (Optional)
                </label>

                <input
                  id="latitude"
                  name="latitude"
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={handleChange}
                  placeholder="17.3850"
                />
              </div>

              <div className="dustbins-form-group">
                <label htmlFor="longitude">
                  Longitude (Optional)
                </label>

                <input
                  id="longitude"
                  name="longitude"
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={handleChange}
                  placeholder="78.4867"
                />
              </div>

              <div className="dustbins-form-actions">
                <button
                  type="submit"
                  className="dustbins-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Registering..."
                    : "Register Dustbin"}
                </button>
              </div>

            </form>
          </div>

          {/* QR CODE PREVIEW */}
          <div className="register-qr-side">

            <h3>Dustbin QR Code Preview</h3>

            {form.dustbinCode.trim() ? (
              <QRCodeDisplay dustbin={previewDustbin} />
            ) : (
              <p>
                Enter a Dustbin Code to preview its QR code.
              </p>
            )}

          </div>
        </div>
      </section>

      {/* DUSTBIN LIST */}
      <section className="dustbins-panel">

        <div className="dustbins-panel-heading dustbins-list-heading">

          <div>
            <h2>Dustbin List</h2>
            <p>
              {filteredDustbins.length} dustbin(s) found
            </p>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="dustbins-filters">

            <input
              type="search"
              aria-label="Search dustbins"
              placeholder="Search code or location..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              aria-label="Filter by status"
              value={filterStatus}
              onChange={(event) =>
                setFilterStatus(event.target.value)
              }
            >
              <option value="ALL">All Statuses</option>
              <option value="EMPTY">Empty</option>
              <option value="IN_USE">In Use</option>
              <option value="WARNING">Warning</option>
              <option value="FULL">Full</option>
            </select>

          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="dustbins-empty-state">
            Loading dustbins...
          </div>
        ) : filteredDustbins.length === 0 ? (

          /* EMPTY STATE */
          <div className="dustbins-empty-state">
            <span>♻</span>
            <h3>No dustbins found</h3>
            <p>
              Register a dustbin or change your search filters.
            </p>
          </div>

        ) : (

          /* DUSTBIN TABLE */
          <div className="dustbins-table-wrapper">

            <table className="dustbins-table">

              <thead>
                <tr>
                  <th>Dustbin</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Fill Level</th>
                  <th>Status</th>
                  <th>QR Code</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDustbins.map((dustbin) => {
                  const fill = getFillLevel(dustbin);
                  const status = getStatus(dustbin);

                  return (
                    <tr
                      key={dustbin.id ?? dustbin.dustbinCode}
                    >

                      <td>
                        <strong>{dustbin.dustbinCode}</strong>
                      </td>

                      <td>{dustbin.location}</td>

                      <td>
                        <span className="dustbins-category">
                          {dustbin.category || "GENERAL"}
                        </span>
                      </td>

                      <td>
                        <div className="dustbins-fill-cell">

                          <div className="dustbins-progress-track">
                            <div
                              className={`dustbins-progress-fill ${
                                fill >= 80 ? "is-warning" : ""
                              }`}
                              style={{ width: `${fill}%` }}
                            />
                          </div>

                          <span>{fill}%</span>

                        </div>
                      </td>

                      <td>
                        <span
                          className={`dustbins-status status-${status.toLowerCase()}`}
                        >
                          {status.replace("_", " ")}
                        </span>
                      </td>

                      <td>
                        <QRCodeDisplay dustbin={dustbin} />
                      </td>

                      <td>
                        <div className="dustbins-action-buttons">

                          <button
                            type="button"
                            className="dustbins-edit-btn"
                            onClick={() =>
                              handleFillLevel(dustbin.dustbinCode)
                            }
                          >
                            Update Fill
                          </button>

                          <button
                            type="button"
                            className="dustbins-delete-btn"
                            onClick={() =>
                              handleDelete(dustbin.dustbinCode)
                            }
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </div>
  );
}
