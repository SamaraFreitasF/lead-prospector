import { useEffect, useState } from "react";

const STEPS = [
  "Conectando ao Google Maps",
  "Coletando fichas das empresas",
  "Organizando contatos e avaliações",
];

export default function LoadingBanner({ setor, regiao }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((i) => (i + 1) % STEPS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="status-card" role="status" aria-live="polite" aria-busy="true">
      <div className="status-card-glow" aria-hidden="true" />

      <div className="status-card-body">
        <div className="status-card-icon" aria-hidden="true">
          <span className="status-spinner" />
        </div>

        <div className="status-card-content">
          <p className="status-card-label">// COLETA EM ANDAMENTO</p>
          <p className="status-card-title">Minerando empresas no Google Maps</p>
          <p className="status-card-meta">
            <span>{setor}</span>
            <span className="status-card-dot">·</span>
            <span>{regiao}</span>
          </p>
          <p className="status-card-step">{STEPS[stepIndex]}…</p>
        </div>
      </div>

      <div className="status-progress" aria-hidden="true">
        <div className="status-progress-bar" />
      </div>

      <p className="status-card-hint">
        Isso pode levar alguns segundos. Não feche esta página.
      </p>
    </div>
  );
}
