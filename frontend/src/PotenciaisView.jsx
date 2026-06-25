import ProspectResults from "./ProspectResults.jsx";

export default function PotenciaisView({
  favorites,
  onToggleFavorite,
  onExport,
  exporting,
  exportError,
}) {
  return (
    <main className="page" id="potenciais">
      <section className="page-hero">
        <p className="section-label">// PIPELINE COMERCIAL</p>
        <h1 className="hero-h1">
          Empresas<br />
          <span className="hero-h1-dim">potenciais.</span>
        </h1>
        <p className="hero-sub">
          Leads favoritados nas buscas ficam salvos aqui. Exporte só os que
          quiser abordar primeiro.
        </p>
      </section>

      {exportError && <div className="alert error">{exportError}</div>}

      {favorites.length === 0 ? (
        <div className="alert info potenciais-empty">
          Nenhuma empresa favoritada ainda. Na prospecção, clique no coração
          ao lado do Maps para salvar um potencial.
        </div>
      ) : (
        <ProspectResults
          results={favorites}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          onExport={onExport}
          exporting={exporting}
          showFiltersHint={false}
        />
      )}
    </main>
  );
}
