import { useEffect, useState } from "react";
import { confirmPayment, createCheckout, fetchPlans } from "./auth.js";
import AuthShell from "./AuthShell.jsx";

export default function PaymentView({ user, onSuccess, onLogout }) {
  const [plans, setPlans] = useState([]);
  const [selected, setSelected] = useState("pro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState(null);
  const [step, setStep] = useState("plans");

  useEffect(() => {
    fetchPlans()
      .then(setPlans)
      .catch(() => setPlans([]));
  }, []);

  async function handleCheckout(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await createCheckout(selected);
      setCheckout(data);
      setStep("pay");
    } catch (err) {
      setError(err.message || "Falha ao iniciar pagamento.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    if (!checkout?.payment_id) return;
    setError("");
    setLoading(true);
    try {
      const updated = await confirmPayment(checkout.payment_id);
      onSuccess(updated);
    } catch (err) {
      setError(err.message || "Falha ao confirmar pagamento.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={step === "plans" ? "Escolha seu plano" : "Finalizar pagamento"}
      subtitle={
        step === "plans"
          ? `Olá, ${user?.name || "usuário"}! Selecione o plano ideal para sua operação comercial.`
          : "Pagamento simulado — em produção, aqui entra Stripe ou Mercado Pago."
      }
      footer={
        <p className="auth-footer">
          <button type="button" className="auth-link" onClick={onLogout}>
            Sair da conta
          </button>
        </p>
      }
    >
      {step === "plans" && (
        <form className="auth-form" onSubmit={handleCheckout}>
          <div className="pay-plans">
            {plans.map((plan) => (
              <label
                key={plan.id}
                className={`pay-plan ${selected === plan.id ? "is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={plan.id}
                  checked={selected === plan.id}
                  onChange={() => setSelected(plan.id)}
                />
                <div className="pay-plan-head">
                  <strong>{plan.name}</strong>
                  <span className="pay-plan-price">
                    R$ {plan.price}
                    <small>/mês</small>
                  </span>
                </div>
                <ul className="pay-plan-features">
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </label>
            ))}
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-btn auth-btn-primary" disabled={loading}>
            {loading ? "Processando…" : "Continuar para pagamento"}
          </button>
        </form>
      )}

      {step === "pay" && checkout && (
        <div className="pay-checkout">
          <div className="pay-summary">
            <div>
              <span className="pay-summary-label">Plano</span>
              <strong>{checkout.plan_name}</strong>
            </div>
            <div>
              <span className="pay-summary-label">Total</span>
              <strong>R$ {checkout.amount}/mês</strong>
            </div>
          </div>

          <div className="pay-card-form">
            <label className="auth-field">
              <span>Nome no cartão</span>
              <input type="text" placeholder="Como no cartão" defaultValue={user?.name || ""} />
            </label>
            <label className="auth-field">
              <span>Número do cartão</span>
              <input type="text" placeholder="0000 0000 0000 0000" defaultValue="4242 4242 4242 4242" />
            </label>
            <div className="pay-card-row">
              <label className="auth-field">
                <span>Validade</span>
                <input type="text" placeholder="MM/AA" defaultValue="12/28" />
              </label>
              <label className="auth-field">
                <span>CVV</span>
                <input type="text" placeholder="123" defaultValue="123" />
              </label>
            </div>
          </div>

          <p className="pay-demo-note">
            Ambiente de demonstração. Clique em confirmar para simular o pagamento aprovado.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <div className="pay-actions">
            <button
              type="button"
              className="auth-btn auth-btn-ghost"
              onClick={() => setStep("plans")}
              disabled={loading}
            >
              Voltar
            </button>
            <button
              type="button"
              className="auth-btn auth-btn-primary"
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? "Confirmando…" : "Confirmar pagamento"}
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
