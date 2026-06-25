/** Base URL da API — em dev usa proxy Vite (/api → localhost:8000). */
export const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? "/api" : "http://localhost:8000");
