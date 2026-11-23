/**
 * Editorial blocks of the public site, edited from the back-office.
 *
 * Mapped to the shapes the pages already consume (`[q, a]` tuples for the FAQ,
 * `{v, l}` for the figures) so switching the source touched the data layer and
 * not every component. When the API is down: the bundled copy in development,
 * nothing invented in production (same rule as lib/data.js).
 */
import { apiGet, mockAllowed } from "./api"
import { FAQS as MOCK_FAQS, STATS as MOCK_STATS } from "./mock"
import { DEFAULT_LOCALE } from "./i18n.js"
import { currentLocale } from "./current-locale.js"

const FALLBACK_HERO = {
  badge: "Réservation 100 % gratuite",
  title: "Réservez votre moment beauté en Tunisie",
  subtitle: "Coiffure, barbier, onglerie, spa — réservez en ligne, 24h/24.",
}

const filled = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === "object" ? Object.values(v).some((x) => (typeof x === "string" ? x.trim() : x != null)) : false)

/**
 * The blocks in the page's language. The API sends the French blocks plus
 * `translations: { en: { hero, faq, … }, ar: {…} }` (saved per block in the
 * back-office). A translated list (FAQ, figures, price tabs) replaces the
 * French one whole; a translated hero is merged field by field, so a field
 * left empty keeps its French text. Untranslated blocks stay French.
 */
function inLocale(c, locale) {
  if (!locale || locale === DEFAULT_LOCALE) return c
  const tr = c?.translations?.[locale] || {}
  const out = { ...c }
  for (const [key, block] of Object.entries(tr)) {
    if (!filled(block)) continue
    if (Array.isArray(block) || Array.isArray(c[key])) out[key] = block
    else if (key === "tarifs") out[key] = block
    else out[key] = { ...(c[key] || {}), ...Object.fromEntries(Object.entries(block).filter(([, v]) => (typeof v === "string" ? v.trim() : v != null))) }
  }
  return out
}

export async function getSiteContent(explicitLocale) {
  try {
    const c = inLocale(await apiGet("/public/site-content"), await currentLocale(explicitLocale))
    return {
      hero: c.hero ?? FALLBACK_HERO,
      stats: (c.stats ?? []).map((s) => ({ v: s.value, l: s.label })),
      faqs: (c.faq ?? []).map((f) => [f.question, f.answer]),
      // The home page shows only the questions flagged for it (an unflagged
      // legacy row counts as shown); /faqs lists every one.
      homeFaqs: (c.faq ?? []).filter((f) => f.home !== false).map((f) => [f.question, f.answer]),
      social: cleanSocial(c.social),
      tarifs: cleanTarifs(c.tarifs),
    }
  } catch {
    // The bundled figures and FAQ are development copy: in production an
    // outage shows no figures rather than invented ones.
    const mock = mockAllowed()
    return { hero: FALLBACK_HERO, stats: mock ? MOCK_STATS : [], faqs: mock ? MOCK_FAQS : [], homeFaqs: mock ? MOCK_FAQS : [], social: cleanSocial(null), tarifs: null }
  }
}

/**
 * Rezervy's own social profiles, entered by an admin (admin → Site client →
 * Réseaux sociaux). Empty until then: the footer shows no icon and the
 * Organization JSON-LD declares no `sameAs`, rather than "#" links or
 * accounts nobody has confirmed.
 */
const SOCIAL_KEYS = ["instagram", "facebook", "tiktok", "x"]
function cleanSocial(raw) {
  const out = {}
  for (const k of SOCIAL_KEYS) {
    const v = typeof raw?.[k] === "string" ? raw[k].trim() : ""
    out[k] = /^https:\/\//.test(v) ? v : ""
  }
  return out
}

/** The filled-in profile URLs, in display order. */
export const socialUrls = (social) => SOCIAL_KEYS.map((k) => social?.[k]).filter(Boolean)

/**
 * The price list (admin → Site client → Tarifs). Null when the API is down or
 * the block is empty: the page then says so rather than print a stale price.
 */
function cleanTarifs(raw) {
  const tabs = (Array.isArray(raw?.tabs) ? raw.tabs : [])
    .map((t) => ({
      name: String(t?.name ?? ""),
      intro: String(t?.intro ?? ""),
      groups: (Array.isArray(t?.groups) ? t.groups : [])
        .map((g) => ({
          heading: String(g?.heading ?? ""),
          rows: (Array.isArray(g?.rows) ? g.rows : []).filter((r) => r?.label).map((r) => ({ label: String(r.label), price: String(r.price ?? ""), note: String(r.note ?? "") })),
        }))
        .filter((g) => g.rows.length),
    }))
    .filter((t) => t.name && t.groups.length)
  if (!tabs.length) return null
  return { title: String(raw.title || "Tarifs"), subtitle: String(raw.subtitle ?? ""), footnote: String(raw.footnote ?? ""), metaTitle: String(raw.metaTitle ?? "").trim(), metaDescription: String(raw.metaDescription ?? "").trim(), tabs }
}
