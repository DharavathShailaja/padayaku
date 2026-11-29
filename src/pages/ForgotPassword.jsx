import { useState } from "react";
import { Link } from "react-router-dom";
import "./Pages.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8082/api/users/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to send reset OTP."
        );
      }

      setSuccess(true);
      setMessage(
        data.message || "OTP sent successfully to your registered email."
      );
    } catch (error) {
      setSuccess(false);
      setMessage(
        error.message ||
          "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">

        {/* Left Section */}
        <aside className="login-brand">
          <div className="brand-icon">♻</div>

          <h1>Smart Dustbin</h1>
          <p>Management System</p>

          <div className="brand-message">
            <h2>Forgot Your Password?</h2>

            <p>
              Don't worry! Enter your registered email address
              to reset your password and get back to your account.
            </p>
          </div>

          <div className="brand-footer">
            © 2026 Smart Dustbin Management System
          </div>
        </aside>

        {/* Right Section */}
        <section className="login-form-section">

          <h2>Reset Password</h2>

          <p className="login-subtitle">
            Enter your registered email address
          </p>

          <form onSubmit={handleSubmit}>

            <label htmlFor="reset-email">
              Registered Email
            </label>

            <input
              id="reset-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMessage("");
                setSuccess(false);
              }}
              required
            />

            {message && (
              <p
                className={success ? "login-success" : "login-error"}
              >
                {message}
              </p>
            )}

            <button
              className="login-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset OTP"}
            </button>

          </form>

          <p className="register-link">
            Remember your password?{" "}
            <Link to="/login">
              Back to Login
            </Link>
          </p>

        </section>

      </section>
    </main>
  );
}