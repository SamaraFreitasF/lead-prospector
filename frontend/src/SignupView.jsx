import { useState } from "react";
import { register } from "./auth.js";
import AuthShell from "./AuthShell.jsx";

export default function SignupView({ onSuccess, onLogin, onBack }) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register({ name, email, password, company });
      onSuccess(user);
    } catch (err) {
      setError(err.message || "Falha no cadastro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Criar conta"
      subtitle="Comece a minerar leads no Google Maps em poucos minutos."
      footer={
        <p className="auth-footer">
          Já tem conta?{" "}
          <button type="button" className="auth-link" onClick={onLogin}>
            Entrar
          </button>
          {onBack && (
            <>
              {" · "}
              <button type="button" className="auth-link" onClick={onBack}>
                Voltar
              </button>
            </>
          )}
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Nome completo</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            required
            minLength={2}
            disabled={loading}
          />
        </label>

        <label className="auth-field">
          <span>Empresa</span>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Nome da empresa (opcional)"
            disabled={loading}
          />
        </label>

        <label className="auth-field">
          <span>E-mail</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@empresa.com"
            required
            autoComplete="email"
            disabled={loading}
          />
        </label>

        <label className="auth-field">
          <span>Senha</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            required
            minLength={6}
            autoComplete="new-password"
            disabled={loading}
          />
        </label>

        {error && <div className="auth-error">{error}</div>}

        <button type="submit" className="auth-btn auth-btn-primary" disabled={loading}>
          {loading ? "Criando conta…" : "Criar conta"}
        </button>
      </form>
    </AuthShell>
  );
}
