// Cliente da API — prospecção + auth header automático.

import { getToken } from "./auth.js";
import { API_BASE } from "./config.js";



function authHeaders(extra = {}) {

  const headers = {

    "ngrok-skip-browser-warning": "true",

    ...extra,

  };

  const token = getToken();

  if (token) headers.Authorization = `Bearer ${token}`;

  return headers;

}



export async function searchProspects({ setor, regiao, maxResultados }) {

  const params = new URLSearchParams({

    setor,

    regiao,

    max_resultados: String(maxResultados),

  });



  const resp = await fetch(`${API_BASE}/prospect/search?${params.toString()}`, {

    headers: authHeaders(),

  });



  if (!resp.ok) {

    let detail = `HTTP ${resp.status}`;

    try {

      const body = await resp.json();

      if (body && body.detail) detail = body.detail;

    } catch {

      // resposta sem JSON

    }

    const err = new Error(detail);

    err.status = resp.status;

    throw err;

  }



  return resp.json();

}



export async function exportProspectReport({ setor, regiao, results }) {

  const resp = await fetch(`${API_BASE}/prospect/export`, {

    method: "POST",

    headers: authHeaders({ "Content-Type": "application/json" }),

    body: JSON.stringify({ setor, regiao, results }),

  });



  if (!resp.ok) {

    let detail = `HTTP ${resp.status}`;

    try {

      const body = await resp.json();

      if (body?.detail) detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);

    } catch {

      // mantém detalhe genérico

    }

    throw new Error(detail);

  }



  const blob = await resp.blob();

  const disposition = resp.headers.get("Content-Disposition") || "";

  const match = disposition.match(/filename="?([^";\n]+)"?/i);

  const filename = match?.[1] || `relatorio_prospeccao_${Date.now()}.xlsx`;



  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;

  a.download = filename;

  a.click();

  URL.revokeObjectURL(url);



  return filename;

}

