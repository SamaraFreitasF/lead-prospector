const HISTORY_KEY = "hawk_search_history";

export function loadSearchHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordSearch({ setor, regiao, total, results = [] }) {
  const semSite = results.filter((r) => !(r.website || "").trim()).length;
  const comWhatsapp = results.filter((r) => (r.telefone || "").replace(/\D/g, "").length >= 10).length;

  const entry = {
    id: Date.now(),
    setor: setor || "",
    regiao: regiao || "",
    total: total || 0,
    semSite,
    comWhatsapp,
    at: new Date().toISOString(),
  };

  const next = [entry, ...loadSearchHistory()].slice(0, 40);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return entry;
}

function hasWhatsapp(company) {
  return (company?.telefone || "").replace(/\D/g, "").length >= 10;
}

function hasSite(company) {
  return Boolean((company?.website || "").trim());
}

export function leadScore(company) {
  let score = 0;
  if (!hasSite(company)) score += 40;
  if (hasWhatsapp(company)) score += 25;
  if (company?.estrelas != null && company.estrelas >= 4) score += 20;
  if (company?.estrelas != null && company.estrelas >= 4.5) score += 10;
  return Math.min(100, score);
}

export function computeDashboardStats(favorites, history, lastSearch) {
  const lastResults = lastSearch?.results ?? [];
  const potenciaisSemSite = favorites.filter((f) => !hasSite(f)).length;
  const potenciaisComWa = favorites.filter((f) => hasWhatsapp(f)).length;

  const totalEmpresasHistorico = history.reduce((acc, h) => acc + (h.total || 0), 0);
  const buscas7d = history.filter((h) => {
    const diff = Date.now() - new Date(h.at).getTime();
    return diff <= 7 * 24 * 60 * 60 * 1000;
  }).length;

  const setorCount = {};
  history.forEach((h) => {
    const s = (h.setor || "outros").toLowerCase();
    setorCount[s] = (setorCount[s] || 0) + 1;
  });
  const topSetores = Object.entries(setorCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([setor, count]) => ({ setor, count }));

  const dayBuckets = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
    const count = history.filter((h) => h.at.slice(0, 10) === key).length;
    dayBuckets.push({ key, label, count });
  }
  const maxDay = Math.max(1, ...dayBuckets.map((d) => d.count));

  const recentPotenciais = [...favorites]
    .sort((a, b) => new Date(b.favoritedAt || 0) - new Date(a.favoritedAt || 0))
    .slice(0, 6);

  const ultimaBusca = history[0] || null;
  const semSiteUltima = lastResults.filter((r) => !hasSite(r)).length;
  const comWaUltima = lastResults.filter((r) => hasWhatsapp(r)).length;

  return {
    totalBuscas: history.length,
    buscas7d,
    totalEmpresasHistorico,
    potenciais: favorites.length,
    potenciaisSemSite,
    potenciaisComWa,
    ultimaBusca,
    ultimaBuscaTotal: lastSearch?.total ?? ultimaBusca?.total ?? 0,
    semSiteUltima,
    comWaUltima,
    topSetores,
    dayBuckets,
    maxDay,
    recentPotenciais,
    recentHistory: history.slice(0, 8),
  };
}

export function formatRelativeDate(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "agora";
  if (mins < 60) return `há ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `há ${days}d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}
