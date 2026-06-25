const STORAGE_KEY = "hawk_potenciais";

export function prospectKey(company) {
  if (!company) return "";
  if (company.url_maps) return company.url_maps;
  return [company.empresa, company.telefone, company.endereco]
    .map((v) => (v || "").trim().toLowerCase())
    .join("|");
}

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function isFavorited(company, favorites) {
  const key = prospectKey(company);
  return favorites.some((f) => prospectKey(f) === key);
}

export function toggleFavorite(company, favorites) {
  const key = prospectKey(company);
  const exists = favorites.some((f) => prospectKey(f) === key);

  if (exists) {
    const next = favorites.filter((f) => prospectKey(f) !== key);
    saveFavorites(next);
    return next;
  }

  const next = [
    ...favorites,
    {
      ...company,
      favoritedAt: new Date().toISOString(),
    },
  ];
  saveFavorites(next);
  return next;
}
