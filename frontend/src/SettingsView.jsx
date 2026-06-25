import { useEffect, useState } from "react";
import {
  changePassword,
  updateProfile,
  updateSettings,
} from "./auth.js";
import { DEFAULT_WA_TEMPLATE, loadWaTemplate, saveWaTemplate } from "./whatsapp.js";

export default function SettingsView({ user, onUserUpdate }) {
  const [name, setName] = useState(user?.name || "");
  const [company, setCompany] = useState(user?.company || "");
  const [defaultRegion, setDefaultRegion] = useState(user?.settings?.default_region || "Itapevi");
  const [defaultSector, setDefaultSector] = useState(user?.settings?.default_sector || "clínicas");
  const [waTemplate, setWaTemplate] = useState(
    user?.settings?.wa_template || loadWaTemplate() || DEFAULT_WA_TEMPLATE,
  );
  const [notifyEmail, setNotifyEmail] = useState(user?.settings?.notify_email ?? true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setCompany(user?.company || "");
    setDefaultRegion(user?.settings?.default_region || "Itapevi");
    setDefaultSector(user?.settings?.default_sector || "clínicas");
    setWaTemplate(user?.settings?.wa_template || loadWaTemplate() || DEFAULT_WA_TEMPLATE);
    setNotifyEmail(user?.settings?.notify_email ?? true);
  }, [user]);

  async function handleProfile(e) {
    e.preventDefault();
    setSaving("profile");
    setError("");
    setMessage("");
    try {
      const updated = await updateProfile({ name, company });
      onUserUpdate(updated);
      setMessage("Perfil atualizado.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving("");
    }
  }

  async function handleSettings(e) {
    e.preventDefault();
    setSaving("settings");
    setError("");
    setMessage("");
    try {
      const updated = await updateSettings({
        default_region: defaultRegion,
        default_sector: defaultSector,
        wa_template: waTemplate,
        notify_email: notifyEmail,
      });
      saveWaTemplate(waTemplate);
      onUserUpdate(updated);
      setMessage("Preferências salvas.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving("");
    }
  }

  async function handlePassword(e) {
    e.preventDefault();
    setSaving("password");
    setError("");
    setMessage("");
    try {
      await changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Senha alterada com sucesso.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving("");
    }
  }

  return (
    <main className="page page-settings" id="settings">
      <section className="page-hero">
        <p className="section-label">// CONTA</p>
        <h1 className="hero-h1">
          Configurações<br />
          <span className="hero-h1-dim">da sua conta.</span>
        </h1>
        <p className="hero-sub">
          Gerencie perfil, preferências de prospecção, template WhatsApp e segurança.
        </p>
      </section>

      {user && (
        <section className="settings-plan-banner">
          <div>
            <span className="settings-plan-label">Plano atual</span>
            <strong>{user.plan_name || "Nenhum"}</strong>
          </div>
          <div>
            <span className="settings-plan-label">Buscas</span>
            <strong>
              {user.searches_limit < 0
                ? `${user.searches_used} (ilimitado)`
                : `${user.searches_used} / ${user.searches_limit}`}
            </strong>
          </div>
          <div>
            <span className="settings-plan-label">Status</span>
            <strong className={user.subscription_active ? "is-active" : ""}>
              {user.subscription_active ? "Ativo" : "Inativo"}
            </strong>
          </div>
        </section>
      )}

      {message && <div className="alert info">{message}</div>}
      {error && <div className="alert error">{error}</div>}

      <div className="settings-grid">
        <section className="settings-panel">
          <h2 className="settings-panel-title">Perfil</h2>
          <form className="settings-form" onSubmit={handleProfile}>
            <label className="settings-field">
              <span>Nome</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="settings-field">
              <span>Empresa</span>
              <input value={company} onChange={(e) => setCompany(e.target.value)} />
            </label>
            <label className="settings-field">
              <span>E-mail</span>
              <input value={user?.email || ""} disabled />
            </label>
            <button type="submit" className="btn-primary settings-save" disabled={saving === "profile"}>
              {saving === "profile" ? "Salvando…" : "Salvar perfil"}
            </button>
          </form>
        </section>

        <section className="settings-panel">
          <h2 className="settings-panel-title">Preferências</h2>
          <form className="settings-form" onSubmit={handleSettings}>
            <label className="settings-field">
              <span>Região padrão</span>
              <input value={defaultRegion} onChange={(e) => setDefaultRegion(e.target.value)} />
            </label>
            <label className="settings-field">
              <span>Setor padrão</span>
              <input value={defaultSector} onChange={(e) => setDefaultSector(e.target.value)} />
            </label>
            <label className="settings-field settings-field-check">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
              />
              <span>Receber alertas por e-mail</span>
            </label>
            <label className="settings-field">
              <span>Template WhatsApp</span>
              <textarea
                rows={6}
                value={waTemplate}
                onChange={(e) => setWaTemplate(e.target.value)}
              />
            </label>
            <button type="submit" className="btn-primary settings-save" disabled={saving === "settings"}>
              {saving === "settings" ? "Salvando…" : "Salvar preferências"}
            </button>
          </form>
        </section>

        <section className="settings-panel">
          <h2 className="settings-panel-title">Segurança</h2>
          <form className="settings-form" onSubmit={handlePassword}>
            <label className="settings-field">
              <span>Senha atual</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </label>
            <label className="settings-field">
              <span>Nova senha</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </label>
            <button type="submit" className="btn-primary settings-save" disabled={saving === "password"}>
              {saving === "password" ? "Alterando…" : "Alterar senha"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
