import { computeDashboardStats, formatRelativeDate, leadScore } from "./dashboard.js";

function StatCard({ label, value, hint, accent }) {
  return (
    <article className={`dash-card ${accent ? "dash-card-accent" : ""}`}>
      <p className="dash-card-label">{label}</p>
      <p className="dash-card-value">{value}</p>
      {hint && <p className="dash-card-hint">{hint}</p>}
    </article>
  );
}

export default function DashboardView({ favorites, searchHistory, lastSearch, onNavigate }) {
  const stats = computeDashboardStats(favorites, searchHistory, lastSearch);

  return (
    <main className="page page-dashboard" id="dashboard">
      <section className="page-hero">
        <p className="section-label">// DASHBOARD COMERCIAL</p>
        <h1 className="hero-h1">
          Visão do<br />
          <span className="hero-h1-dim">pipeline.</span>
        </h1>
        <p className="hero-sub">
          Métricas de prospecção, potenciais favoritados e atividade recente em um só lugar.
        </p>
      </section>

      <section className="dash-grid dash-grid-stats">
        <StatCard
          label="Buscas realizadas"
          value={stats.totalBuscas}
          hint={`${stats.buscas7d} nos últimos 7 dias`}
          accent
        />
        <StatCard
          label="Empresas mineradas"
          value={stats.totalEmpresasHistorico}
          hint="Total acumulado nas buscas"
        />
        <StatCard
          label="Potenciais"
          value={stats.potenciais}
          hint={`${stats.potenciaisSemSite} sem site · ${stats.potenciaisComWa} com WhatsApp`}
        />
        <StatCard
          label="Última busca"
          value={stats.ultimaBuscaTotal}
          hint={
            stats.ultimaBusca
              ? `${stats.ultimaBusca.setor} · ${stats.ultimaBusca.regiao}`
              : "Nenhuma busca ainda"
          }
        />
      </section>

      <div className="dash-grid dash-grid-panels">
        <section className="dash-panel">
          <header className="dash-panel-head">
            <h2 className="dash-panel-title">Atividade — 7 dias</h2>
          </header>
          <div className="dash-bars" role="img" aria-label="Buscas por dia">
            {stats.dayBuckets.map((day) => (
              <div key={day.key} className="dash-bar-col">
                <div className="dash-bar-track">
                  <div
                    className="dash-bar-fill"
                    style={{ height: `${(day.count / stats.maxDay) * 100}%` }}
                  />
                </div>
                <span className="dash-bar-label">{day.label}</span>
                <span className="dash-bar-count">{day.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dash-panel">
          <header className="dash-panel-head">
            <h2 className="dash-panel-title">Setores mais buscados</h2>
          </header>
          {stats.topSetores.length === 0 ? (
            <p className="dash-empty">Faça buscas para ver os setores aqui.</p>
          ) : (
            <ul className="dash-rank-list">
              {stats.topSetores.map((item, i) => (
                <li key={item.setor} className="dash-rank-item">
                  <span className="dash-rank-pos">{i + 1}</span>
                  <span className="dash-rank-name">{item.setor}</span>
                  <span className="dash-rank-val">{item.count}×</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="dash-grid dash-grid-panels">
        <section className="dash-panel">
          <header className="dash-panel-head">
            <h2 className="dash-panel-title">Última prospecção</h2>
          </header>
          {stats.ultimaBusca ? (
            <dl className="dash-dl">
              <div>
                <dt>Setor</dt>
                <dd>{stats.ultimaBusca.setor}</dd>
              </div>
              <div>
                <dt>Região</dt>
                <dd>{stats.ultimaBusca.regiao}</dd>
              </div>
              <div>
                <dt>Resultados</dt>
                <dd>{stats.ultimaBuscaTotal} empresas</dd>
              </div>
              <div>
                <dt>Sem site</dt>
                <dd>{stats.semSiteUltima || stats.ultimaBusca.semSite || 0}</dd>
              </div>
              <div>
                <dt>Com WhatsApp</dt>
                <dd>{stats.comWaUltima || stats.ultimaBusca.comWhatsapp || 0}</dd>
              </div>
              <div>
                <dt>Quando</dt>
                <dd>{formatRelativeDate(stats.ultimaBusca.at)}</dd>
              </div>
            </dl>
          ) : (
            <p className="dash-empty">Nenhuma busca registrada.</p>
          )}
          <button type="button" className="btn-primary dash-cta" onClick={() => onNavigate("prospeccao")}>
            Nova prospecção
          </button>
        </section>

        <section className="dash-panel">
          <header className="dash-panel-head">
            <h2 className="dash-panel-title">Potenciais recentes</h2>
            {stats.potenciais > 0 && (
              <button type="button" className="dash-panel-link" onClick={() => onNavigate("potenciais")}>
                Ver todos
              </button>
            )}
          </header>
          {stats.recentPotenciais.length === 0 ? (
            <p className="dash-empty">
              Favorite empresas na prospecção para montar seu pipeline.
            </p>
          ) : (
            <ul className="dash-lead-list">
              {stats.recentPotenciais.map((lead) => (
                <li key={lead.url_maps || lead.empresa} className="dash-lead-item">
                  <div className="dash-lead-main">
                    <span className="dash-lead-name">{lead.empresa}</span>
                    <span className="dash-lead-meta">
                      {lead.cidade || "—"} · {formatRelativeDate(lead.favoritedAt)}
                    </span>
                  </div>
                  <span className="dash-lead-score" title="Score de oportunidade">
                    {leadScore(lead)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="dash-panel dash-panel-wide">
        <header className="dash-panel-head">
          <h2 className="dash-panel-title">Histórico de buscas</h2>
        </header>
        {stats.recentHistory.length === 0 ? (
          <p className="dash-empty">Suas buscas aparecerão aqui automaticamente.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Setor</th>
                  <th>Região</th>
                  <th>Total</th>
                  <th>Sem site</th>
                  <th>WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentHistory.map((row) => (
                  <tr key={row.id}>
                    <td>{formatRelativeDate(row.at)}</td>
                    <td>{row.setor}</td>
                    <td>{row.regiao}</td>
                    <td>{row.total}</td>
                    <td>{row.semSite}</td>
                    <td>{row.comWhatsapp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
