import { useState } from "react";
import { login } from "./auth.js";
import AuthShell from "./AuthShell.jsx";

export default function LoginView({ onSuccess, onSignup, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login({ email, password });
      onSuccess(user);
    } catch (err) {
      setError(err.message || "Falha no login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Entrar na plataforma"
      subtitle="Acesse sua conta Hawk Prospect para continuar a prospecção."
      footer={
        <p className="auth-footer">
          Não tem conta?{" "}
          <button type="button" className="auth-link" onClick={onSignup}>
            Criar conta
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
            placeholder="••••••••"
            required
            autoComplete="current-password"
            disabled={loading}
          />
        </label>

        {error && <div className="auth-error">{error}</div>}

        <button type="submit" className="auth-btn auth-btn-primary" disabled={loading}>
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
