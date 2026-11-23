import { DEFAULT_LOCALE, isLocale } from "./i18n.js"

/**
 * The page's language for the data layer (lib/data.js, lib/blog.js,
 * lib/site-content.js), so catalogue names, blog posts and editorial blocks
 * come back in it without every caller passing it along.
 *
 * Read from the [locale] root segment. Outside a page — the sitemap (a root
 * file), route handlers, the node test runner — there is no root segment and
 * French is used; those callers pass a locale explicitly when they need one.
 */
export async function currentLocale(explicit) {
  if (isLocale(explicit)) return explicit
  try {
    const { locale } = await import("next/root-params")
    const l = await locale()
    return isLocale(l) ? l : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}
