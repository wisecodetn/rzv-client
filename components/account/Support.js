"use client"
import Link from "@/components/Link"

import { useState } from "react"
import { errorText } from "@/lib/errors"
import { fmtDate } from "@/lib/i18n"
import { LoadError, useAccountFetch, apiError, useAccountT } from "./shared"

/* Aide & support — the customer's side of the ticket queue the admin already
   had. The model and the service always carried a `client` requester; only the
   door was missing, so a customer had no way to reach anyone but e-mail. */

const CATEGORIES = [
  { v: "reservation", l: "catBooking" },
  { v: "compte", l: "catAccount" },
  { v: "facturation", l: "catBilling" },
  { v: "technique", l: "catTech" },
  { v: "autre", l: "catOther" },
]

const STATUS = {
  open: { l: "tOpen", c: "var(--gold-dark)", bg: "rgba(0,0,0,0.11)" },
  pending: { l: "tPending", c: "var(--green)", bg: "var(--green-soft)" },
  resolved: { l: "tResolved", c: "var(--green)", bg: "var(--green-soft)" },
  closed: { l: "tClosed", c: "var(--muted)", bg: "var(--surface-2)" },
}

const when = (locale, iso) => (iso ? fmtDate(locale, iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "")

const card = {
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: 16,
  padding: 18,
}
const input = {
  width: "100%",
  background: "var(--bg)",
  border: "1px solid var(--line-2)",
  borderRadius: 11,
  padding: "11px 13px",
  fontSize: 13.5,
  color: "var(--ink)",
  outline: "none",
  fontFamily: "inherit",
}

export function Support() {
  const { t, locale } = useAccountT()
  const [open, setOpen] = useState(null)
  const [composing, setComposing] = useState(false)
  const [form, setForm] = useState({ subject: "", category: "reservation", message: "" })
  const [reply, setReply] = useState("")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")

  // An outage is said as such — it used to read as "no request yet".
  const { data, error: loadErr, reload: load } = useAccountFetch("support/tickets")
  const tickets = loadErr ? null : Array.isArray(data) ? data : data ? [] : null

  const openThread = async (id) => {
    setErr("")
    try {
      const r = await fetch(`/api/account/support/tickets/${id}`)
      if (!r.ok) throw new Error()
      setOpen(await r.json())
    } catch {
      setErr(t("openFailed"))
    }
  }

  const send = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr("")
    try {
      const r = await fetch("/api/account/support/tickets", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      })
      const d = await r.json().catch(() => null)
      if (!r.ok) throw apiError(d, t("sendFailed"))
      setForm({ subject: "", category: "reservation", message: "" })
      setComposing(false)
      setOpen(d)
      load()
    } catch (e2) {
      setErr(errorText(e2, t("sendFailed"), locale))
    } finally {
      setBusy(false)
    }
  }

  const answer = async (e) => {
    e.preventDefault()
    if (!reply.trim()) return
    setBusy(true)
    setErr("")
    try {
      const r = await fetch(`/api/account/support/tickets/${open.id}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: reply }),
      })
      const d = await r.json().catch(() => null)
      if (!r.ok) throw apiError(d, t("sendFailed"))
      setReply("")
      setOpen(d)
      load()
    } catch (e2) {
      setErr(errorText(e2, t("sendFailed"), locale))
    } finally {
      setBusy(false)
    }
  }

  /* ---- one conversation ---- */
  if (open) {
    const st = STATUS[open.status] || STATUS.open
    return (
      <div>
        <button
          onClick={() => setOpen(null)}
          style={{ background: "none", border: "none", color: "var(--gold-dark)", fontWeight: 700, fontSize: 13, cursor: "pointer", padding: 0, marginBottom: 14 }}
        >
          <span className="flip-rtl" aria-hidden="true">‹</span> {t("allRequests")}
        </button>

        <div style={{ ...card, marginBottom: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{open.subject}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                {open.ref} · {t("openedOn", { date: when(locale, open.createdAt) })}
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "5px 11px", background: st.bg, color: st.c }}>
              {t(st.l)}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {open.messages.map((m) => {
            const mine = m.author === "requester"
            return (
              <div
                key={m.id}
                style={{
                  ...card,
                  padding: "13px 15px",
                  marginInlineStart: mine ? 28 : 0,
                  marginInlineEnd: mine ? 0 : 28,
                  background: mine ? "var(--surface-2)" : "var(--card)",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: mine ? "var(--muted-2)" : "var(--gold-dark)", marginBottom: 5 }}>
                  {mine ? t("you") : m.authorName || t("team")} · {when(locale, m.at)}
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink)", whiteSpace: "pre-wrap" }}>{m.body}</div>
                {m.attachments?.length > 0 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    {m.attachments.map((a) => (
                      <a key={a} href={a} title={t("attachmentTitle")} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "var(--gold-dark)", fontWeight: 700 }}>
                        {t("attachment")}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {open.status === "closed" ? (
          <div style={{ ...card, marginTop: 14, textAlign: "center", fontSize: 13, color: "var(--muted)" }}>
            {t("closedText")}
          </div>
        ) : (
          <form onSubmit={answer} style={{ ...card, marginTop: 14 }}>
            <textarea
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={t("replyPh")}
              style={{ ...input, resize: "vertical" }}
            />
            {err && <div style={{ color: "var(--red)", fontSize: 12.5, fontWeight: 700, marginTop: 8 }}>{err}</div>}
            <button
              type="submit"
              disabled={busy || !reply.trim()}
              style={{ marginTop: 10, background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 11, padding: "11px 20px", fontWeight: 800, fontSize: 13, cursor: "pointer", opacity: busy || !reply.trim() ? 0.5 : 1 }}
            >
              {busy ? t("sending") : t("send")}
            </button>
          </form>
        )}
      </div>
    )
  }

  /* ---- the list ---- */
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 style={{ fontFamily: "var(--serif)", fontSize: 23, margin: 0 }}>{t("help")}</h1>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 3 }}>
            {t("helpSub")}
          </div>
        </div>
        {!composing && (
          <button
            onClick={() => setComposing(true)}
            style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 11, padding: "11px 18px", fontWeight: 800, fontSize: 13, cursor: "pointer", flex: "none" }}
          >
            {t("newRequest")}
          </button>
        )}
      </div>

      {composing && (
        <form onSubmit={send} style={{ ...card, marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".04em" }}>
              {t("about")}
            </div>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} style={input}>
              {CATEGORIES.map((c) => (
                <option key={c.v} value={c.v}>{t(c.l)}</option>
              ))}
            </select>
          </label>

          <label style={{ display: "block", marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".04em" }}>
              {t("subject")}
            </div>
            <input
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder={t("subjectPh")}
              required
              style={input}
            />
          </label>

          <label style={{ display: "block" }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".04em" }}>
              {t("message")}
            </div>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder={t("messagePh")}
              required
              style={{ ...input, resize: "vertical" }}
            />
          </label>

          {err && <div style={{ color: "var(--red)", fontSize: 12.5, fontWeight: 700, marginTop: 10 }}>{err}</div>}

          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button
              type="button"
              onClick={() => { setComposing(false); setErr("") }}
              style={{ background: "transparent", border: "1px solid var(--line-2)", color: "var(--muted-2)", borderRadius: 11, padding: "11px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
            >
              {t("cancel")}
            </button>
            <div style={{ flex: 1 }} />
            <button
              type="submit"
              disabled={busy}
              style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 11, padding: "11px 22px", fontWeight: 800, fontSize: 13, cursor: "pointer", opacity: busy ? 0.6 : 1 }}
            >
              {busy ? t("sending") : t("sendRequest")}
            </button>
          </div>
        </form>
      )}

      {loadErr && <LoadError error={loadErr} reload={load} />}
      {tickets === null && !loadErr && <div style={{ ...card, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>{t("loading")}</div>}

      {tickets?.length === 0 && !composing && (
        <div style={{ ...card, textAlign: "center", padding: "38px 20px" }}>
          <div style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 6 }}>{t("noRequest")}</div>
          <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>
            {t("replyTime")}
            <br />
            {t("faqBefore")}
            <Link href="/faqs" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("helpCentre")}</Link>{t("faqAfter")}
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(tickets || []).map((tk) => {
          const st = STATUS[tk.status] || STATUS.open
          return (
            <button
              key={tk.id}
              onClick={() => openThread(tk.id)}
              style={{ ...card, display: "flex", alignItems: "center", gap: 12, textAlign: "start", cursor: "pointer", width: "100%" }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tk.subject}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>
                  {tk.ref} · {t("messages", { n: tk.messageCount })} · {when(locale, tk.lastReplyAt || tk.createdAt)}
                </div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "5px 11px", background: st.bg, color: st.c, flex: "none" }}>
                {t(st.l)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
