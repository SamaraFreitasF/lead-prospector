import { useEffect, useState } from "react";
import {
  buildOutreachQueue,
  fillTemplate,
  loadWaTemplate,
  saveWaTemplate,
} from "./whatsapp.js";

export default function WhatsAppOutreachModal({ companies, onClose }) {
  const [template, setTemplate] = useState(loadWaTemplate);
  const [queueIndex, setQueueIndex] = useState(0);
  const [started, setStarted] = useState(false);

  const queue = buildOutreachQueue(companies, template);
  const current = queue[queueIndex];
  const previewCompany = companies.find((c) => c.telefone) || companies[0];
  const preview = previewCompany ? fillTemplate(template, previewCompany) : "";
  const skipped = companies.length - queue.length;

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleSaveTemplate() {
    saveWaTemplate(template);
  }

  function openCurrent() {
    if (!current?.url) return;
    window.open(current.url, "_blank", "noopener,noreferrer");
  }

  function handleStart() {
    handleSaveTemplate();
    if (queue.length === 0) return;
    setStarted(true);
    setQueueIndex(0);
    window.open(queue[0].url, "_blank", "noopener,noreferrer");
  }

  function handleNext() {
    const next = queueIndex + 1;
    if (next >= queue.length) {
      onClose();
      return;
    }
    setQueueIndex(next);
    window.open(queue[next].url, "_blank", "noopener,noreferrer");
  }

  function handleSkip() {
    const next = queueIndex + 1;
    if (next >= queue.length) {
      onClose();
      return;
    }
    setQueueIndex(next);
  }

  return (
    <div className="wa-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="wa-modal"
        role="dialog"
        aria-labelledby="wa-modal-title"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="wa-modal-header">
          <div>
            <p className="wa-modal-label">// DISPARO WHATSAPP</p>
            <h2 id="wa-modal-title" className="wa-modal-title">
              Mensagem para empresas selecionadas
            </h2>
          </div>
          <button type="button" className="wa-modal-close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        {!started ? (
          <>
            <p className="wa-modal-meta">
              <strong>{queue.length}</strong> com WhatsApp válido
              {skipped > 0 && (
                <span className="wa-modal-meta-warn"> · {skipped} sem número utilizável</span>
              )}
            </p>

            <label className="wa-modal-field">
              <span>Mensagem padrão</span>
              <textarea
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                rows={9}
                spellCheck={false}
              />
            </label>

            <p className="wa-modal-hint">
              Variáveis: <code>{"{empresa}"}</code> <code>{"{cidade}"}</code>{" "}
              <code>{"{setor}"}</code> <code>{"{endereco}"}</code>
            </p>

            {preview && (
              <div className="wa-modal-preview">
                <p className="wa-modal-preview-label">Prévia</p>
                <pre>{preview}</pre>
              </div>
            )}

            <div className="wa-modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn-whatsapp"
                onClick={handleStart}
                disabled={queue.length === 0}
              >
                Iniciar envio ({queue.length})
              </button>
            </div>

            <p className="wa-modal-footnote">
              Abre o WhatsApp Web ou app com a mensagem pronta. Você confirma o envio em cada
              conversa — o sistema não envia automaticamente (limite do WhatsApp).
            </p>
          </>
        ) : (
          <>
            <p className="wa-modal-progress">
              Contato <strong>{queueIndex + 1}</strong> de <strong>{queue.length}</strong>
            </p>

            <div className="wa-modal-current">
              <p className="wa-modal-current-name">{current?.company?.empresa || "—"}</p>
              <p className="wa-modal-current-phone">{current?.company?.telefone || "—"}</p>
              <pre className="wa-modal-current-msg">{current?.message}</pre>
            </div>

            <div className="wa-modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Encerrar
              </button>
              <button type="button" className="btn-secondary" onClick={handleSkip}>
                Pular
              </button>
              <button type="button" className="btn-secondary" onClick={openCurrent}>
                Reabrir WhatsApp
              </button>
              <button type="button" className="btn-whatsapp" onClick={handleNext}>
                {queueIndex + 1 >= queue.length ? "Concluir" : "Próximo contato"}
              </button>
            </div>

            <p className="wa-modal-footnote">
              Envie a mensagem no WhatsApp, volte aqui e clique em <strong>Próximo contato</strong>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
