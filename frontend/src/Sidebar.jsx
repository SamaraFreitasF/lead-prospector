import { useState } from "react";
import {
  IconChevronLeft,
  IconDashboard,
  IconHeart,
  IconHistory,
  IconLogout,
  IconSearch,
  IconSliders,
} from "./icons.jsx";
import { logout } from "./session.js";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: IconDashboard },
  { id: "prospeccao", label: "Prospecção", icon: IconSearch },
  { id: "potenciais", label: "Potenciais", icon: IconHeart, badge: true },
  { id: "settings", label: "Configurações", icon: IconSliders },
  { id: "historico", label: "Histórico", icon: IconHistory, disabled: true },
];

export default function Sidebar({
  view,
  onNavigate,
  potenciaisCount = 0,
  open,
  onClose,
  onLogout,
}) {
  const [confirmLogout, setConfirmLogout] = useState(false);

  function handleConfirmLogout() {
    setConfirmLogout(false);
    if (onLogout) onLogout();
    else logout();
  }

  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`hawk-sidebar ${open ? "is-open" : ""}`}
        aria-label="Menu lateral"
        aria-hidden={!open}
      >
        <div className="sidebar-head">
          <p className="sidebar-nav-label">// MENU</p>
          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Fechar menu lateral"
          >
            <IconChevronLeft className="sidebar-close-icon" />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon, badge, disabled }) => {
            const isActive = view === id;
            const count = id === "potenciais" ? potenciaisCount : 0;

            if (disabled) {
              return (
                <span key={id} className="sidebar-link is-disabled" title="Em breve">
                  <Icon className="sidebar-link-icon" />
                  <span>{label}</span>
                </span>
              );
            }

            return (
              <button
                key={id}
                type="button"
                className={`sidebar-link ${isActive ? "is-active" : ""}`}
                onClick={() => {
                  onNavigate(id);
                  if (window.innerWidth < 768) onClose?.();
                }}
              >
                <Icon className="sidebar-link-icon" />
                <span>{label}</span>
                {badge && count > 0 && (
                  <span className="sidebar-link-badge">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-footer-label">Pipeline</p>
          <p className="sidebar-footer-stat">
            <strong>{potenciaisCount}</strong> potenciais salvos
          </p>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={() => setConfirmLogout(true)}
        >
          <IconLogout className="sidebar-logout-icon" />
          <span>Sair</span>
        </button>
      </aside>

      {confirmLogout && (
        <div
          className="confirm-modal-overlay"
          onClick={() => setConfirmLogout(false)}
          role="presentation"
        >
          <div
            className="confirm-modal"
            role="dialog"
            aria-labelledby="confirm-logout-title"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="confirm-modal-label">// CONFIRMAÇÃO</p>
            <h2 id="confirm-logout-title" className="confirm-modal-title">
              Deseja realmente sair?
            </h2>
            <p className="confirm-modal-text">
              Sua sessão será encerrada e você precisará entrar novamente.
            </p>
            <div className="confirm-modal-actions">
              <button
                type="button"
                className="btn-ghost confirm-modal-btn"
                onClick={() => setConfirmLogout(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-danger confirm-modal-btn"
                onClick={handleConfirmLogout}
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
