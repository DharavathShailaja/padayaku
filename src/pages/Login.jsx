import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import "./Pages.css";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await apiRequest("/users/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: emailOrPhone,
          password: password,
        }),
      });

      const user = response.user || response;

      // Save logged-in user
      localStorage.setItem("user", JSON.stringify(user));

      // Role-based navigation
      const role = (user.role || "").toUpperCase();

      if (role === "ADMIN") {
        navigate("/admin-dashboard");
      } else if (role === "DEPARTMENT" || role === "DEPT") {
        navigate("/department-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Invalid email/phone or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* LEFT BRANDING SECTION */}
        <div className="login-brand">

          <div className="brand-icon">
            🗑️
          </div>

          <h1>Smart Dustbin</h1>

          <p>Management System</p>

          <div className="brand-message">
            <h2>Smart Waste Management for a Cleaner Future</h2>

            <p>
              Manage waste efficiently, monitor dustbins, and contribute
              towards a cleaner and greener environment with Smart Dustbin
              Management System.
            </p>
          </div>

          <div className="brand-footer">
            © 2026 Smart Dustbin Management System
          </div>

        </div>

        {/* RIGHT LOGIN SECTION */}
        <div className="login-form-section">

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Login to your account to continue
          </p>

          <form onSubmit={handleLogin}>

            {/* EMAIL OR PHONE */}
            <label htmlFor="emailOrPhone">
              Email or Phone Number
            </label>

            <input
              id="emailOrPhone"
              type="text"
              placeholder="Enter your email or phone"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              required
            />

            {/* PASSWORD */}
            <label htmlFor="password">
              Password
            </label>

            <div className="password-wrapper">

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>

            {/* FORGOT PASSWORD */}
            <div className="forgot-password">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="register-link">
            Don't have an account?{" "}
            <Link to="/register">
              Register Now
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}