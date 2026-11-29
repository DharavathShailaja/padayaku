import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("USER");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
    adminId: "",
    departmentName: "",
    headName: "",
    zone: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setShowConfirm(false);

    setForm({
      name: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirmPassword: "",
      adminId: "",
      departmentName: "",
      headName: "",
      zone: ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (role === "ADMIN" && !form.adminId.trim()) {
      setError("Please enter your Admin ID.");
      return;
    }

    if (
      role === "DEPARTMENT" &&
      (!form.departmentName.trim() ||
        !form.headName.trim() ||
        !form.zone.trim())
    ) {
      setError("Please complete all department details.");
      return;
    }

    const payload = {
      name:
        role === "DEPARTMENT"
          ? form.headName.trim()
          : form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role,
      address: role === "USER" ? form.address.trim() : null,
      adminId: role === "ADMIN" ? form.adminId.trim() : null,
      departmentName:
        role === "DEPARTMENT" ? form.departmentName.trim() : null,
      headName:
        role === "DEPARTMENT" ? form.headName.trim() : null,
      zone: role === "DEPARTMENT" ? form.zone.trim() : null
    };

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8082/api/users/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login", {
          state: { email: form.email.trim() }
        });
      }, 1200);
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        "Cannot connect to server. Please start your Spring Boot backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-brand">
          <div className="register-brand-icon">♻</div>
          <h1>SmartBin</h1>
          <p>Smart Dustbin Management System</p>

          <div className="register-brand-message">
            <h2>Join Us for a Cleaner Tomorrow</h2>
            <p>
              Smart waste management starts with you. Create your
              account and help build a cleaner environment.
            </p>
          </div>

          <div className="register-brand-footer">
            Smart Technology · Clean Environment
          </div>
        </div>

        <div className="register-form-section">
          <h2>Create Account</h2>
          <p className="register-subtitle">
            Choose your account type to get started.
          </p>

          <div className="role-selector">
            {[
              { label: "User", value: "USER" },
              { label: "Admin", value: "ADMIN" },
              { label: "Department", value: "DEPARTMENT" }
            ].map((item) => (
              <button
                type="button"
                key={item.value}
                className={
                  role === item.value
                    ? "role-option active"
                    : "role-option"
                }
                onClick={() => handleRoleChange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {role === "USER" && (
              <>
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="address">Address</label>
                <input
                  id="address"
                  name="address"
                  placeholder="Enter your address"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            {role === "ADMIN" && (
              <>
                <label htmlFor="name">Admin Name</label>
                <input
                  id="name"
                  name="name"
                  placeholder="Enter admin name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="adminId">Admin ID</label>
                <input
                  id="adminId"
                  name="adminId"
                  placeholder="Enter your authorized Admin ID"
                  value={form.adminId}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            {role === "DEPARTMENT" && (
              <>
                <label htmlFor="departmentName">Department Name</label>
                <input
                  id="departmentName"
                  name="departmentName"
                  placeholder="Enter department name"
                  value={form.departmentName}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="headName">Department Head</label>
                <input
                  id="headName"
                  name="headName"
                  placeholder="Enter department head name"
                  value={form.headName}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="zone">Zone / Area</label>
                <input
                  id="zone"
                  name="zone"
                  placeholder="Enter assigned zone"
                  value={form.zone}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter department email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <label htmlFor="password">Password</label>
            <div className="register-password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password (minimum 8 characters)"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="register-password-wrapper">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <div className="register-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="register-success" role="status">
                {success}
              </div>
            )}

            <button
              className="register-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="register-login-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;