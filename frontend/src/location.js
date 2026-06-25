import { API_BASE } from "./config.js";

const RECENT_KEY = "prospeccao_regioes_recentes";
const CACHE = new Map();
const CACHE_MS = 5 * 60 * 1000;

const LOCAL_PLACES = [
  { label: "Itapevi, SP", detail: "Itapevi", type: "city" },
  { label: "Barueri, SP", detail: "Barueri", type: "city" },
  { label: "Osasco, SP", detail: "Osasco", type: "city" },
  { label: "Carapicuíba, SP", detail: "Carapicuíba", type: "city" },
  { label: "Jandira, SP", detail: "Jandira", type: "city" },
  { label: "Cotia, SP", detail: "Cotia", type: "city" },
  { label: "São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Santana de Parnaíba, SP", detail: "Santana de Parnaíba", type: "city" },
  { label: "Santo Amaro, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Consolação, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Cerqueira César, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Pinheiros, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Vila Olímpia, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Moema, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Tatuapé, São Paulo, SP", detail: "São Paulo", type: "city" },
  { label: "Alphaville, Barueri, SP", detail: "Barueri", type: "city" },
  { label: "Centro, Itapevi, SP", detail: "Itapevi", type: "city" },
];

let lastNominatimAt = 0;

let abortController = null;

function dedupeSuggestions(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = (item.label || "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function matchesLocalPlace(place, query) {
  const hay = `${place.label} ${place.detail}`.toLowerCase();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((w) => hay.includes(w));
}

function filterLocalPlaces(query, limit = 8) {
  const q = (query || "").trim();
  if (!q) {
    return LOCAL_PLACES.slice(0, limit).map((p) => ({
      id: `local:${p.label}`,
      ...p,
      source: "local",
    }));
  }
  return LOCAL_PLACES.filter((p) => matchesLocalPlace(p, q))
    .slice(0, limit)
    .map((p) => ({ id: `local:${p.label}`, ...p, source: "local" }));
}

function formatNominatimItem(item) {
  const label = (item.display_name || "").trim();
  if (!label) return null;
  const addr = item.address || {};
  const detail =
    addr.suburb ||
    addr.city ||
    addr.town ||
    addr.village ||
    addr.state ||
    "";
  let type = "address";
  const t = item.type || item.class || "";
  if (t === "postcode") type = "cep";
  else if (["road", "residential", "pedestrian", "footway"].includes(t)) type = "street";
  else if (["city", "town", "village", "municipality", "suburb"].includes(t)) type = "city";
  return {
    id: `nominatim:${item.place_id || label}`,
    label,
    detail,
    type,
    source: "nominatim",
  };
}

async function throttleNominatim() {
  const wait = 1100 - (Date.now() - lastNominatimAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatimAt = Date.now();
}

function scopeNominatimQuery(q) {
  const lower = q.toLowerCase();
  if (lower.includes("brasil") || lower.includes("são paulo") || /\bsp\b/.test(lower)) {
    return `${q}, Brasil`;
  }
  return `${q}, São Paulo, Brasil`;
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

async function searchNominatimClient(query, limit = 8) {
  const q = (query || "").trim();
  if (q.length < 3) return [];

  const cacheKey = `nom:${q}:${limit}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  await throttleNominatim();

  const params = new URLSearchParams({
    q: scopeNominatimQuery(q),
    format: "json",
    addressdetails: "1",
    countrycodes: "br",
    limit: String(limit),
    "accept-language": "pt-BR",
  });

  const resp = await fetch(`${NOMINATIM_BASE}/search?${params}`, {
    headers: { "Accept-Language": "pt-BR" },
  });
  if (!resp.ok) return [];

  const items = await resp.json();
  const suggestions = (items || [])
    .map(formatNominatimItem)
    .filter(Boolean);
  cacheSet(cacheKey, suggestions);
  return suggestions;
}

async function reverseNominatimClient(lat, lon) {
  const cacheKey = `rev:${lat.toFixed(4)}:${lon.toFixed(4)}`;
  const cached = cacheGet(cacheKey);
  if (cached?.[0]) return cached[0];

  await throttleNominatim();

  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: "json",
    addressdetails: "1",
    "accept-language": "pt-BR",
  });

  const resp = await fetch(`${NOMINATIM_BASE}/reverse?${params}`, {
    headers: { "Accept-Language": "pt-BR" },
  });
  if (!resp.ok) throw new Error("reverse failed");

  const item = await resp.json();
  const suggestion = formatNominatimItem(item);
  if (!suggestion) throw new Error("endereço vazio");
  cacheSet(cacheKey, [suggestion]);
  return suggestion;
}

function formatCepSuggestion(data) {
  const parts = [data.logradouro, data.bairro].filter(Boolean);
  const suffix = [data.localidade, data.uf].filter(Boolean).join(" - ");
  const label = parts.length ? `${parts.join(", ")}, ${suffix}` : suffix;
  return {
    id: `cep:${data.cep}`,
    label,
    detail: `CEP ${data.cep}`,
    type: "cep",
    source: "viacep",
  };
}

async function lookupCepClient(query) {
  const digits = (query || "").replace(/\D/g, "");
  if (digits.length !== 8) return null;

  const cacheKey = `cep:${digits}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached[0] || null;

  const resp = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
  if (!resp.ok) return null;
  const data = await resp.json();
  if (!data || data.erro) return null;

  const suggestion = formatCepSuggestion(data);
  cacheSet(cacheKey, [suggestion]);
  return suggestion;
}

function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expires) {
    CACHE.delete(key);
    return null;
  }
  return hit.data;
}

function cacheSet(key, data) {
  CACHE.set(key, { data, expires: Date.now() + CACHE_MS });
}

export function getInstantSuggestions(query, limit = 8) {
  return filterLocalPlaces(query, limit);
}

export function loadRecentRegions() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecentRegion(label) {
  const trimmed = (label || "").trim();
  if (!trimmed) return;
  const prev = loadRecentRegions().filter((r) => r.label !== trimmed);
  const next = [{ label: trimmed, detail: trimmed }, ...prev].slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

export async function fetchLocationSuggestions(query, { limit = 8, signal } = {}) {
  const q = (query || "").trim();
  const cacheKey = `${q}|${limit}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const instant = filterLocalPlaces(q, limit);
  const digits = q.replace(/\D/g, "");

  if (digits.length === 8) {
    try {
      const cepHit = await lookupCepClient(q);
      if (cepHit) {
        const merged = dedupeSuggestions([cepHit, ...instant]).slice(0, limit);
        cacheSet(cacheKey, merged);
        return merged;
      }
    } catch {
      // segue para o backend
    }
  }

  let remote = [];
  if (q.length >= 3 && digits.length !== 8) {
    try {
      remote = await searchNominatimClient(q, limit);
    } catch {
      remote = [];
    }
  }

  if (remote.length === 0) {
    if (abortController) abortController.abort();
    abortController = new AbortController();
    const usedSignal = signal || abortController.signal;
    try {
      const params = new URLSearchParams({ q, limit: String(limit) });
      const resp = await fetch(`${API_BASE}/location/suggest?${params}`, {
        signal: usedSignal,
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      if (resp.ok) {
        const body = await resp.json();
        remote = body.suggestions || [];
      }
    } catch (err) {
      if (err.name === "AbortError") throw err;
    }
  }

  const merged = dedupeSuggestions([...instant, ...remote]).slice(0, limit);
  cacheSet(cacheKey, merged);
  return merged;
}

export async function fetchCurrentLocation() {
  if (!navigator.geolocation) {
    throw new Error("Geolocalização não suportada neste navegador.");
  }

  const pos = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 60000,
    });
  });

  const { latitude, longitude } = pos.coords;

  try {
    return await reverseNominatimClient(latitude, longitude);
  } catch {
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
    });
    const resp = await fetch(`${API_BASE}/location/reverse?${params}`, {
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (!resp.ok) {
      throw new Error("Não foi possível obter o endereço da localização atual.");
    }
    return resp.json();
  }
}

export function isCepInput(value) {
  const digits = (value || "").replace(/\D/g, "");
  return digits.length >= 5 && digits.length <= 8;
}

export function debounceMsForQuery(value) {
  const digits = (value || "").replace(/\D/g, "");
  if (digits.length === 8) return 80;
  if (isCepInput(value)) return 200;
  return 320;
}
