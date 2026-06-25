import { useState } from "react";
import { toWhatsappLink } from "./whatsapp.js";
import { prospectKey, isFavorited } from "./favorites.js";
import WhatsAppOutreachModal from "./WhatsAppOutreachModal.jsx";
import { IconDownload, IconHeart, IconWhatsApp } from "./icons.jsx";

function formatEstrelas(valor) {
  if (valor == null) return "—";
  return `${Number(valor).toFixed(1).replace(".", ",")} ★`;
}

export default function ProspectResults({
  results,
  favorites,
  onToggleFavorite,
  onExport,
  exporting,
  total,
  filtrosAtivos = [],
  showFiltersHint = true,
}) {
  const [copiadoId, setCopiadoId] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [waModalOpen, setWaModalOpen] = useState(false);

  const keys = results.map((c) => prospectKey(c));
  const allSelected = results.length > 0 && keys.every((k) => selected.has(k));
  const someSelected = keys.some((k) => selected.has(k));

  const selectedResults = results.filter((c) => selected.has(prospectKey(c)));
  const canExport = results.length > 0;
  const exportLabel =
    selected.size > 0
      ? `Exportar selecionadas (${selected.size})`
      : "Exportar relatório";

  const waTargets = selected.size > 0 ? selectedResults : results;
  const waLabel =
    selected.size > 0
      ? `WhatsApp (${selected.size})`
      : "WhatsApp";

  function toggleOne(key) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(keys));
    }
  }

  function handleExportClick() {
    const items = selected.size > 0 ? selectedResults : results;
    onExport(items);
  }

  const handleCopy = async (texto, index) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoId(index);
      setTimeout(() => setCopiadoId(null), 1500);
    } catch (err) {
      console.error("Erro ao copiar: ", err);
    }
  };

  return (
    <section className="results-section" id="resultados">
      <div className="results-header">
        <p className="count">
          <strong>{results.length}</strong>
          {showFiltersHint && filtrosAtivos.length > 0 && total != null ? ` de ${total}` : ""}{" "}
          {showFiltersHint && filtrosAtivos.length > 0 ? "resultados" : "empresas"}
          {filtrosAtivos.length > 0 && (
            <span className="count-filters"> · {filtrosAtivos.join(" · ")}</span>
          )}
          {someSelected && (
            <span className="count-filters"> · {selected.size} selecionada(s)</span>
          )}
        </p>

        <div className="results-header-actions">
          <button
            type="button"
            className="btn-whatsapp"
            onClick={() => setWaModalOpen(true)}
            disabled={waTargets.length === 0}
          >
            <IconWhatsApp className="btn-action-icon" />
            {waLabel}
          </button>

          <button
            type="button"
            className="btn-export"
            onClick={handleExportClick}
            disabled={!canExport || exporting}
          >
            {exporting ? (
              <>
                <span className="pill-spinner" aria-hidden="true" />
                Exportando…
              </>
            ) : (
              <>
                <IconDownload className="btn-action-icon" />
                {exportLabel}
              </>
            )}
          </button>
        </div>
      </div>

      {waModalOpen && (
        <WhatsAppOutreachModal
          companies={waTargets}
          onClose={() => setWaModalOpen(false)}
        />
      )}

      <div className="list-container">
        <div className="desktop-table-wrap">
          <table className="prospect-table">
            <colgroup>
              <col className="col-check" />
              <col className="col-num" />
              <col className="col-empresa" />
              <col className="col-wa" />
              <col className="col-rating" />
              <col className="col-address" />
              <col className="col-link" />
              <col className="col-link" />
              <col className="col-fav" />
            </colgroup>
            <thead>
              <tr>
                <th className="th-check">
                  <label className="row-check" title="Selecionar todos">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Selecionar todos"
                    />
                    <span className="row-check-box" aria-hidden="true" />
                  </label>
                </th>
                <th className="th-num">#</th>
                <th className="th-empresa">Empresa</th>
                <th className="th-wa">WhatsApp</th>
                <th className="th-rating">Estrelas</th>
                <th className="th-address">Endereço</th>
                <th className="th-link">Website</th>
                <th className="th-link">Maps</th>
                <th className="th-fav" aria-label="Favoritar" />
              </tr>
            </thead>
            <tbody>
              {results.map((c, i) => {
                const wa = toWhatsappLink(c.telefone);
                const key = prospectKey(c);
                const favorited = isFavorited(c, favorites);
                const checked = selected.has(key);

                return (
                  <tr key={`dt-${key}-${i}`} className={checked ? "is-selected" : ""}>
                    <td className="td-check">
                      <label className="row-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOne(key)}
                          aria-label={`Selecionar ${c.empresa || "empresa"}`}
                        />
                        <span className="row-check-box" aria-hidden="true" />
                      </label>
                    </td>
                    <td className="td-num">{i + 1}</td>
                    <td
                      className={`td-empresa td-copyable ${copiadoId === `dt-${i}` ? "copied" : ""}`}
                      onClick={() => handleCopy(c.empresa || "", `dt-${i}`)}
                      title={c.empresa || ""}
                    >
                      <div className="td-name-flex">
                        <span className="truncate-text-desktop">{c.empresa || "—"}</span>
                        <span className="copy-mini-badge">
                          {copiadoId === `dt-${i}` ? "Copiado!" : "Copiar"}
                        </span>
                      </div>
                    </td>
                    <td className="td-wa">
                      {wa ? (
                        <a className="wa-link" href={wa} target="_blank" rel="noreferrer">
                          {c.telefone}
                        </a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="td-rating">{formatEstrelas(c.estrelas)}</td>
                    <td className="td-address" title={c.endereco || ""}>
                      {c.endereco || <span className="muted">—</span>}
                    </td>
                    <td className="td-link">
                      {c.website ? (
                        <a href={c.website} target="_blank" rel="noreferrer">site</a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="td-link">
                      {c.url_maps ? (
                        <a href={c.url_maps} target="_blank" rel="noreferrer">ver</a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="td-fav">
                      <button
                        type="button"
                        className={`btn-fav ${favorited ? "is-active" : ""}`}
                        onClick={() => onToggleFavorite(c)}
                        aria-label={favorited ? "Remover dos potenciais" : "Favoritar empresa"}
                        title={favorited ? "Remover dos potenciais" : "Favoritar"}
                      >
                        <IconHeart className="btn-fav-icon" filled={favorited} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mobile-cards-wrap">
          {results.map((c, i) => {
            const wa = toWhatsappLink(c.telefone);
            const key = prospectKey(c);
            const favorited = isFavorited(c, favorites);
            const checked = selected.has(key);

            return (
              <div className={`mobile-card ${checked ? "is-selected" : ""}`} key={`mb-${key}-${i}`}>
                <div className="mobile-card-toolbar">
                  <label className="row-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOne(key)}
                      aria-label={`Selecionar ${c.empresa || "empresa"}`}
                    />
                    <span className="row-check-box" aria-hidden="true" />
                  </label>
                  <span className="mobile-card-num">#{i + 1}</span>
                  <button
                    type="button"
                    className={`btn-fav ${favorited ? "is-active" : ""}`}
                    onClick={() => onToggleFavorite(c)}
                    aria-label={favorited ? "Remover dos potenciais" : "Favoritar empresa"}
                  >
                    <IconHeart className="btn-fav-icon" filled={favorited} />
                  </button>
                </div>

                <div
                  className={`col-name ${copiadoId === `mb-${i}` ? "copied" : ""}`}
                  onClick={() => handleCopy(c.empresa || "", `mb-${i}`)}
                >
                  <span className="mobile-label">Empresa</span>
                  <div className="name-wrapper">
                    <span className="text-truncate">{c.empresa || "—"}</span>
                    <span className="copy-badge">
                      {copiadoId === `mb-${i}` ? "Copiado!" : "Copiar"}
                    </span>
                  </div>
                </div>
                <div className="col-phone">
                  <span className="mobile-label">WhatsApp</span>
                  {wa ? (
                    <a className="wa-link" href={wa} target="_blank" rel="noreferrer">
                      {c.telefone}
                    </a>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </div>
                <div className="col-rating">
                  <span className="mobile-label">Estrelas</span>
                  <span>{formatEstrelas(c.estrelas)}</span>
                </div>
                <div className="col-site">
                  <span className="mobile-label">Website</span>
                  {c.website ? (
                    <a href={c.website} className="site-link" target="_blank" rel="noreferrer">
                      Acessar site
                    </a>
                  ) : (
                    <span className="muted">Sem site</span>
                  )}
                </div>
                {c.url_maps && (
                  <div className="col-maps">
                    <span className="mobile-label">Maps</span>
                    <a href={c.url_maps} target="_blank" rel="noreferrer">Ver no Maps</a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
