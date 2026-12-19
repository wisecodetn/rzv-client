import { SITE } from "./site"
import { DEFAULT_LOCALE } from "./i18n.js"
import { apiGet } from "./api"

/**
 * Rezervy Jobs on rezervy.io: the /emplois page and the « On recrute » badge.
 * Applying happens on the jobs site (jobs.rezervy.io), never here.
 * Keys are the API's (server/src/jobs/trades.ts) — keep the words in step.
 */
export const TRADES = {
  coiffure: { fr: "Coiffeur·se", en: "Hairdresser", ar: "حلاق(ة)" },
  barbier: { fr: "Barbier", en: "Barber", ar: "حلاق رجالي" },
  esthetique: { fr: "Esthéticienne", en: "Beautician", ar: "أخصائية تجميل" },
  ongles: { fr: "Prothésiste ongulaire", en: "Nail technician", ar: "أخصائية أظافر" },
  maquillage: { fr: "Maquilleur·se", en: "Make-up artist", ar: "خبير(ة) مكياج" },
  massage: { fr: "Masseur·se / spa", en: "Massage therapist / spa", ar: "مدلك(ة) / سبا" },
  reception: { fr: "Réceptionniste", en: "Receptionist", ar: "موظف(ة) استقبال" },
  gerance: { fr: "Gérant·e de salon", en: "Salon manager", ar: "مسير(ة) صالون" },
}
export const CONTRACTS = {
  cdi: { fr: "CDI", en: "Permanent contract", ar: "عقد غير محدد المدة" },
  sivp: { fr: "SIVP", en: "SIVP (first-job contract)", ar: "تربص إعداد للحياة المهنية (SIVP)" },
  stage: { fr: "Stage", en: "Internship", ar: "تربص" },
}
export const WORK_TIMES = {
  full_time: { fr: "Temps plein", en: "Full time", ar: "دوام كامل" },
  part_time: { fr: "Temps partiel", en: "Part time", ar: "دوام جزئي" },
}
export const jobLabel = (table, key, locale = DEFAULT_LOCALE) => (key && (table[key]?.[locale] || table[key]?.fr)) || key || ""

/**
 * An address on the jobs site in a language (same scheme as here: French bare, /en, /ar).
 * "/" and "/?trade=…" become "/en", "/en?trade=…" — no trailing slash to redirect.
 */
export function jobsUrl(locale, path = "/") {
  const prefix = locale && locale !== DEFAULT_LOCALE ? `/${locale}` : ""
  const rest = prefix && (path === "/" || path.startsWith("/?")) ? path.slice(1) : path
  return `${SITE.jobsUrl}${prefix}${rest}`
}

/** "Sahloul, Sousse" — without repeating the region when the city is its French name. */
export function jobPlace(salon, locale = DEFAULT_LOCALE) {
  const v = salon?.ville
  const region = (locale !== DEFAULT_LOCALE && v?.translations?.[locale]?.name?.trim()) || v?.name || ""
  let city = (salon?.city || "").trim()
  if (city && v?.name && city.toLowerCase() === v.name.trim().toLowerCase()) city = ""
  return [...new Set([city, region].filter(Boolean))].join(", ")
}

/**
 * How many of a salon's offers take applications right now (the « On recrute »
 * badge). 0 on any problem: a missing badge is better than a broken salon page.
 */
export async function salonOpenJobs(slug) {
  try {
    const r = await apiGet(`/jobs/salon/${encodeURIComponent(slug)}`)
    return (r.offers || []).filter((o) => o.state === "open").length
  } catch {
    return 0
  }
}

/** Open offers, per trade and per region (GET /jobs/meta); null when the API can't answer. */
export async function getJobsMeta() {
  try {
    return await apiGet("/jobs/meta")
  } catch {
    return null
  }
}

/** The newest offers; an API hiccup gives an empty list rather than an error page. */
export async function getLatestJobs(limit = 6) {
  try {
    return await apiGet(`/jobs/latest?limit=${limit}`)
  } catch {
    return { total: 0, items: [] }
  }
}
