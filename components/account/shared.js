"use client"
import { useState, useEffect, useCallback } from "react"
import Link from "@/components/Link"
import { errorText } from "@/lib/errors"
import { DEFAULT_LOCALE, fmtDate } from "@/lib/i18n"
import { duration, dayName } from "@/lib/salon-i18n"
import { useT, useLocale } from "@/components/LocaleProvider"
import account from "@/messages/account"

/* Shared by the account sections (one file per page of /compte). */

export const Card = ({ children, style, ...rest }) => <div {...rest} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 18, ...style }}>{children}</div>
/** Each account section is its own page: its title is the page's h1. */
export const H = ({ children }) => <h1 className="serif" style={{ fontSize: 21, margin: "0 0 4px", fontWeight: 400 }}>{children}</h1>

/* ── Booking display helpers ─────────────────────────────────────── */
/* `l` is a key of messages/account.js: `t(st.l)`. */
export const STATUS = {
  pending: { l: "stPending", c: "var(--gold-dark)", bg: "rgba(0,0,0,0.13)" },
  confirmed: { l: "stConfirmed", c: "var(--green)", bg: "var(--green-soft)" },
  completed: { l: "stCompleted", c: "var(--muted)", bg: "var(--accent-soft)" },
  cancelled: { l: "stCancelled", c: "var(--red)", bg: "var(--red-soft)" },
  noshow: { l: "stNoshow", c: "var(--red)", bg: "var(--red-soft)" },
}
/* Dates in the page's language. French keeps its "14h30" clock. */
export const dMo = (locale, iso) => fmtDate(locale, iso, { month: "short" })
export const dDd = (iso) => new Date(iso).getDate()
export const dTime = (locale, iso) => {
  const s = fmtDate(locale, iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
  return locale === DEFAULT_LOCALE ? s.replace(":", "h") : s
}
export const dFull = (locale, iso) => fmtDate(locale, iso, { day: "numeric", month: "short", year: "numeric" })
export const dLong = (locale, iso) => fmtDate(locale, iso, { weekday: "long", day: "numeric", month: "long" })
export const durLabel = (locale, min) => duration(locale, min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, "0") : ""}` : `${min} min`)

/** Payment recap line — mirrors the /rdv detail view ("acompte payé : …"). `t` speaks messages/account.js. */
export const payInfo = (t, b) => {
  // No online payment: every amount here was handed over at the salon.
  if (b.coveredBy) return { c: "var(--gold-dark)", t: t("payCovered", { name: b.coveredBy }) }
  if (b.payment === "deposit") return { c: "var(--gold-dark)", t: t("payDeposit", { dep: b.depositTnd, rest: b.amountTnd - b.depositTnd }) }
  if (b.payment === "paid") return { c: "var(--gold-dark)", t: t("payPaid", { n: b.amountTnd }) }
  if (b.payment === "refund") return { c: "var(--muted)", t: t("payRefund", { dep: b.depositTnd }) }
  if (onQuoteBooking(b)) return { c: "var(--muted)", t: t("payQuote") }
  return { c: "var(--muted)", t: t("payOnsite", { n: b.amountTnd }) }
}

/** Booked at price 0, with no discount nor carnet: a "sur devis" prestation. */
export const onQuoteBooking = (b) => !b.coveredBy && !(b.amountTnd > 0) && !(b.discountTnd > 0)

/* The API writes a waiting-list availability in French (server waitlist-window.ts:
   "Dès que possible", "Le lundi 24 novembre, le matin"…). Re-said from those known
   shapes; anything else is shown as it came. */
const WL_KIND = { "Dès que possible": "wlAsap", "Cette semaine": "wlThisWeek", "Ce week-end": "wlWeekend" }
const WL_MOMENT = { "le matin": "wlMorning", "l'après-midi": "wlAfternoon", "en fin de journée": "wlEvening" }
const FR_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
export function windowText(locale, t, label) {
  if (!label || locale === DEFAULT_LOCALE) return label
  const [head, tail, ...more] = String(label).split(", ")
  if (more.length || (tail && !WL_MOMENT[tail])) return label
  let h
  if (WL_KIND[head]) h = t(WL_KIND[head])
  else {
    const m = /^Le (\S+) (\d{1,2}) (\S+)$/.exec(head)
    const mi = m ? FR_MONTHS.indexOf(m[3].toLowerCase()) : -1
    if (mi < 0) return label
    const month = fmtDate(locale, new Date(2026, mi, 1), { month: "long" })
    h = t("wlOn", { date: `${dayName(locale, m[1])} ${m[2]} ${month}` })
  }
  // Arabic joins with its own comma (،), not the Latin one.
  return tail ? `${h}${locale === "ar" ? "، " : ", "}${t(WL_MOMENT[tail])}` : h
}

/**
 * One account API read. A failure is reported as `error` ("session" when the
 * login has expired, "network"/"server" otherwise) — it used to come back as
 * empty data, so an outage read as "Aucun rendez-vous" and 0 points.
 */
export function useAccountFetch(path) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((t) => t + 1), [])
  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    fetch(`/api/account/${path}`)
      .then(async (r) => {
        if (!alive) return
        if (r.ok) setData(await r.json())
        else setError(r.status === 401 ? "session" : "server")
      })
      .catch(() => { if (alive) setError("network") })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [path, tick])
  return { data, loading, error, reload }
}

/** What to show instead of a section's content when its data didn't load. */
export function LoadError({ error, reload }) {
  const t = useT(account)
  const session = error === "session"
  return (
    <Card role="alert" style={{ textAlign: "center", padding: "30px 20px" }}>
      <div style={{ fontWeight: 800, color: "var(--ink)" }}>
        {session ? t("sessionExpired") : t("loadFailed")}
      </div>
      <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>
        {session
          ? t("reconnectText")
          : error === "network"
            ? t("networkText")
            : t("serverText")}
      </div>
      {session ? (
        <Link
          href={`/connexion?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : "/compte")}`}
          className="btn-gold"
          style={{ display: "inline-block", marginTop: 14, background: "var(--gold)", color: "var(--on-gold)", borderRadius: 10, padding: "10px 18px", fontWeight: 800, fontSize: 13 }}
        >
          {t("reconnect")}
        </Link>
      ) : (
        <button
          type="button"
          onClick={reload}
          className="btn-outline"
          style={{ marginTop: 14, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 10, padding: "10px 18px", fontWeight: 800, fontSize: 13, cursor: "pointer" }}
        >
          {t("retry")}
        </button>
      )}
    </Card>
  )
}

/** POST/DELETE an account action; returns null on success, else a message in
 *  the page's language (the API's French one on French pages). */
export async function accountAction(url, method, fallback, locale = DEFAULT_LOCALE) {
  try {
    const res = await fetch(url, { method })
    if (res.ok) return null
    const d = await res.json().catch(() => null)
    return errorText(apiError(d, ""), fallback, locale)
  } catch (e) {
    return errorText(e, fallback, locale)
  }
}

/** The API's error body as an Error errorText can re-say (message + code). */
export const apiError = (d, fallback) => Object.assign(new Error(d?.message || fallback || ""), { code: d?.code })

/** `const { t, locale } = useAccountT()` — the account words and the page's language. */
export function useAccountT() {
  return { t: useT(account), locale: useLocale() }
}

export const Empty = ({ title, sub, cta, href }) => (
  <Card style={{ textAlign: "center", padding: "40px 20px" }}>
    <div style={{ fontWeight: 800, color: "var(--muted)" }}>{title}</div>
    {sub && <div style={{ fontSize: 12.5, color: "var(--faint)", marginTop: 6 }}>{sub}</div>}
    {cta && <Link href={href} className="btn-outline" style={{ display: "inline-block", marginTop: 14, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 10, padding: "9px 16px", fontWeight: 800, fontSize: 12.5 }}>{cta}</Link>}
  </Card>
)
