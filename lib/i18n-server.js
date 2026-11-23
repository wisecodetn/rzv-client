import { locale as rootLocale } from "next/root-params"
import { DEFAULT_LOCALE, isLocale, localePath, translator } from "@/lib/i18n"

/**
 * Server components only. The page's language, read from the [locale] root
 * segment (next/root-params) — no prop drilling from the page.
 */
export async function getLocale() {
  const l = await rootLocale()
  return isLocale(l) ? l : DEFAULT_LOCALE
}

/** `const t = await serverT(ns)` — the namespace's words in the page's language. */
export async function serverT(ns) {
  return translator(ns, await getLocale())
}

/** `const lp = await serverLocalePath()` — "/salons" → "/en/salons" on an English page. */
export async function serverLocalePath() {
  const locale = await getLocale()
  return (path) => localePath(locale, path)
}
