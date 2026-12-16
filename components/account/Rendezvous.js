"use client"
import { useState, useEffect, useRef } from "react"
import { useCatalog } from "@/components/CatalogProvider"
import Link from "@/components/Link"
import { useDialogFocus } from "@/lib/use-dialog-focus"
import { errorText } from "@/lib/errors"
import { criterionLabel } from "@/lib/salon-i18n"
import { Card, H, STATUS, dMo, dDd, dTime, dFull, dLong, durLabel, payInfo, onQuoteBooking, useAccountFetch, LoadError, accountAction, apiError, Empty, useAccountT, windowText } from "./shared"
import Phone from "@/components/Phone"

/** Who does it: every member's first name (a shared booking has several). */
const whoDoesIt = (b) => (b.staffNames?.length ? b.staffNames : [b.staff?.name]).filter(Boolean).map((n) => n.split(" ")[0]).join(", ")

/* ── Liste d'attente ─────────────────────────────────────────────────
   Requests the customer made instead of booking a créneau. Shown only when
   there are some; a freed slot the salon proposes appears here with the time
   it is held until. */
const WL_STATUS = {
  waiting: { l: "wlWaiting", c: "var(--gold-dark)", bg: "var(--accent-soft)" },
  invited: { l: "wlInvited", c: "var(--green)", bg: "var(--green-soft)" },
  declined: { l: "wlDeclined", c: "var(--muted)", bg: "var(--accent-soft)" },
}

function WaitlistRequests() {
  const { t, locale } = useAccountT()
  const { data, reload } = useAccountFetch("waitlist")
  const [leaving, setLeaving] = useState(null)
  const rows = Array.isArray(data) ? data : []
  if (!rows.length) return null

  const leave = async (w) => {
    if (!window.confirm(t("confirmLeave", { service: w.service, salon: w.salon?.name || "" }))) return
    setLeaving(w.id)
    // Only refreshed on success — a failed request used to look like it worked.
    const err = await accountAction(`/api/account/waitlist/${w.id}`, "DELETE", t("leaveFailed"), locale)
    setLeaving(null)
    if (err) window.alert(err)
    else reload()
  }

  return (
    <>
      <div style={{ fontWeight: 800, fontSize: 11, marginTop: 26, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t("waitlist")}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
        {rows.map((w) => {
          const st = WL_STATUS[w.status] || WL_STATUS.waiting
          return (
            <Card key={w.id} style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ fontWeight: 800, fontSize: 14, minWidth: 0 }}>{w.service}</div>
                <span style={{ fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "4px 12px", background: st.bg, color: st.c, whiteSpace: "nowrap" }}>{t(st.l)}</span>
                <span style={{ flex: 1 }} />
                <button onClick={() => leave(w)} disabled={leaving === w.id} style={{ background: "transparent", border: "1px solid var(--line-strong)", color: "var(--muted-2)", borderRadius: 10, padding: "7px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
                  {leaving === w.id ? t("leaving") : t("leave")}
                </button>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 5 }}>
                {w.salon?.slug ? (
                  <Link href={`/salon/${w.salon.slug}`} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{w.salon.name}</Link>
                ) : (
                  w.salon?.name
                )}
                {" · "}{t("availability")}<b style={{ color: "var(--muted-2)" }}>{windowText(locale, t, w.window)}</b>
              </div>
              {w.offer && (
                <div style={{ fontSize: 12.5, color: "var(--green)", fontWeight: 700, marginTop: 7, lineHeight: 1.6 }}>
                  {t("offerBefore")}<span className="cap-first">{dLong(locale, w.offer.startAt)}</span>{t("offerAt", { time: dTime(locale, w.offer.startAt) })}{t("offerHold", { time: dTime(locale, w.offer.holdUntil) })}
                  {w.salon?.phone ? (
                    <>{t("callBefore")}<Phone value={w.salon.phone} link title={t("callTitle", { name: w.salon.name || t("theSalon") })} style={{ color: "var(--green)", textDecoration: "underline" }} />{t("callAfter")}</>
                  ) : (
                    t("willContact")
                  )}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </>
  )
}

/* ── Mes rendez-vous ─────────────────────────────────────────────── */
export function Rendezvous() {
  const { t, locale } = useAccountT()
  const { data, loading, error, reload } = useAccountFetch("bookings")
  const { getCity } = useCatalog()
  const [cancelling, setCancelling] = useState(null)
  const [reviewing, setReviewing] = useState(null) // the past booking being rated
  const upcoming = data?.upcoming || []
  const past = data?.past || []

  const cancel = async (b) => {
    if (!window.confirm(t("confirmCancel", { service: b.service, date: dFull(locale, b.startAt) }))) return
    setCancelling(b.id)
    const err = await accountAction(`/api/account/bookings/${b.id}/cancel`, "POST", t("cancelFailed"), locale)
    setCancelling(null)
    if (err) window.alert(err)
    // Refused or done, the list is re-read: a booking that changed meanwhile
    // (started, cancelled by the salon) must not keep stale buttons.
    reload()
  }

  return (
    <>
      <H>{t("rdvTitle")}</H>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>{t("rdvSub")}</div>

      {loading ? (
        <Card role="status" style={{ textAlign: "center", padding: "30px 20px", color: "var(--muted)", fontSize: 13 }}>{t("loading")}</Card>
      ) : error ? (
        <LoadError error={error} reload={reload} />
      ) : upcoming.length === 0 ? (
        <Empty title={t("noUpcoming")} sub={t("noUpcomingSub")} cta={t("bookAppointment")} href="/salons" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4, minWidth: 0 }}>
          {upcoming.map((b) => {
            // Started and not closed yet: "en cours", not its booking status.
            const st = b.inProgress ? { l: "inProgress", c: "var(--green)", bg: "var(--green-soft)" } : STATUS[b.status] || STATUS.pending
            const pay = payInfo(t, b)
            // The city in the page's language (catalogue), the stored name otherwise.
            const where = [b.salon?.area, getCity(b.salon?.citySlug)?.name || b.salon?.city].filter(Boolean).join(locale === "ar" ? "، " : ", ")
            return (
              <Card key={b.id} style={{ minWidth: 0, padding: 0, overflow: "hidden" }}>
                <div style={{ display: "flex", gap: 16, padding: 18, flexWrap: "wrap", minWidth: 0 }}>
                  <div style={{ width: 58, textAlign: "center", background: "var(--bg)", borderRadius: 12, padding: "10px 0", flex: "none", alignSelf: "flex-start" }}>
                    <div style={{ fontSize: 10, color: "var(--muted)", fontWeight: 800, textTransform: "uppercase" }}>{dMo(locale, b.startAt)}</div>
                    <div style={{ fontSize: 20, fontWeight: 800 }}>{dDd(b.startAt)}</div>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                      <div style={{ fontWeight: 800, fontSize: 14.5, minWidth: 0 }}>
                        {b.service}
                        {b.staff?.name && <span style={{ fontWeight: 600, fontSize: 13, color: "var(--muted-2)" }}> · {t("withStaff", { name: whoDoesIt(b) })}</span>}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "4px 12px", background: st.bg, color: st.c, whiteSpace: "nowrap" }}>{t(st.l)}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--muted-2)", marginTop: 5, fontWeight: 600 }}>
                      {t("dateAt", { date: dLong(locale, b.startAt), time: dTime(locale, b.startAt) })} · {durLabel(locale, b.durationMin)}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3 }}>
                      <Link href={`/salon/${b.salon?.slug}`} title={b.salon?.name || "Rezervy"} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{b.salon?.name}</Link>
                      {b.salon?.address ? <> · <bdi dir="auto">{b.salon.address}</bdi></> : ""}{where ? `${locale === "ar" ? "، " : ", "}${where}` : ""}
                    </div>
                    {b.bookedAs && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{t("bookedAs", { name: b.bookedAs })}</div>}
                    <div style={{ fontSize: 12.5, color: pay.c, fontWeight: 700, marginTop: 6 }}>{pay.t}</div>
                    <div style={{ fontSize: 11, color: "var(--faint)", marginTop: 4 }}>{t("ref", { ref: b.ref })}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 9, alignItems: "center", flexWrap: "wrap", padding: "11px 18px", borderTop: "1px solid var(--line-soft)", background: "var(--bg)" }}>
                  {b.salon?.phone && (
                    <Phone value={b.salon.phone} link title={t("callTitle", { name: b.salon.name || t("theSalon") })} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "var(--muted-2)", border: "1px solid var(--line-strong)", borderRadius: 10, padding: "8px 13px" }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                      {b.salon.phone}
                    </Phone>
                  )}
                  <Link href={`/salon/${b.salon?.slug}`} title={b.salon?.name || "Rezervy"} style={{ fontSize: 12, fontWeight: 700, color: "var(--gold-dark)", border: "1px solid var(--accent-line)", borderRadius: 10, padding: "8px 13px" }}>{t("seeSalon")}</Link>
                  <span style={{ flex: 1 }} />
                  {/* The line follows the state: cancellable before the start, under way once started. */}
                  <span style={{ fontSize: 11, color: "var(--faint)" }}>{b.canCancel ? t("cancellableUntil") : b.inProgress ? t("inProgressNote") : ""}</span>
                  {b.canCancel && (
                    <Link href={`/salon/${b.salon?.slug}/reserver?resched=${b.id}`} title={t("reschedTitle")} className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 10, padding: "8px 14px", fontWeight: 800, fontSize: 12, whiteSpace: "nowrap", flex: "none" }}>
                      {t("resched")}
                    </Link>
                  )}
                  {b.canCancel && (
                    <button onClick={() => cancel(b)} disabled={cancelling === b.id} style={{ background: "transparent", border: "1px solid var(--red-soft)", color: "var(--red)", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap", flex: "none", cursor: "pointer" }}>
                      {cancelling === b.id ? t("cancelling") : t("cancel")}
                    </button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <WaitlistRequests />

      {past.length > 0 && (
        <>
          <div style={{ fontWeight: 800, fontSize: 11, marginTop: 26, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t("history")}</div>
          <Card style={{ marginTop: 10, padding: 0, overflow: "hidden" }}>
            {past.map((b, i) => {
              const st = STATUS[b.status] || STATUS.completed
              return (
                <div key={b.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "13px 18px", borderBottom: i < past.length - 1 ? "1px solid var(--line-soft)" : "none", fontSize: 13, flexWrap: "wrap" }}>
                  <div style={{ color: "var(--muted)", width: 110, fontSize: 12.5, flex: "none" }}>
                    {dFull(locale, b.startAt)}
                    <div style={{ fontSize: 11.5, color: "var(--faint)" }}><bdi dir="ltr">{dTime(locale, b.startAt)}</bdi></div>
                  </div>
                  <div style={{ fontWeight: 700, flex: 1, minWidth: 140 }}>
                    {b.service}
                    {b.staff?.name && <span style={{ fontWeight: 500, color: "var(--muted)" }}> · {t("withStaff", { name: whoDoesIt(b) })}</span>}
                    {b.salon?.name && <div style={{ fontWeight: 600, fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{b.salon.name}</div>}
                    {b.bookedAs && <div style={{ fontWeight: 500, fontSize: 11.5, color: "var(--faint)", marginTop: 2 }}>{t("bookedAs", { name: b.bookedAs })}</div>}
                  </div>
                  <span style={{ fontSize: 10.5, fontWeight: 800, borderRadius: 999, padding: "3px 10px", background: st.bg, color: st.c }}>{t(st.l)}</span>
                  <div style={{ color: "var(--muted)", fontSize: 12.5 }}>
                    {onQuoteBooking(b) ? t("onQuote") : t("amount", { n: b.amountTnd })}
                    {b.payment === "refund" && <span style={{ color: "var(--faint)", fontSize: 11.5 }}>{t("refundNote")}</span>}
                    {b.payment === "deposit" && <span style={{ color: "var(--faint)", fontSize: 11.5 }}>{t("depositNote", { n: b.depositTnd })}</span>}
                  </div>
                  {b.review && (
                    <span title={b.review.text} style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>
                      {t("yourReview")}<b style={{ color: "var(--gold-dark)" }}>★ {b.review.stars}/5</b>
                    </span>
                  )}
                  {b.canReview && (
                    <button onClick={() => setReviewing(b)} style={{ fontSize: 12, fontWeight: 800, color: "var(--gold-dark)", background: "none", border: "1px solid var(--line-strong)", borderRadius: 9, padding: "6px 12px", cursor: "pointer", whiteSpace: "nowrap" }}>
                      {b.review ? t("editReview") : t("leaveReview")}
                    </button>
                  )}
                  {b.salon && <Link href={`/salon/${b.salon.slug}/reserver`} style={{ fontSize: 12, color: "var(--gold-dark)", fontWeight: 700, whiteSpace: "nowrap" }}>{t("bookAgain")}</Link>}
                </div>
              )
            })}
          </Card>
        </>
      )}

      {reviewing && (
        <ReviewModal
          booking={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => { setReviewing(null); reload() }}
        />
      )}
    </>
  )
}

/* ── Laisser un avis ─────────────────────────────────────────────────
   Only reachable from a completed appointment, so a rating is always tied to a
   visit that actually happened. */
const CRITERIA = ["welcome", "cleanliness", "quality", "value"]

function Stars({ value, onChange, label }) {
  const { t } = useAccountT()
  return (
    <div role="group" aria-label={label} style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={t("starOf", { n })}
          aria-pressed={n === value}
          // Empty stars are outlined and drawn in --faint: the old hairline grey
          // was 1.3:1, an unreadable control (non-text contrast needs 3:1).
          style={{ background: "none", border: "none", cursor: "pointer", padding: 2, fontSize: 20, lineHeight: 1, color: n <= value ? "var(--gold)" : "var(--faint)" }}
        >
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  )
}

function ReviewModal({ booking, onClose, onDone }) {
  const boxRef = useRef(null)
  const { t, locale } = useAccountT()
  useDialogFocus(true, boxRef)
  // Escape closes, like every other dialog on the site.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])
  const prev = booking.review
  const [scores, setScores] = useState({
    welcome: prev?.welcome ?? 0,
    cleanliness: prev?.cleanliness ?? 0,
    quality: prev?.quality ?? 0,
    value: prev?.value ?? 0,
  })
  const [text, setText] = useState(prev?.text ?? "")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const complete = CRITERIA.every((k) => scores[k] > 0) && text.trim().length >= 10

  const submit = async () => {
    setBusy(true)
    setErr("")
    try {
      const res = await fetch(`/api/account/bookings/${booking.id}/review`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...scores, text: text.trim() }),
      })
      const d = await res.json().catch(() => null)
      if (!res.ok) throw apiError(d, t("reviewFailed"))
      onDone()
    } catch (e) {
      setErr(errorText(e, t("reviewFailed"), locale))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 90 }}>
      <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="review-title" onClick={(e) => e.stopPropagation()} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, width: "100%", maxWidth: 460, padding: 22, maxHeight: "90vh", overflow: "auto", outline: "none" }}>
        <h2 id="review-title" style={{ fontWeight: 800, fontSize: 16, margin: 0 }}>
          {t(prev ? "reviewEditTitle" : "reviewTitle", { salon: booking.salon?.name || "" })}
        </h2>
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>
          {booking.service} · {dFull(locale, booking.startAt)}
        </div>

        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {CRITERIA.map((key) => {
            const label = criterionLabel(locale, { key })
            return (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ fontSize: 13, fontWeight: 600, flex: 1, minWidth: 150 }}>{label}</div>
              <Stars label={label} value={scores[key]} onChange={(n) => setScores((s) => ({ ...s, [key]: n }))} />
            </div>
            )
          })}
        </div>

        <textarea
          aria-label={t("reviewLabel")}
          aria-describedby="review-help"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          placeholder={t("reviewPh")}
          style={{ width: "100%", marginTop: 14, background: "var(--bg)", border: "1px solid var(--line-2)", borderRadius: 10, padding: "10px 12px", fontSize: 13, color: "var(--ink)", outline: "none", resize: "vertical", fontFamily: "inherit" }}
        />
        <div id="review-help" style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4 }}>
          {t("reviewHelp")}
          {prev ? t("reviewReplace") : t("reviewLater")}
        </div>
        {err && <div role="alert" style={{ fontSize: 12.5, color: "var(--red)", fontWeight: 700, marginTop: 8 }}>{err}</div>}

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
          <button onClick={onClose} disabled={busy} style={{ background: "none", border: "1px solid var(--line-strong)", borderRadius: 10, padding: "10px 16px", fontSize: 12.5, fontWeight: 700, color: "var(--muted-2)", cursor: "pointer" }}>
            {t("cancel")}
          </button>
          <button onClick={submit} disabled={!complete || busy} style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 12.5, fontWeight: 800, cursor: complete && !busy ? "pointer" : "default", opacity: complete && !busy ? 1 : 0.55 }}>
            {busy ? t("sending") : prev ? t("reviewUpdate") : t("reviewPublish")}
          </button>
        </div>
      </div>
    </div>
  )
}
