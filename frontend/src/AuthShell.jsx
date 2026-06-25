import "./auth.css";

export default function AuthShell({ children, title, subtitle, footer }) {
  return (
    <div className="auth-shell">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-grid" />
      </div>

      <div className="auth-card">
        <a href="#" className="auth-brand" onClick={(e) => e.preventDefault()}>
          <span className="auth-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 14 14" fill="none">
              <path d="M2 11V3h2.2l2.8 5V3H9v8H7.1L4.2 6.2V11H2z" fill="currentColor" />
            </svg>
          </span>
          Hawk <em>Prospect</em>
        </a>

        <h1 className="auth-title">{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}

        {children}

        {footer}
      </div>
    </div>
  );
}
