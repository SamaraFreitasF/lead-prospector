import { useEffect, useRef, useState } from "react";
import {
  IconDashboard,
  IconDownload,
  IconHeart,
  IconSearch,
  IconWhatsApp,
} from "./icons.jsx";
import LandingCanvas from "./landing/LandingCanvas.jsx";
import { loadLandingLibs } from "./landing/loadLibs.js";
import { useLandingMotion } from "./landing/useLandingMotion.js";
import "./landing.css";

const FEATURES = [
  {
    icon: IconSearch,
    title: "Busca inteligente",
    desc: "Minere empresas por setor e região no Google Maps com autocomplete de CEP, cidade e bairro.",
    tag: "Maps API",
  },
  {
    icon: IconHeart,
    title: "Pipeline de potenciais",
    desc: "Favorite leads, monte seu funil comercial e acompanhe oportunidades com score de conversão.",
    tag: "CRM local",
  },
  {
    icon: IconWhatsApp,
    title: "Disparo WhatsApp",
    desc: "Selecione contatos, personalize templates e abra conversas com mensagem pronta em cada empresa.",
    tag: "Outreach",
  },
  {
    icon: IconDownload,
    title: "Exportação Excel",
    desc: "Relatórios .xlsx completos ou só dos selecionados — prontos para o time comercial atuar.",
    tag: "Export",
  },
  {
    icon: IconDashboard,
    title: "Dashboard comercial",
    desc: "Métricas de buscas, setores mais prospectados, histórico e atividade dos últimos 7 dias.",
    tag: "Analytics",
  },
  {
    icon: IconSearch,
    title: "Filtros avançados",
    desc: "Priorize empresas sem site, com avaliação mínima ou limite de resultados para foco cirúrgico.",
    tag: "Filtros",
    accent: true,
  },
];

const STEPS = [
  {
    n: "01",
    title: "Defina setor e região",
    desc: "Digite o nicho e a localização. O Hawk Prospect varre o Maps e retorna empresas reais.",
  },
  {
    n: "02",
    title: "Filtre e selecione",
    desc: "Priorize sem site, boa avaliação ou telefone válido. Selecione os leads mais quentes.",
  },
  {
    n: "03",
    title: "Exporte e converta",
    desc: "Favorite, dispare WhatsApp ou exporte o relatório — do mapa ao contato em minutos.",
  },
];

const TICKER = [
  "Clínicas", "Pet shops", "Restaurantes", "Academias", "Salões de beleza",
  "Oficinas", "Dentistas", "Imobiliárias", "Contabilidade", "Advocacia",
  "Sem site", "Com WhatsApp", "Export Excel", "Score de lead", "Dashboard",
];

const MOCK_ROWS = [
  { name: "Clínica Vida Plena", city: "Itapevi", stars: 4.8, wa: true },
  { name: "Pet Center Amigo", city: "Barueri", stars: 4.5, wa: true },
  { name: "Oficina Rápida SP", city: "Osasco", stars: 4.2, wa: false },
  { name: "Studio Bella Hair", city: "Jandira", stars: 5.0, wa: true },
];

function splitTitle(text) {
  return text.split(/(\s+)/).map((part, i) => {
    if (/^\s+$/.test(part)) return part;
    return (
      <span key={i} className="lp-word">
        {part}
      </span>
    );
  });
}

export default function LandingPage({ onLogin, onSignup }) {
  const rootRef = useRef(null);
  const [libsReady, setLibsReady] = useState(false);

  useEffect(() => {
    loadLandingLibs()
      .then(() => setLibsReady(true))
      .catch(() => setLibsReady(true));
  }, []);

  useLandingMotion(rootRef, libsReady);

  return (
    <div className="lp" ref={rootRef}>
      <div id="lp-progress" className="lp-progress" aria-hidden="true" />

      <header className="lp-nav">
        <div className="lp-nav-inner">
          <a href="#" className="lp-brand" onClick={(e) => e.preventDefault()}>
            <span className="lp-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 14 14" fill="none">
                <path d="M2 11V3h2.2l2.8 5V3H9v8H7.1L4.2 6.2V11H2z" fill="currentColor" />
              </svg>
            </span>
            <span className="lp-brand-text">
              Hawk <em>Prospect</em>
            </span>
          </a>

          <nav className="lp-nav-links" aria-label="Seções">
            <a href="#recursos">Recursos</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#metricas">Métricas</a>
          </nav>

          <button type="button" className="lp-btn lp-btn-primary lp-nav-cta" onClick={onSignup}>
            Começar grátis
          </button>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero-overlay" aria-hidden="true" />
        <div className="lp-hero-grid">
          <div className="lp-hero-content">
            <p className="section-label lp-hero-kicker">// PROSPECÇÃO COMERCIAL</p>
            <h1 className="lp-hero-title">
              {splitTitle("Encontre leads")}
              <br />
              <span className="lp-hero-dim">{splitTitle("no mapa certo.")}</span>
            </h1>
            <p className="lp-hero-sub">
              O Hawk Prospect minera empresas no Google Maps por setor e região.
              Filtre, favorite, exporte e dispare WhatsApp — infraestrutura comercial
              de alto nível para times que vendem presença digital.
            </p>
            <div className="lp-hero-actions">
              <button type="button" className="lp-btn lp-btn-primary" onClick={onSignup}>
                Criar conta
              </button>
              <button type="button" className="lp-btn lp-btn-outline" onClick={onLogin}>
                Já tenho conta
              </button>
              <a href="#como-funciona" className="lp-btn lp-btn-outline">
                Ver como funciona
              </a>
            </div>

            <div className="lp-metrics">
              <div className="lp-metric">
                <span className="lp-metric-num" data-count="120">0</span>
                <span className="lp-metric-label">Empresas por busca</span>
              </div>
              <div className="lp-metric">
                <span className="lp-metric-num" data-count="8">0</span>
                <span className="lp-metric-label">Filtros ativos</span>
              </div>
              <div className="lp-metric">
                <span className="lp-metric-num">1-clique</span>
                <span className="lp-metric-label">WhatsApp outreach</span>
              </div>
            </div>
          </div>

          <div className="lp-hero-visual">
            {libsReady && <LandingCanvas />}
            <div className="lp-mock-ui">
              <div className="lp-mock-bar">
                <span /><span /><span />
                <p>hawk prospect — live scan</p>
              </div>
              <div className="lp-mock-body">
                <div className="lp-mock-search">
                  <span>Itapevi, SP</span>
                  <span>Clínicas</span>
                  <span className="lp-mock-go">Buscar</span>
                </div>
                <ul className="lp-mock-list">
                  {MOCK_ROWS.map((row) => (
                    <li key={row.name} className="lp-mock-row">
                      <span className="lp-mock-check" />
                      <div className="lp-mock-info">
                        <strong>{row.name}</strong>
                        <small>{row.city}</small>
                      </div>
                      <span className="lp-mock-stars">{"★".repeat(Math.floor(row.stars))}</span>
                      {row.wa && <span className="lp-mock-wa">WA</span>}
                    </li>
                  ))}
                </ul>
                <div className="lp-mock-scan" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        <div className="lp-scroll-hint" aria-hidden="true">
          <div className="lp-scroll-line">
            <span className="lp-scroll-dot" />
          </div>
          <span className="lp-scroll-label">SCROLL</span>
        </div>
      </section>

      <div className="lp-ticker" aria-hidden="true">
        <div className="lp-ticker-track">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={`${item}-${i}`} className="lp-ticker-item">
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="lp-section" id="recursos" data-reveal>
        <div className="lp-wrap">
          <p className="section-label">// RECURSOS</p>
          <h2 className="lp-reveal-heading">
            Tudo que o comercial precisa em um só lugar.
          </h2>
          <div className="lp-features">
            {FEATURES.map(({ icon: Icon, title, desc, tag, accent }) => (
              <article
                key={title}
                className={`lp-feature ${accent ? "lp-feature-accent" : ""}`}
              >
                <div className="lp-feature-top">
                  <div className="lp-feature-icon">
                    <Icon />
                  </div>
                  <span className="lp-feature-tag">{tag}</span>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section lp-section-alt" id="como-funciona">
        <div className="lp-wrap">
          <p className="section-label">// COMO FUNCIONA</p>
          <h2 className="lp-reveal-heading" data-reveal>
            Da busca ao contato em 3 passos.
          </h2>

          <div className="lp-process">
            <div className="lp-process-line">
              <div className="lp-process-fill" />
            </div>
            <ol className="lp-steps">
              {STEPS.map((step) => (
                <li key={step.n} className="lp-step">
                  <span className="lp-step-n">{step.n}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="lp-section" id="metricas">
        <div className="lp-wrap lp-cred">
          <div className="lp-cred-card" data-reveal>
            <p className="section-label">// PERFORMANCE</p>
            <h2 className="lp-reveal-heading">
              Prospecção em escala, sem perder qualidade.
            </h2>
            <p className="lp-cred-desc">
              Cada busca alimenta o dashboard, o histórico e o pipeline de potenciais.
              Dados locais, privacidade total, velocidade de time comercial.
            </p>
          </div>
          <div className="lp-cred-stats">
            <div className="lp-cred-stat">
              <span className="lp-cred-num" data-count="40">0</span>
              <span className="lp-cred-label">Buscas no histórico</span>
            </div>
            <div className="lp-cred-stat">
              <span className="lp-cred-num" data-count="100">0</span>
              <span className="lp-cred-label">Máx. resultados</span>
            </div>
            <div className="lp-cred-stat lp-cred-stat-accent">
              <span className="lp-cred-num">∞</span>
              <span className="lp-cred-label">Potenciais salvos</span>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-cta">
        <div className="lp-cta-glow" aria-hidden="true" />
        <svg className="lp-cta-svg" viewBox="0 0 800 200" aria-hidden="true">
          <path
            className="lp-cta-path"
            d="M0,100 Q200,20 400,100 T800,100"
            fill="none"
            stroke="rgba(0,212,170,0.15)"
            strokeWidth="1"
          />
          <path
            className="lp-cta-path lp-cta-path-2"
            d="M0,120 Q250,180 500,80 T800,120"
            fill="none"
            stroke="rgba(26,58,107,0.25)"
            strokeWidth="1"
          />
        </svg>
        <div className="lp-cta-inner">
          <h2>Pronto para minerar seu próximo cliente?</h2>
          <p>Acesse o Hawk Prospect e comece sua prospecção em segundos.</p>
            <button type="button" className="lp-btn lp-btn-primary lp-cta-btn" onClick={onSignup}>
              Criar conta grátis
            </button>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-inner">
          <p className="lp-footer-brand">
            Hawk <em>Prospect</em>
          </p>
          <p className="lp-footer-copy">
            Ferramenta de prospecção comercial · HAWK Technology Consulting
          </p>
        </div>
      </footer>
    </div>
  );
}
