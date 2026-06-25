import { IconMenu } from "./icons.jsx";

export default function Navbar({
  view,
  onNavigate,
  potenciaisCount = 0,
  sidebarOpen,
  onToggleSidebar,
  user,
}) {
  return (
    <nav className="hawk-nav" aria-label="Principal">
      <div className="hawk-nav-inner">
        <div className="hawk-nav-left">
          <button
            type="button"
            className="hawk-nav-menu"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
            aria-expanded={sidebarOpen}
          >
            <IconMenu className="hawk-nav-menu-icon" />
          </button>
        </div>

        <div className="hawk-nav-center">
          <div className="hawk-nav-pills" role="tablist" aria-label="Seções">
            <button
              type="button"
              role="tab"
              aria-selected={view === "dashboard"}
              className={`hawk-nav-pill ${view === "dashboard" ? "is-active" : ""}`}
              onClick={() => onNavigate("dashboard")}
            >
              Dashboard
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === "prospeccao"}
              className={`hawk-nav-pill ${view === "prospeccao" ? "is-active" : ""}`}
              onClick={() => onNavigate("prospeccao")}
            >
              Prospecção
            </button>

            <span
              className="hawk-nav-pill is-disabled"
              role="tab"
              aria-selected={false}
              aria-disabled="true"
              title="Em breve"
            >
              Histórico
            </span>

            <button
              type="button"
              role="tab"
              aria-selected={view === "potenciais"}
              className={`hawk-nav-pill ${view === "potenciais" ? "is-active" : ""}`}
              onClick={() => onNavigate("potenciais")}
            >
              Potenciais
              {potenciaisCount > 0 && (
                <span className="hawk-nav-pill-badge" aria-label={`${potenciaisCount} favoritos`}>
                  {potenciaisCount}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === "settings"}
              className={`hawk-nav-pill ${view === "settings" ? "is-active" : ""}`}
              onClick={() => onNavigate("settings")}
            >
              Conta
            </button>
          </div>
        </div>

        <div className="hawk-nav-right">
          {user && (
            <div className="hawk-nav-user">
              <span className="hawk-nav-user-name">{user.name}</span>
              {user.plan_name && (
                <span className="hawk-nav-plan">{user.plan_name}</span>
              )}
            </div>
          )}
          <span className="hawk-nav-badge">Minerador</span>
        </div>
      </div>
    </nav>
  );
}
