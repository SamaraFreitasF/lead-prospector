import { clearSession, logoutAuth } from "./auth.js";

const APP_DATA_KEYS = [
  "hawk_sidebar_open",
  "prospeccao_data",
  "hawk_potenciais",
  "hawk_search_history",
  "hawk_wa_template",
  "prospeccao_regioes_recentes",
];

export function clearAppData() {
  APP_DATA_KEYS.forEach((key) => localStorage.removeItem(key));
}

export function logout() {
  logoutAuth();
  clearAppData();
  window.location.reload();
}
