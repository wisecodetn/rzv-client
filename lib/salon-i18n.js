/**
 * The API describes salons with a few labels written in French (open state,
 * opening hours, durations, rating criteria — see server/src/salons). This
 * re-says them in the page's language from their known shapes. Anything that
 * does not match a known shape is returned as it came: it was typed by the
 * salon (a custom duration, a note), and salon content is shown as written.
 *
 * Pure: works on the server and in client components.
 */
import { DEFAULT_LOCALE, translator } from "./i18n.js"
import salonLabels from "../messages/salonLabels.js"

const FR_DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
const t = (locale) => translator(salonLabels, locale)

/** "20h" / "9h30" (the API's clock) → "20:00" / "9:30" outside French. */
export function clock(locale, frTime) {
  if (!locale || locale === DEFAULT_LOCALE) return frTime
  return String(frTime).replace(/\b(\d{1,2})h(\d{2})?\b/g, (_, h, m) => `${h.padStart(2, "0")}:${m || "00"}`)
}

/** "Lundi" → "Monday" / "الاثنين". */
export function dayName(locale, frDay) {
  const i = FR_DAYS.indexOf(String(frDay || "").toLowerCase())
  if (i < 0 || !locale || locale === DEFAULT_LOCALE) return frDay
  return t(locale)("days").split(",")[i]
}

/** The card's open-state line ("Ouvert · ferme à 20h", "Ouvre demain 9h"…). */
export function openLabel(locale, label) {
  if (!label || !locale || locale === DEFAULT_LOCALE) return label
  const tr = t(locale)
  let m
  if ((m = /^Ouvert · ferme à (\S+)$/.exec(label))) return tr("openUntil", { time: clock(locale, m[1]) })
  if ((m = /^Ouvre à (\S+)$/.exec(label))) return tr("opensAt", { time: clock(locale, m[1]) })
  if ((m = /^Ouvre demain (\S+)$/.exec(label))) return tr("opensTomorrow", { time: clock(locale, m[1]) })
  if ((m = /^Ouvre (\S+) (\S+)$/.exec(label))) {
    const i = FR_DAYS.indexOf(m[1].toLowerCase())
    if (i >= 0) return tr("opensDay", { day: tr("daysLower").split(",")[i], time: clock(locale, m[2]) })
  }
  if (label === "Horaires non communiqués") return tr("noHours")
  return label
}

/** One line of the week: { d: "Lundi", h: "10h – 20h" | "Fermé", c } → same shape, translated. */
export function hoursRow(locale, row) {
  if (!row || !locale || locale === DEFAULT_LOCALE) return row
  const tr = t(locale)
  return { ...row, d: dayName(locale, row.d), h: row.h === "Fermé" ? tr("closed") : clock(locale, row.h) }
}

/** "30 min", "1h", "1h30" → the page's language; a salon's own wording stays. */
export function duration(locale, label) {
  if (!label || !locale || locale === DEFAULT_LOCALE) return label
  const s = String(label).trim()
  let m
  if ((m = /^(\d+)\s*min$/.exec(s))) return locale === "ar" ? `${m[1]} دقيقة` : `${m[1]} min`
  if ((m = /^(\d+)\s*h\s*(\d{1,2})?$/.exec(s))) {
    const h = m[1]
    const mm = m[2] ? Number(m[2]) : 0
    if (locale === "ar") return mm ? `${h} س ${mm} د` : `${h} س`
    return mm ? `${h} h ${mm} min` : `${h} h`
  }
  return label
}

/** A rating criterion ({ key, label }) → its label in the page's language. */
export const criterionLabel = (locale, c) => (c?.key && ["welcome", "cleanliness", "quality", "value"].includes(c.key) ? t(locale)(c.key) : c?.label)

/** "12 avis" / "12 reviews" / "12 تقييمًا". */
export const reviewsLabel = (locale, n) => t(locale)("reviews", { n: Number(n) || 0 })

/** "35 TND" / "35 د.ت"; "Sur devis" for a price on quote (0 / empty). */
export function priceLabel(locale, amount) {
  return Number(amount) > 0 ? t(locale)("price", { n: amount }) : t(locale)("onQuote")
}
/** "dès 35 TND" / "from 35 TND" / "ابتداءً من 35 د.ت". */
export const fromLabel = (locale, amount) => t(locale)("from", { price: priceLabel(locale, amount) })
export const newLabel = (locale) => t(locale)("isNew")

const has = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? !!v.trim() : v != null)
const pick = (tr, locale) => (tr && typeof tr === "object" ? tr[locale] : null) || null
/** Copy the filled fields of `own` over `base` (renaming via `map`: { from: to }). */
function over(base, own, map) {
  if (!own) return base
  const out = { ...base }
  for (const [from, to] of Object.entries(map)) if (has(own[from])) out[to] = own[from]
  return out
}

/**
 * A salon's own content in the page's language, from the English / Arabic
 * versions the salon entered in Rezervy Pro (API: `translations`, `tr`).
 * Every field left untranslated keeps the salon's French text. Works on full
 * salon objects and on list cards (which only carry `kind`).
 */
export function localizeSalon(salon, locale) {
  if (!salon || !locale || locale === DEFAULT_LOCALE) return salon
  const top = pick(salon.translations, locale)
  let s = over(salon, top, { desc: "desc", content: "content", kind: "kind", faq: "faq" })
  if (Array.isArray(s.serviceGroups)) {
    s = {
      ...s,
      serviceGroups: s.serviceGroups.map((g) => {
        const rows = Array.isArray(g.rows) ? g.rows.map((r) => over(r, pick(r.tr, locale), { n: "n", desc: "desc" })) : g.rows
        return { ...over(g, pick(g.tr, locale), { cat: "cat" }), rows }
      }),
    }
  }
  if (Array.isArray(s.packages)) {
    s = {
      ...s,
      packages: s.packages.map((p) => {
        const own = pick(p.tr, locale)
        const q = own ? over(p, own, { n: "n", desc: "desc" }) : p
        // A package lists its services, each with its own translated name.
        return Array.isArray(q.services) ? { ...q, services: q.services.map((x) => (x && typeof x === "object" ? over(x, pick(x.tr, locale), { n: "n" }) : x)) } : q
      }),
    }
  }
  if (Array.isArray(s.team)) s = { ...s, team: s.team.map((m) => over(m, pick(m.tr, locale), { r: "r" })) }
  return s
}

/** Same for a list of cards / a search result `{ items, mapItems }`. */
export function localizeSalons(list, locale) {
  if (!locale || locale === DEFAULT_LOCALE) return list
  if (Array.isArray(list)) return list.map((s) => localizeSalon(s, locale))
  if (list && typeof list === "object") {
    return {
      ...list,
      ...(Array.isArray(list.items) ? { items: list.items.map((s) => localizeSalon(s, locale)) } : {}),
      ...(Array.isArray(list.mapItems) ? { mapItems: list.mapItems.map((s) => localizeSalon(s, locale)) } : {}),
    }
  }
  return list
}
