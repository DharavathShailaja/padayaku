export default function AuthLayout({ children, page }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <aside className={`brand-panel ${page === "register" ? "brand-dark" : ""}`}>
          <a className="brand-logo" href="/login">
            <span className="brand-icon">♻</span>
            <span>SmartBin</span>
          </a>

          <h2>
            {page === "register"
              ? "Join us in building a cleaner future"
              : "Smarter waste management for a cleaner tomorrow"}
          </h2>

          <p>
            {page === "register"
              ? "Register now and become part of smart waste management."
              : "Manage your dustbins, track waste and help keep your surroundings clean."}
          </p>

          <div className="feature-list">
            <div className="feature">
              <span>♧</span>
              <div>
                <strong>Clean environment</strong>
                <small>Help keep our city green</small>
              </div>
            </div>
            <div className="feature">
              <span>◉</span>
              <div>
                <strong>Smart monitoring</strong>
                <small>Track bins and fill levels</small>
              </div>
            </div>
            <div className="feature">
              <span>♧</span>
              <div>
                <strong>Better tomorrow</strong>
                <small>Small steps, big impact</small>
              </div>
            </div>
          </div>

          <div className="eco-art" aria-hidden="true">
            <div className="eco-sun" />
            <div className="eco-bin">
              <div className="eco-lid" />
              <span>♻</span>
            </div>
            <div className="eco-leaf leaf-left" />
            <div className="eco-leaf leaf-right" />
          </div>

          <div className="brand-footer">Together for a cleaner planet 🌱</div>
        </aside>

        <section className="form-panel">{children}</section>
      </section>

      <p className="page-caption">
        ♻ SmartBin <span>•</span> Smarter waste, cleaner future
      </p>
    </main>
  );
}