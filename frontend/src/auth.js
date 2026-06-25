import { API_BASE } from "./config.js";

const TOKEN_KEY = "hawk_access_token";
const USER_KEY = "hawk_user";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession({ access_token, user }) {
  localStorage.setItem(TOKEN_KEY, access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let resp;
  try {
    resp = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 8000.",
    );
  }

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const body = await resp.json();
      if (body?.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // mantém detalhe genérico
    }
    const err = new Error(detail);
    err.status = resp.status;
    throw err;
  }

  if (resp.status === 204) return null;
  return resp.json();
}

export async function register({ name, email, password, company = "" }) {
  const data = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, company }),
  });
  saveSession(data);
  return data.user;
}

export async function login({ email, password }) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveSession(data);
  return data.user;
}

export async function fetchMe() {
  const user = await apiFetch("/auth/me");
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function updateProfile({ name, company }) {
  const user = await apiFetch("/auth/me/profile", {
    method: "PATCH",
    body: JSON.stringify({ name, company }),
  });
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function updateSettings(settings) {
  const user = await apiFetch("/auth/me/settings", {
    method: "PATCH",
    body: JSON.stringify(settings),
  });
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function changePassword({ current_password, new_password }) {
  return apiFetch("/auth/me/password", {
    method: "POST",
    body: JSON.stringify({ current_password, new_password }),
  });
}

export async function fetchPlans() {
  const data = await apiFetch("/billing/plans");
  return data.plans;
}

export async function createCheckout(plan) {
  return apiFetch("/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan }),
  });
}

export async function confirmPayment(paymentId) {
  const data = await apiFetch("/billing/confirm", {
    method: "POST",
    body: JSON.stringify({ payment_id: paymentId }),
  });
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export async function initAuth() {
  const token = getToken();
  if (!token) return null;
  try {
    return await fetchMe();
  } catch {
    clearSession();
    return null;
  }
}

export function logoutAuth() {
  clearSession();
}
