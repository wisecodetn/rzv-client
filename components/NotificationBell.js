"use client"
import { useCallback, useEffect, useState } from "react"
import Link from "@/components/Link"
import { useLocale, useT } from "./LocaleProvider"
import common from "@/messages/common"

/**
 * The signed-in customer's notifications, in the header (2026-12-23). The same
 * inbox as the customer app (API /client/notifications, through the
 * /api/account relay): booking confirmed / moved / cancelled, reminders,
 * waitlist offers, carnets, support replies. Rendered only when signed in.
 *
 * The unread count refreshes every minute while the tab is visible, and when
 * the tab comes back. Opening the panel loads the 20 newest, in the page's
 * language. `open` / `setOpen` belong to the Navbar, so only one header popup
 * is open at a time.
 */
const BELL = "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0"
const INTL = { fr: "fr-FR", en: "en-GB", ar: "ar-TN-u-nu-latn" }
// Links written for the app that have no page of their own on the site.
const SITE_LINK = { "/support": "/compte/aide" }

function ago(iso, locale) {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ""
  const s = (d.getTime() - Date.now()) / 1000
  const a = Math.abs(s)
  const rtf = new Intl.RelativeTimeFormat(INTL[locale] || "fr-FR", { numeric: "auto" })
  if (a < 60) return rtf.format(0, "second")
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute")
  if (a < 86400) return rtf.format(Math.round(s / 3600), "hour")
  if (a < 7 * 86400) return rtf.format(Math.round(s / 86400), "day")
  return new Intl.DateTimeFormat(INTL[locale] || "fr-FR", { day: "numeric", month: "short" }).format(d)
}

export default function NotificationBell({ open, setOpen }) {
  const t = useT(common)
  const locale = useLocale()
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState(null) // null = not loaded yet
  const [error, setError] = useState(false)

  const loadSummary = useCallback(async () => {
    try {
      const r = await fetch("/api/account/notifications/summary", { cache: "no-store" })
      if (r.ok) setUnread(Number((await r.json())?.unread) || 0)
    } catch {}
  }, [])

  useEffect(() => {
    loadSummary()
    const tick = () => document.visibilityState === "visible" && loadSummary()
    const id = setInterval(tick, 60_000)
    document.addEventListener("visibilitychange", tick)
    window.addEventListener("focus", tick)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", tick)
      window.removeEventListener("focus", tick)
    }
  }, [loadSummary])

  useEffect(() => {
    if (!open) return
    let gone = false
    setError(false)
    fetch(`/api/account/notifications?take=20&lang=${locale}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((rows) => { if (!gone) setItems(Array.isArray(rows) ? rows : []) })
      .catch(() => { if (!gone) setError(true) })
    loadSummary()
    return () => { gone = true }
  }, [open, locale, loadSummary])

  const post = (p) => fetch(`/api/account/notifications/${p}`, { method: "POST", keepalive: true }).catch(() => {})
  const markAll = () => {
    post("read-all")
    const now = new Date().toISOString()
    setItems((l) => l?.map((n) => ({ ...n, readAt: n.readAt || now })))
    setUnread(0)
  }
  const openOne = (n) => {
    if (!n.readAt) {
      post(`${encodeURIComponent(n.id)}/read`)
      setItems((l) => l?.map((x) => (x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x)))
      setUnread((u) => Math.max(0, u - 1))
    }
    setOpen(false)
  }

  const label = unread ? t("notifOpenN", { n: unread }) : t("notifOpen")
  return (
    <div style={{ position: "relative", flex: "none" }} data-notif>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="notif-panel"
        className="pill"
        style={{ position: "relative", width: 36, height: 36, borderRadius: "50%", border: "1px solid var(--line-2)", background: open ? "rgba(0,0,0,0.08)" : "transparent", color: "var(--ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0 }}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={BELL} /></svg>
        {unread > 0 && (
          <span data-notif-badge aria-hidden="true" style={{ position: "absolute", top: -4, insetInlineEnd: -4, minWidth: 18, height: 18, padding: "0 5px", borderRadius: 999, background: "var(--red)", color: "#FFFFFF", fontSize: 10.5, fontWeight: 800, lineHeight: "18px", textAlign: "center", border: "2px solid var(--card)", boxSizing: "content-box" }}>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div id="notif-panel" className="notif-panel" role="region" aria-label={t("notifTitle")}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontWeight: 800, fontSize: 14 }}>{t("notifTitle")}</span>
            <div style={{ flex: 1 }} />
            {unread > 0 && (
              <button type="button" onClick={markAll} data-notif-readall className="link-soft" style={{ background: "transparent", border: "none", padding: 0, fontSize: 12.5, fontWeight: 700, color: "var(--gold-dark)" }}>
                {t("notifMarkAll")}
              </button>
            )}
          </div>
          <div className="notif-list">
            {error ? (
              <p style={{ margin: 0, padding: "22px 16px", fontSize: 13, color: "var(--muted)" }}>{t("notifError")}</p>
            ) : items === null ? (
              <div aria-hidden="true" style={{ padding: 14, display: "grid", gap: 10 }}>
                {[0, 1, 2].map((i) => <div key={i} style={{ height: 44, borderRadius: 10, background: "var(--line)" }} />)}
              </div>
            ) : items.length === 0 ? (
              <p data-notif-empty style={{ margin: 0, padding: "22px 16px", fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>{t("notifEmpty")}</p>
            ) : (
              items.map((n) => {
                const body = (
                  <>
                    <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", flex: "none", marginTop: 6, background: n.readAt ? "transparent" : "var(--red)" }} />
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ display: "block", fontSize: 13, fontWeight: n.readAt ? 600 : 800, color: "var(--ink)" }}>{n.title}</span>
                      {n.body && <span className="notif-body" style={{ display: "block", fontSize: 12.5, color: "var(--muted-2)", lineHeight: 1.5, marginTop: 2 }}>{n.body}</span>}
                      <span style={{ display: "block", fontSize: 11.5, color: "var(--muted)", marginTop: 4 }}>{ago(n.createdAt, locale)}</span>
                    </span>
                  </>
                )
                const rowStyle = { display: "flex", gap: 10, alignItems: "flex-start", padding: "11px 14px", textAlign: "start", width: "100%", background: "transparent", borderTop: 0, borderLeft: 0, borderRight: 0, borderBottom: "1px solid var(--line)", font: "inherit", cursor: "pointer" }
                const href = n.link ? SITE_LINK[n.link] || n.link : null
                return href ? (
                  <Link key={n.id} href={href} prefetch={false} onClick={() => openOne(n)} className="row-hover" data-notif-item={n.readAt ? "read" : "unread"} style={rowStyle}>{body}</Link>
                ) : (
                  <button key={n.id} type="button" onClick={() => openOne(n)} className="row-hover" data-notif-item={n.readAt ? "read" : "unread"} style={rowStyle}>{body}</button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
