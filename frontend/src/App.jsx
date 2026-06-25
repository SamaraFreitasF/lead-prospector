import { useState, useEffect } from "react";
import { searchProspects, exportProspectReport } from "./api.js";
import { saveRecentRegion } from "./location.js";
import { loadFavorites, toggleFavorite as toggleFavoriteItem } from "./favorites.js";
import { loadSearchHistory, recordSearch } from "./dashboard.js";
import { initAuth } from "./auth.js";
import RegionAutocomplete from "./RegionAutocomplete.jsx";
import LoadingBanner from "./LoadingBanner.jsx";
import ProspectResults from "./ProspectResults.jsx";
import PotenciaisView from "./PotenciaisView.jsx";
import DashboardView from "./DashboardView.jsx";
import SettingsView from "./SettingsView.jsx";
import LandingPage from "./LandingPage.jsx";
import LoginView from "./LoginView.jsx";
import SignupView from "./SignupView.jsx";
import PaymentView from "./PaymentView.jsx";
import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";
import { IconClear, IconSearch } from "./icons.jsx";
import { logout } from "./session.js";

const SIDEBAR_KEY = "hawk_sidebar_open";

function loadSidebarOpen() {
  try {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    if (saved !== null) return saved === "true";
    return window.innerWidth >= 768;
  } catch {
    return true;
  }
}

const SETORES = [
  "clínicas", "pet shops", "oficinas mecânicas", "restaurantes",
  "academias", "salões de beleza", "dentistas", "escritórios de advocacia",
  "imobiliárias", "contabilidade",
];

export default function App() {
  const [screen, setScreen] = useState("loading");
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(loadSidebarOpen);
  const [setor, setSetor] = useState("clínicas");
  const [regiao, setRegiao] = useState("Itapevi");
  const [maxResultados, setMaxResultados] = useState(30);
  const [filtroSite, setFiltroSite] = useState("todos");
  const [filtroEstrelas, setFiltroEstrelas] = useState("todas");
  const [setorFocused, setSetorFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState(() => loadFavorites());
  const [searchHistory, setSearchHistory] = useState(() => loadSearchHistory());

  const [data, setData] = useState(() => {
    const salvo = localStorage.getItem("prospeccao_data");
    return salvo ? JSON.parse(salvo) : null;
  });

  useEffect(() => {
    if (data) {
      localStorage.setItem("prospeccao_data", JSON.stringify(data));
    }
  }, [data]);

  useEffect(() => {
    initAuth().then((u) => {
      if (!u) {
        setScreen("landing");
      } else if (!u.subscription_active) {
        setUser(u);
        setScreen("payment");
      } else {
        setUser(u);
        applyUserDefaults(u);
        setScreen("app");
      }
    });
  }, []);

  function applyUserDefaults(u) {
    if (u?.settings?.default_region) setRegiao(u.settings.default_region);
    if (u?.settings?.default_sector) setSetor(u.settings.default_sector);
  }

  function handleAuthSuccess(u) {
    setUser(u);
    if (!u.subscription_active) {
      setScreen("payment");
    } else {
      applyUserDefaults(u);
      setScreen("app");
    }
  }

  function handlePaymentSuccess(u) {
    setUser(u);
    applyUserDefaults(u);
    setScreen("app");
  }

  function handleLogout() {
    logout();
  }

  function toggleSidebar() {
    setSidebarOpen((v) => !v);
  }

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(sidebarOpen));
  }, [sidebarOpen]);

  function handleNavigate(nextView) {
    setView(nextView);
    setExportError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleToggleFavorite(company) {
    setFavorites((prev) => toggleFavoriteItem(company, prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!setor.trim() || !regiao.trim()) {
      setError("Preencha setor e região.");
      return;
    }

    setLoading(true);
    setData(null);
    localStorage.removeItem("prospeccao_data");

    try {
      const regiaoBusca = regiao.trim();
      saveRecentRegion(regiaoBusca);
      const result = await searchProspects({
        setor: setor.trim(),
        regiao: regiaoBusca,
        maxResultados: Number(maxResultados) || 30,
      });
      setData(result);
      recordSearch({
        setor: result.setor,
        regiao: result.regiao,
        total: result.total,
        results: result.results,
      });
      setSearchHistory(loadSearchHistory());
    } catch (err) {
      if (err.status === 402) {
        setScreen("payment");
        setError("Assinatura necessária para buscar. Escolha um plano.");
      } else {
        setError(err.message || "Falha na busca.");
      }
    } finally {
      setLoading(false);
    }
  }

  const results = data?.results ?? [];
  const temSite = (c) => Boolean((c.website || "").trim());
  const passaFiltroEstrelas = (c) => {
    if (filtroEstrelas === "todas") return true;
    if (filtroEstrelas === "sem") return c.estrelas == null;
    const min = Number(filtroEstrelas);
    if (c.estrelas == null) return false;
    return c.estrelas >= min;
  };
  const resultsFiltrados = results.filter((c) => {
    if (filtroSite === "com" && !temSite(c)) return false;
    if (filtroSite === "sem" && temSite(c)) return false;
    return passaFiltroEstrelas(c);
  });

  const filtrosAtivos = [];
  if (filtroSite === "com") filtrosAtivos.push("com site");
  if (filtroSite === "sem") filtrosAtivos.push("sem site");
  if (filtroEstrelas === "sem") filtrosAtivos.push("sem avaliação");
  if (["3", "4", "4.5"].includes(filtroEstrelas)) {
    filtrosAtivos.push(`mín. ${filtroEstrelas.replace(".", ",")} ★`);
  }

  async function handleExport(items) {
    if (!items?.length || exporting) return;

    setExportError("");
    setExporting(true);

    try {
      await exportProspectReport({
        setor: data?.setor || setor.trim() || "potenciais",
        regiao: data?.regiao || regiao.trim() || "—",
        results: items,
      });
    } catch (err) {
      setExportError(err.message || "Falha ao exportar relatório.");
    } finally {
      setExporting(false);
    }
  }

  const setorActive = setorFocused || Boolean(setor.trim());

  if (screen === "loading") {
    return <div className="app-loading">Carregando…</div>;
  }

  if (screen === "landing") {
    return (
      <LandingPage
        onLogin={() => setScreen("login")}
        onSignup={() => setScreen("signup")}
      />
    );
  }

  if (screen === "login") {
    return (
      <LoginView
        onSuccess={handleAuthSuccess}
        onSignup={() => setScreen("signup")}
        onBack={() => setScreen("landing")}
      />
    );
  }

  if (screen === "signup") {
    return (
      <SignupView
        onSuccess={handleAuthSuccess}
        onLogin={() => setScreen("login")}
        onBack={() => setScreen("landing")}
      />
    );
  }

  if (screen === "payment") {
    return (
      <PaymentView
        user={user}
        onSuccess={handlePaymentSuccess}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className={`app-shell ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Navbar
        view={view}
        onNavigate={handleNavigate}
        potenciaisCount={favorites.length}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        user={user}
      />

      <Sidebar
        view={view}
        onNavigate={handleNavigate}
        potenciaisCount={favorites.length}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="app-main">
        {view === "dashboard" && (
          <DashboardView
            favorites={favorites}
            searchHistory={searchHistory}
            lastSearch={data}
            onNavigate={handleNavigate}
          />
        )}

        {view === "potenciais" && (
          <PotenciaisView
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onExport={handleExport}
            exporting={exporting}
            exportError={exportError}
          />
        )}

        {view === "settings" && (
          <SettingsView user={user} onUserUpdate={setUser} />
        )}

        {view === "prospeccao" && (
          <main className="page" id="busca">
            <section className="page-hero">
              <p className="section-label">// PROSPECÇÃO COMERCIAL</p>
              <h1 className="hero-h1">
                Encontre empresas<br />
                <span className="hero-h1-dim">no mapa certo.</span>
              </h1>
              <p className="hero-sub">
                Busca por setor e região no Google Maps. Copie o contato com um toque,
                favorite os melhores leads e exporte só os selecionados.
              </p>
            </section>

            <section className="search-panel">
              <form className="search-form" onSubmit={handleSubmit}>
                <div className="search-bar">
                  <RegionAutocomplete
                    value={regiao}
                    onChange={setRegiao}
                    disabled={loading}
                  />

                  <div className={`pill-field pill-field-sector ${setorActive ? "is-active" : ""}`}>
                    <IconSearch className="pill-field-icon" />
                    <div className="pill-field-body">
                      {setorActive && (
                        <label htmlFor="setor" className="pill-field-label">
                          Setor ou atividade
                        </label>
                      )}
                      <input
                        id="setor"
                        list="setores"
                        value={setor}
                        onChange={(e) => setSetor(e.target.value)}
                        onFocus={() => setSetorFocused(true)}
                        onBlur={() => setSetorFocused(false)}
                        placeholder={setorActive ? "" : "Clínicas, pet shops, restaurantes…"}
                        autoComplete="off"
                        disabled={loading}
                        className="pill-field-input"
                      />
                    </div>
                    {setor && !loading && (
                      <button
                        type="button"
                        className="pill-clear"
                        aria-label="Limpar setor"
                        onClick={() => setSetor("")}
                      >
                        <IconClear className="pill-clear-icon" />
                      </button>
                    )}
                    <datalist id="setores">
                      {SETORES.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>

                  <button type="submit" className="btn-primary btn-busca" disabled={loading}>
                    {loading ? (
                      <span className="btn-busca-inner">
                        <span className="pill-spinner pill-spinner-light" aria-hidden="true" />
                        Buscando
                      </span>
                    ) : (
                      "Buscar"
                    )}
                  </button>
                </div>

                <div className="search-filters">
                  <div className="filter-chip">
                    <label htmlFor="max">Máx.</label>
                    <input
                      id="max"
                      type="number"
                      min="1"
                      max="100"
                      value={maxResultados}
                      onChange={(e) => setMaxResultados(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <div className="filter-chip">
                    <label htmlFor="filtro">Site</label>
                    <select
                      id="filtro"
                      value={filtroSite}
                      onChange={(e) => setFiltroSite(e.target.value)}
                      disabled={loading}
                    >
                      <option value="todos">Todos</option>
                      <option value="com">Com site</option>
                      <option value="sem">Sem site</option>
                    </select>
                  </div>

                  <div className="filter-chip">
                    <label htmlFor="filtro-estrelas">Estrelas</label>
                    <select
                      id="filtro-estrelas"
                      value={filtroEstrelas}
                      onChange={(e) => setFiltroEstrelas(e.target.value)}
                      disabled={loading}
                    >
                      <option value="todas">Todas</option>
                      <option value="4.5">Mín. 4,5 ★</option>
                      <option value="4">Mín. 4 ★</option>
                      <option value="3">Mín. 3 ★</option>
                      <option value="sem">Sem avaliação</option>
                    </select>
                  </div>
                </div>
              </form>
            </section>

            {error && <div className="alert error">{error}</div>}
            {loading && <LoadingBanner setor={setor.trim()} regiao={regiao.trim()} />}
            {exportError && <div className="alert error">{exportError}</div>}

            {data && !loading && resultsFiltrados.length === 0 && (
              <div className="alert info">
                Nenhuma empresa encontrada para os critérios informados.
              </div>
            )}

            {data && !loading && resultsFiltrados.length > 0 && (
              <ProspectResults
                results={resultsFiltrados}
                total={results.length}
                filtrosAtivos={filtrosAtivos}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onExport={handleExport}
                exporting={exporting}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
