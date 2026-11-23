/**
 * What to show a customer when something failed. The API's own messages are
 * French and meant for people, so on French pages they pass through; on English
 * and Arabic pages a message whose `code` is known is re-said in the page's
 * language (messages/errors.js) — an unknown one still passes through rather
 * than be replaced by something vaguer. A request that never reached the API
 * (offline, DNS, timeout) surfaces as the browser's English "Failed to fetch" /
 * "NetworkError…" / "Load failed" — replaced here in every language.
 *
 * `errorText(e)` / `errorText(e, fallback)` keep speaking French (callers that
 * don't pass a language); `errorText(e, fallback, locale)` speaks the page's.
 * Pure: works on the server too.
 */
import { DEFAULT_LOCALE, translator } from "./i18n.js"
import errors from "../messages/errors.js"

const NETWORK = /failed to fetch|networkerror|load failed|network request failed|fetch failed|aborted|timeout/i

/** "auth/email-taken" → "authEmailTaken". */
const keyOf = (code) => String(code).replace(/[/-]+([a-z0-9])/gi, (_, c) => c.toUpperCase())

/** Codes the API uses for several wordings of one meaning. */
const ALIAS = { "lookup/rate-limited": "rate-limited", "contact/rate-limited": "rate-limited", "auth/session-revoked": "auth/expired", "auth/invalid-session": "auth/expired" }

export function errorText(e, fallback, locale = DEFAULT_LOCALE) {
  const t = translator(errors, locale)
  const fb = fallback ?? t("generic")
  const msg = typeof e === "string" ? e : e?.message
  if (e?.name === "AbortError" || e?.name === "TimeoutError" || (e instanceof TypeError && !msg) || (msg && NETWORK.test(msg))) {
    return t("network")
  }
  // An HTML error page read as JSON ("Unexpected token '<'…") is not a message for people.
  if (e instanceof SyntaxError) return fb
  const code = typeof e === "object" && e ? e.code : undefined
  if (code && (locale !== DEFAULT_LOCALE || !msg)) {
    const key = keyOf(ALIAS[code] || code)
    // An unexpected failure says nothing precise: the caller's own fallback fits better.
    if (key === "internal") return fb
    if (Object.prototype.hasOwnProperty.call(errors.fr, key) && key !== "generic") {
      // Numbers the API wrote into its sentence (minutes, days, appointments).
      const n = msg && /(\d+)/.exec(msg)
      return t(key, { n: n ? Number(n[1]) : undefined })
    }
  }
  return msg || fb
}

/** An Error carrying the API's (or our own) code, for errorText to re-say. */
export function codedError(code, frMessage) {
  const e = new Error(frMessage || translator(errors, DEFAULT_LOCALE)(keyOf(code)))
  e.code = code
  return e
}
