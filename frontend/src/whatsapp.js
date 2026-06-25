// Utilitários para formatar telefone e links do WhatsApp (wa.me).

const TEMPLATE_KEY = "hawk_wa_template";

export const DEFAULT_WA_TEMPLATE = `Olá, equipe da {empresa}!

Somos da HAWK e ajudamos empresas de {cidade} a terem um site profissional — rápido, moderno e otimizado para aparecer no Google.

Vi que vocês ainda não têm presença digital forte. Posso te mostrar um exemplo sem compromisso?

Fico no aguardo!`;

export function onlyDigits(s) {
  return (s || "").replace(/\D/g, "");
}

/**
 * Converte um telefone brasileiro num link wa.me.
 */
export function toWhatsappLink(phone) {
  const digits = onlyDigits(phone);
  if (!digits) return null;

  let full = digits;
  if (digits.startsWith("55") && digits.length >= 12) {
    full = digits;
  } else if (digits.length === 10 || digits.length === 11) {
    full = "55" + digits;
  }
  return `https://wa.me/${full}`;
}

export function toWhatsappLinkWithMessage(phone, message) {
  const base = toWhatsappLink(phone);
  if (!base || !message?.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function loadWaTemplate() {
  try {
    const saved = localStorage.getItem(TEMPLATE_KEY);
    return saved || DEFAULT_WA_TEMPLATE;
  } catch {
    return DEFAULT_WA_TEMPLATE;
  }
}

export function saveWaTemplate(template) {
  localStorage.setItem(TEMPLATE_KEY, template);
}

/**
 * Substitui variáveis no modelo de mensagem.
 * Variáveis: {empresa}, {cidade}, {endereco}, {telefone}, {setor}
 */
export function fillTemplate(template, company) {
  const map = {
    empresa: company?.empresa || "sua empresa",
    cidade: company?.cidade || "sua cidade",
    endereco: company?.endereco || "",
    telefone: company?.telefone || "",
    setor: company?.setor_busca || "",
  };

  return (template || "").replace(/\{(\w+)\}/gi, (_, key) => map[key.toLowerCase()] ?? "");
}

export function buildOutreachQueue(companies, template) {
  return companies
    .map((company) => {
      const message = fillTemplate(template, company);
      const url = toWhatsappLinkWithMessage(company.telefone, message);
      return { company, message, url };
    })
    .filter((item) => Boolean(item.url));
}
