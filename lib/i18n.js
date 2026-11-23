/**
 * The site speaks three languages. French is the default and lives at the
 * addresses rezervy.io has always used (/salons, /blog/…); English and Arabic
 * get a prefix (/en/salons, /ar/salons). The path after the prefix is the same
 * in every language — only the words on the page change.
 *
 * Words live in namespace modules under `messages/` — one file per area of the
 * site, holding the three languages side by side:
 *
 *   export default { fr: { title: "Bonjour {name}" }, en: { … }, ar: { … } }
 *
 * A key missing in English or Arabic falls back to the French text, so a page
 * never shows a raw key. Content typed by salons (names, services,
 * descriptions) is not translated: it is shown as it was written.
 *
 * Pure module: safe on the server, in client components and in proxy.js.
 */

export const LOCALES = ["fr", "en", "ar"]
export const DEFAULT_LOCALE = "fr"
export const PREFIXED = LOCALES.filter((l) => l !== DEFAULT_LOCALE)

export const isLocale = (l) => LOCALES.includes(l)
export const dirOf = (locale) => (locale === "ar" ? "rtl" : "ltr")

/** Open Graph `og:locale` per language. */
export const OG_LOCALE = { fr: "fr_TN", en: "en_US", ar: "ar_TN" }

/**
 * Intl locale per language (dates, numbers). Arabic keeps Western digits —
 * the ones used in Tunisia on prices, phone numbers and times.
 */
export const INTL_LOCALE = { fr: "fr-FR", en: "en-GB", ar: "ar-TN-u-nu-latn" }

/** The language names, each written in its own language (for the switcher). */
export const LOCALE_NAMES = { fr: "Français", en: "English", ar: "العربية" }
export const LOCALE_SHORT = { fr: "FR", en: "EN", ar: "ع" }

/**
 * The address of `path` in `locale`. French keeps the bare path; other
 * languages get their prefix. External URLs, anchors, mailto:/tel: links and
 * paths that already carry a language are returned untouched.
 */
export function localePath(locale, path = "/") {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return path
  if (!locale || locale === DEFAULT_LOCALE) return path
  const first = path.split(/[/?#]/)[1]
  if (isLocale(first)) return path
  if (path === "/") return `/${locale}`
  if (path[1] === "?" || path[1] === "#") return `/${locale}${path.slice(1)}`
  return `/${locale}${path}`
}

/** Splits a path into its language and the path every language shares
 *  ("/en/salons" → en + "/salons"; an internal "/fr/salons" → fr + "/salons"). */
export function splitLocale(pathname = "/") {
  const segs = pathname.split("/")
  const first = segs[1]
  if (isLocale(first)) {
    const rest = "/" + segs.slice(2).join("/")
    return { locale: first, path: rest === "/" ? "/" : rest.replace(/\/$/, "") || "/" }
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" }
}

const fill = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined || vars[k] === null ? m : String(vars[k]))) : text

/**
 * `t(key, vars)` for one namespace in one language. A value may be a string
 * with `{name}` placeholders or a function of `vars` (plurals, agreements).
 */
export function translator(ns, locale) {
  const own = (ns && ns[locale]) || {}
  const base = (ns && ns[DEFAULT_LOCALE]) || {}
  return function t(key, vars) {
    let v = own[key]
    if (v === undefined) v = base[key]
    if (v === undefined) return key
    if (typeof v === "function") return v(vars || {})
    return fill(v, vars)
  }
}

/** Server side: `const t = getT(home, locale)`. */
export const getT = translator

/**
 * Picks the language version of content typed in the back-office. The record
 * carries its French fields plus `translations: { en: {…}, ar: {…} }`; any
 * field left empty in a language falls back to the French one.
 */
export function localized(record, locale, fields) {
  if (!record || !locale || locale === DEFAULT_LOCALE) return record
  const tr = record.translations?.[locale]
  if (!tr) return record
  const out = { ...record }
  for (const f of fields || Object.keys(tr)) {
    const v = tr[f]
    if (typeof v === "string" ? v.trim() : v != null && (!Array.isArray(v) || v.length)) out[f] = v
  }
  return out
}

/** True when the record has its own text in `locale` for `field`. */
export function hasTranslation(record, locale, field) {
  if (!locale || locale === DEFAULT_LOCALE) return true
  const v = record?.translations?.[locale]?.[field]
  return typeof v === "string" ? !!v.trim() : !!v
}

/** Number / date formatting in the page's language. */
// Numbers in Arabic: ar-TN groups thousands with a dot (1.250), which a
// Tunisian reads as 1 dinar 250 millimes; the general Arabic format (1,250) does not.
const NUMBER_LOCALE = { ...INTL_LOCALE, ar: "ar-u-nu-latn" }
export const fmtNumber = (locale, n, opts) => new Intl.NumberFormat(NUMBER_LOCALE[locale] || NUMBER_LOCALE.fr, opts).format(n)
export const fmtDate = (locale, d, opts) => new Intl.DateTimeFormat(INTL_LOCALE[locale] || INTL_LOCALE.fr, opts).format(d instanceof Date ? d : new Date(d))
