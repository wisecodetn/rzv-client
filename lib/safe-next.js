/**
 * Where to send someone after login / signup / verification, from a `?next=`
 * the URL carries. Anyone can craft that URL, so only a path on this site is
 * accepted: `/connexion?next=https://evil.tn/connexion` would otherwise hand a
 * freshly logged-in visitor to a look-alike page.
 *
 * Accepted: "/salon/x/reserver?confirm=1". Refused (→ fallback): absolute URLs,
 * protocol-relative "//host" and "/\host" (browsers treat "\" as "/"), and
 * anything with control characters. Works on the server too (no `window`).
 */
export function safeNext(value, fallback = "/compte") {
  if (typeof value !== "string") return fallback
  const v = value.trim()
  if (!v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\")) return fallback
  if (/[\u0000-\u001f\u007f]/.test(v)) return fallback
  try {
    const base = "https://rezervy.invalid"
    const u = new URL(v, base)
    if (u.origin !== base) return fallback
    return u.pathname + u.search + u.hash
  } catch {
    return fallback
  }
}

const LANG_PREFIX = /^\/(?:fr|en|ar)(?=[/?#]|$)/

/**
 * The same, without its language prefix: "/en/salon/x?confirm=1" and
 * "/salon/x?confirm=1" both give "/salon/x?confirm=1". The auth pages hand it
 * to the router of components/LocaleProvider, which puts the page's language
 * back — so a visitor who logs in on /en comes back to /en/…, whichever form
 * the link that sent them used.
 *
 * Checked again once the prefix is gone: "/en//evil.tn" must not turn into
 * "//evil.tn".
 */
export function returnPath(value, fallback = "/compte") {
  const p = safeNext(value, null)
  if (p === null) return fallback
  const bare = p.replace(LANG_PREFIX, "")
  if (!bare) return "/"
  if (bare[0] !== "/") return "/" + bare // "/en?x=1" → "/?x=1"
  return safeNext(bare, fallback)
}
