"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "@/components/Link"
import { useLocale, useLocalePath, useRouter, useT } from "./LocaleProvider"
import { useAuth } from "./AuthProvider"
import { flatServices } from "@/lib/salon-utils"
import { DEFAULT_LOCALE, fmtDate } from "@/lib/i18n"
import { duration, reviewsLabel } from "@/lib/salon-i18n"
import booking from "@/messages/booking"
import common from "@/messages/common"
import { savePending, clearPending, loadPending } from "@/lib/pending-booking"
import WaitlistJoin from "./salon/WaitlistJoin"
import AboChooser from "./salon/AboChooser"
import { errorText } from "@/lib/errors"
import { scrollBehavior } from "@/lib/motion"
import { isOnQuote, priceText as priceTextIn } from "@/lib/price"
import Phone, { ltr } from "@/components/Phone"

const fmtDFr = (m) => (m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : "") : m + " min")
/** A duration in minutes, in the page's language ("1h30" / "1 h 30 min" / "1 س 30 د"). */
const fmtDuration = (locale, m) => duration(locale, fmtDFr(m))
const T = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")
const sel = (on) => (on ? ["var(--ink)", "var(--line-soft)"] : ["var(--line-2)", "var(--card)"])
// Slots come from the API — the salon's own hours, its agenda and the chosen
// service's duration. A fixed 9h–17h30 grid was wrong for every salon that
// closes at another hour.
/** An API failure as an Error that keeps its code (lib/errors.js words it per language). */
const apiError = (data, fallback) => Object.assign(new Error(data?.message || fallback), { code: data?.code })
const lbl = { fontSize: 11, color: "var(--muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }

/** A numbered step: filled and ticked once done, with an optional action ("Modifier"). */
function StepHead({ n, title, done, sub, action }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span
        aria-hidden="true"
        style={{
          flex: "none", width: 26, height: 26, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 800,
          background: done ? "var(--ink)" : "transparent",
          color: done ? "var(--card)" : "var(--muted)",
          border: `1.5px solid ${done ? "var(--ink)" : "var(--line-strong)"}`,
        }}
      >
        {done ? "✓" : n}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 800 }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>{sub}</div>}
      </div>
      {action}
    </div>
  )
}
const stepBox = { padding: "18px 0", borderTop: "1px solid var(--line-soft)" }

/** Slots by time of day — a long row of times is hard to scan on a phone. */
const SLOT_PREVIEW = 8
const PERIODS = [
  ["morning", (m) => m < 12 * 60],
  ["afternoon", (m) => m >= 12 * 60 && m < 17 * 60],
  ["evening", (m) => m >= 17 * 60],
]

/** YYYY-MM-DD in the visitor's own timezone — the salon's calendar day. */
const dayKey = (dt) => {
  const p = (n) => String(n).padStart(2, "0")
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`
}

/* One-page booking (single prestation — matches the Rezervy reservation UI):
   prestation card = service + "Avec qui ?" avatar tiles + month calendar +
   créneaux. Sticky aside = recap + acompte + CTA. */
export default function BookingFlow({ salon, preselect = null, confirmOnArrival = false, paidSessionId = null, cancelSessionId = null, reschedId = null, aboId = null }) {
  const router = useRouter()
  const lp = useLocalePath()
  const locale = useLocale()
  const t = useT(booking)
  const tc = useT(common)
  const fmtD = (m) => fmtDuration(locale, m)
  const fmtDay = (d, opts) => fmtDate(locale, d, opts)
  /** A "sur devis" prestation (price 0): what the visitor is told instead of a total. */
  const QUOTE_NOTE = t("quoteNote")
  const CANCEL_RULE = tc("cancelRule")
  const priceText = (p) => priceTextIn(p, locale)
  const { user, ready: authReady } = useAuth()
  // Forfaits join the list as one more bookable prestation: the booking engine
  // books their services as a chain, at the forfait's price. Appended after the
  // services so existing indices — and restored selections — are unchanged.
  const flat = useMemo(
    () => [
      ...flatServices(salon),
      ...(salon.packages ?? [])
        .filter((pk) => (pk.services ?? []).length >= 2)
        .map((pk) => ({
          id: `pack:${pk.id}`,
          n: pk.n,
          d: pk.d,
          m: pk.m,
          p: pk.p,
          cat: t("customService"),
          // Different steps are often done by different people: the engine
          // assigns each one, so no single "avec qui" choice applies.
          who: [],
          isPack: true,
          packId: pk.id,
          serviceIds: pk.services.map((x) => x.id),
          contents: pk.services.map((x) => x.n),
        })),
    ],
    [salon, t],
  )
  const staff = salon.team

  // `preselect` is a service id from the salon page's "Réserver" link.
  const preIdx = useMemo(() => {
    if (preselect == null) return null
    const i = flat.findIndex((s) => String(s.id) === String(preselect))
    return i >= 0 ? i : null
  }, [flat, preselect])
  const [svcI, setSvcI] = useState(preIdx)
  const [staffId, setStaffId] = useState("any")
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }, [])
  const [ym, setYm] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [date, setDate] = useState(null)
  const [time, setTime] = useState(null)
  const [view, setView] = useState("pick") // "pick" → "recap" (résumé) → booked
  const [booked, setBooked] = useState(null) // the server-confirmed booking
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState("")
  const [promoInput, setPromoInput] = useState("")
  const [promo, setPromo] = useState(null)   // { code, discountTnd, totalTnd, … }
  const [promoErr, setPromoErr] = useState("")
  const [promoBusy, setPromoBusy] = useState(false)
  const restoredRef = useRef(false)
  const verifiedRef = useRef(false)
  const cancelledRef = useRef(false)
  // Reschedule mode (?resched=<bookingId>): the existing booking being moved,
  // or "missing" when it can't be rescheduled (past/cancelled/not yours).
  const [resched, setResched] = useState(null)
  const reschedRef = useRef(false)
  // A booking of several services (or a shared one, or a forfait) is moved as
  // it is — all its parts together, with their people: it stands in for the
  // prestation, and nobody is picked here.
  const [reschedSvc, setReschedSvc] = useState(null)
  // Who did it when the move started: the current time with that same person
  // is the current appointment, not a choice.
  const [reschedStaff, setReschedStaff] = useState(null)

  // Load the booking being rescheduled, lock its prestation, preselect its
  // praticien·ne, and open the calendar on its current month.
  useEffect(() => {
    if (!reschedId || reschedRef.current || !authReady) return
    if (!user) {
      router.push(`/connexion?next=${encodeURIComponent(lp(`/salon/${salon.slug}/reserver?resched=${reschedId}`))}`)
      return
    }
    reschedRef.current = true
    ;(async () => {
      try {
        const res = await fetch("/api/account/bookings")
        const data = await res.json().catch(() => null)
        const b = data?.upcoming?.find((x) => x.id === reschedId && x.canCancel)
        if (!b || b.salon?.slug !== salon.slug) { setResched("missing"); return }
        // The API sends the service alone and the person apart (`staff`).
        const svcName = b.service
        const i = flat.findIndex((s) => s.n === svcName)
        const names = (b.staffNames?.length ? b.staffNames : [b.staff?.name]).filter(Boolean)
        if (i < 0 || names.length > 1) {
          setReschedSvc({
            id: `resched:${b.id}`,
            n: b.service,
            // The label the page translates ("45 min", "2h15").
            d: b.durationMin >= 60 ? `${Math.floor(b.durationMin / 60)}h${b.durationMin % 60 ? String(b.durationMin % 60).padStart(2, "0") : ""}` : `${b.durationMin} min`,
            m: b.durationMin,
            p: b.amountTnd,
            cat: "",
            who: [],
            isPack: true,
            contents: names.length ? [names.map((n) => n.split(" ")[0]).join(", ")] : [b.service],
          })
        } else {
          const withWho = b.staff?.name
          const member = withWho ? staff.find((p) => p.n === withWho || p.n.split(" ")[0] === withWho) : null
          setSvcI(i)
          if (member && flat[i].who.includes(member.id)) {
            setStaffId(member.id)
            setReschedStaff(member.id)
          }
        }
        const cur = new Date(b.startAt)
        setYm({ y: cur.getFullYear(), m: cur.getMonth() })
        setResched(b)
      } catch {
        setResched("missing")
      }
    })()
  }, [reschedId, authReady, user, router, lp, salon.slug, flat, staff])

  /** Reschedule confirm: move the booking to the picked slot — no new
   *  reservation, no payment step (a paid deposit follows the booking). */
  const rescheduleBooking = async () => {
    if (!resched || resched === "missing") return
    setSubmitting(true)
    setSubmitErr("")
    try {
      const startAt = new Date(date)
      startAt.setHours(Math.floor(time / 60), time % 60, 0, 0)
      const res = await fetch(`/api/account/bookings/${resched.id}/reschedule`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          startAt: startAt.toISOString(),
          // Moved as it is (several parts, a forfait): its people stay — nothing sent.
          ...(reschedSvc
            ? {}
            : {
                staffId: staffId === "any" ? "any" : staffId,
                staffName: staffId === "any" ? "any" : staff.find((p) => p.id === staffId)?.n.split(" ")[0],
              }),
        }),
      })
      const data = await res.json().catch(() => null)
      if (res.status === 401) {
        router.push(`/connexion?next=${encodeURIComponent(lp(`/salon/${salon.slug}/reserver?resched=${reschedId}`))}`)
        return
      }
      if (!res.ok) {
        // Refused (time taken meanwhile, too soon, unchanged…): the picked time is
        // dropped and the calendar re-read, so nothing stale stays selected.
        setTime(null)
        setAvailTick((n) => n + 1)
        throw apiError(data, t("errResched"))
      }
      setBooked({ ...data, rescheduled: true })
    } catch (ex) {
      setSubmitErr(errorText(ex, t("errResched"), locale))
    } finally {
      setSubmitting(false)
    }
  }

  // Back from Stripe via "Retour" (?paycancel=1&session_id=…): the reservation
  // was created before the hand-off — delete it server-side so an abandoned
  // payment never leaves a booking behind. The pending selections survive, so
  // the restore effect below brings the résumé back for a retry.
  useEffect(() => {
    if (!cancelSessionId || cancelledRef.current || !authReady || !user) return
    cancelledRef.current = true
    fetch("/api/account/bookings/cancel-payment", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: cancelSessionId }),
    }).catch(() => {})
    setSubmitErr(t("payCancelled"))
  }, [cancelSessionId, authReady, user, t])

  // Back from Stripe Checkout (?paid=1&session_id=…): once the session cookie
  // is refreshed (authReady), verify server-side and show the confirmation.
  useEffect(() => {
    if (!paidSessionId || verifiedRef.current || !authReady) return
    if (!user) {
      router.push(`/connexion?next=${encodeURIComponent(lp(`/salon/${salon.slug}/reserver?paid=1&session_id=${paidSessionId}`))}`)
      return
    }
    verifiedRef.current = true
    ;(async () => {
      setSubmitting(true)
      try {
        const res = await fetch("/api/account/bookings/verify-payment", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId: paidSessionId }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok) throw apiError(data, t("errVerify"))
        clearPending()
        setBooked(data)
      } catch (ex) {
        setSubmitErr(errorText(ex, t("errVerify"), locale))
      } finally {
        setSubmitting(false)
      }
    })()
  }, [paidSessionId, authReady, user, router, lp, salon.slug, t, locale])

  // Restore a pending booking (saved before a login redirect, or an abandoned
  // tab) once auth state is known. Every restored field is re-validated; if we
  // arrived via ?confirm=1 and everything still holds, jump straight to the
  // résumé — the user never re-picks anything.
  // Carnet (subscription credit) choice — declared before the pending-booking
  // restore below, which sets it.
  const [memberships, setMemberships] = useState([])
  const [aboChoice, setAboChoice] = useState(aboId)
  const [useAbo, setUseAbo] = useState(!!aboId)
  useEffect(() => {
    if (!authReady || restoredRef.current || reschedId) return
    restoredRef.current = true
    const p = loadPending(salon.slug)
    if (!p) return
    const i = flat.findIndex((s) => s.n === p.svcName)
    if (i < 0) { clearPending(); return }
    const stf = p.staffId === "any" || flat[i].who.includes(p.staffId) ? p.staffId : "any"
    setSvcI(i)
    setStaffId(stf)
    if (p.aboId) { setAboChoice(p.aboId); setUseAbo(true) }
    // The saved selection is restored as-is; availability is fetched right
    // after and drops the slot if the salon no longer offers it. Re-deriving it
    // here would mean a second, divergent copy of the availability rules.
    const dt = p.dateISO ? new Date(p.dateISO) : null
    const validDate = dt && !isNaN(dt.getTime()) && dt >= today
    let validTime = false
    if (validDate) {
      setDate(dt)
      setYm({ y: dt.getFullYear(), m: dt.getMonth() })
      if (p.time != null) {
        const at = new Date(dt)
        at.setHours(Math.floor(p.time / 60), p.time % 60, 0, 0)
        validTime = at.getTime() > Date.now() + 15 * 60 * 1000
        if (validTime) setTime(p.time)
      }
    }
    if (confirmOnArrival && user && validDate && validTime) setView("recap")
  }, [authReady, user, salon.slug, flat, staff, today, confirmOnArrival, reschedId])

  const svc = reschedSvc ?? (svcI != null ? flat[svcI] : null)

  /* The customer's subscriptions (given by salons). One that includes this
     service here, with a credit left, can cover the visit: nothing to pay. */
  useEffect(() => {
    if (!user || reschedId) { setMemberships([]); return }
    let alive = true
    fetch("/api/account/memberships")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => alive && setMemberships(Array.isArray(d) ? d : []))
      .catch(() => {})
    return () => { alive = false }
  }, [user, reschedId])
  const aboOptions = useMemo(
    () =>
      svc && !svc.isPack
        ? memberships.filter(
            (m) => m.salon?.slug === salon.slug && m.status === "active" &&
              m.credits.some((c) => c.serviceId === String(svc.id) && c.left > 0),
          )
        : [],
    [memberships, svc, salon.slug],
  )
  const abo = aboOptions.find((m) => m.id === aboChoice) ?? aboOptions[0] ?? null
  const aboCredit = abo ? abo.credits.find((c) => c.serviceId === String(svc?.id)) : null
  const aboEnd = abo?.endsAt ? new Date(`${abo.endsAt}T00:00:00`) : null
  // A credit is paid for one period: the visit must fall inside it.
  const aboDateOk = !abo || !date || !aboEnd || date < aboEnd
  const covered = !!(useAbo && abo && aboCredit)

  const subtotal = svc ? svc.p : 0
  // The discount is whatever the SERVER said this code is worth for this basket.
  const discount = covered ? 0 : promo ? Math.min(promo.discountTnd, subtotal) : 0
  const total = covered ? 0 : Math.max(0, subtotal - discount)
  // Price 0 = "sur devis": the salon gives the price at the visit.
  const onQuote = !!svc && !covered && isOnQuote(svc.p)
  const totalM = svc ? svc.m : 0
  const durB = Math.max(totalM, 30)
  const elig = svc ? staff.filter((p) => svc.who.includes(p.id)) : staff

  /* Real availability, in two queries with different lifetimes: the month the
     visitor is LOOKING at (open/closed/full per day) and the day they have
     SELECTED (its slots). Fetching both from one call tied to the selected date
     meant the calendar only ever knew the 62 days after today — every later
     month came back empty and rendered as open, closed Mondays included. */
  const [item, setItem] = useState(null)
  useEffect(() => {
    setItem(
      !svc?.id
        ? null
        : reschedId
          // Moving a booking: its own steps, from the account (its time set aside); a
          // single service may change person ("any" or someone), a multi-part one never.
          ? `resched:${reschedSvc ? "" : staffId || ""}`
          : svc.isPack
          ? `pack:${svc.packId}`
          : staffId && staffId !== "any"
            ? `${svc.id}:${staffId}`
            : String(svc.id),
    )
  }, [svc?.id, staffId, reschedId, reschedSvc])

  // Bumped after a refusal: the month and the day are fetched again.
  const [availTick, setAvailTick] = useState(0)
  const [monthAvail, setMonthAvail] = useState(null)
  const [monthLoading, setMonthLoading] = useState(false)
  const [dayAvail, setDayAvail] = useState(null)
  const [availLoading, setAvailLoading] = useState(false)
  const [availErr, setAvailErr] = useState("")

  /** The selection as query params: a forfait by its id, services as items. */
  const target = (it) =>
    it.startsWith("resched:") ? (it.slice(8) ? { staffId: it.slice(8) } : {}) : it.startsWith("pack:") ? { pack: it.slice(5) } : { items: it }

  // Moving a booking asks the account: every time that would be free without it
  // (so it can shift by 15 min). Only its signed-in owner gets that answer.
  const ask = (qs) =>
    fetch(
      reschedId
        ? `/api/account/bookings/${encodeURIComponent(reschedId)}/availability?${qs}`
        : `/api/salon/${encodeURIComponent(salon.slug)}/availability?${qs}`,
    ).then(async (r) => {
      const d = await r.json().catch(() => null)
      if (!r.ok) throw apiError(d, t("errAvail"))
      return d
    })

  // The displayed month — refetched on every month change, which the single
  // effect never did.
  useEffect(() => {
    if (!item) { setMonthAvail(null); return }
    const first = new Date(ym.y, ym.m, 1)
    const from = first < today ? today : first
    const daysIn = new Date(ym.y, ym.m + 1, 0).getDate()
    let alive = true
    setMonthLoading(true)
    setAvailErr("")
    ask(new URLSearchParams({ ...target(item), date: dayKey(from), days: String(daysIn + 1) }))
      .then((d) => alive && setMonthAvail(d))
      .catch((e) => { if (alive) { setMonthAvail(null); setAvailErr(errorText(e, t("errAvail"), locale)) } })
      .finally(() => alive && setMonthLoading(false))
    return () => { alive = false }
  }, [salon.slug, item, ym.y, ym.m, t, locale, availTick])

  // The selected day's slots.
  useEffect(() => {
    if (!item || !date) { setDayAvail(null); return }
    let alive = true
    setAvailLoading(true)
    setAvailErr("")
    ask(new URLSearchParams({ ...target(item), date: dayKey(date), days: "1" }))
      .then((d) => alive && setDayAvail(d))
      .catch((e) => { if (alive) { setDayAvail(null); setAvailErr(errorText(e, t("errAvail"), locale)) } })
      .finally(() => alive && setAvailLoading(false))
    return () => { alive = false }
  }, [salon.slug, item, date, t, locale, availTick])

  /** Per-day state from the API calendar, keyed by YYYY-MM-DD. */
  const calByDay = useMemo(() => {
    const m = {}
    for (const c of monthAvail?.calendar ?? []) m[c.date] = c
    for (const c of dayAvail?.calendar ?? []) m[c.date] = c
    return m
  }, [monthAvail, dayAvail])

  /** Last bookable day, from the API (admin's booking horizon). */
  const maxDate = useMemo(() => {
    const src = monthAvail?.maxDate || dayAvail?.maxDate
    if (!src) return null
    const [y, m, d] = src.split("-").map(Number)
    return new Date(y, m - 1, d)
  }, [monthAvail, dayAvail])

  const dayInfo = (dt) => calByDay[dayKey(dt)] ?? null
  const isClosed = (dt) => dayInfo(dt)?.closed === true
  const isFull = (dt) => dayInfo(dt)?.full === true
  /** No answer yet for this day — never treat that as "open". */
  const isUnknown = (dt) => !!item && dayInfo(dt) === null

  // Slots for the selected day, straight from the API (already filtered for
  // lead time, staff and existing bookings).
  const slots = useMemo(() => {
    if (!date || !dayAvail || dayAvail.date !== dayKey(date)) return []
    return dayAvail.slots ?? []
  }, [dayAvail, date])
  const dateFull = date ? isFull(date) : false
  /** Nobody at the salon can perform this online (no team / nobody assigned) —
   *  not a full agenda, and not something a waiting list can fix. */
  const unbookable = monthAvail?.bookable === false || dayAvail?.bookable === false

  // Keep the chosen time across service/staff changes; the effect refetches and
  // a slot that no longer exists is dropped when the new list arrives.
  useEffect(() => {
    if (time != null && slots.length && !slots.includes(time)) setTime(null)
  }, [slots, time])

  const slotsRef = useRef(null)
  /** Periods whose slots are shown in full (reset when the day changes). */
  const [openPeriods, setOpenPeriods] = useState([])
  useEffect(() => setOpenPeriods([]), [date])
  /** Picking a day: show its slots — on a phone they are below the fold. */
  const pickDate = (dt) => {
    setDate(dt)
    setTime(null)
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 940px)").matches) {
      setTimeout(() => slotsRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" }), 60)
    }
  }

  const pickSvc = (i) => {
    const nextStaff = staffId !== "any" && !flat[i].who.includes(staffId) ? "any" : staffId
    setStaffId(nextStaff)
    setSvcI(i)
    setTime(null)
  }
  const pickStaff = (id) => {
    setStaffId(id)
    setTime(null)
  }

  /** The booking's current time, on its day, with the same people: not a move. */
  const isCurrentSlot = (m) => {
    if (!reschedId || !resched || resched === "missing" || !date) return false
    const cur = new Date(resched.startAt)
    if (dayKey(cur) !== dayKey(date) || cur.getHours() * 60 + cur.getMinutes() !== m) return false
    return !!reschedSvc || staffId === reschedStaff
  }
  const ready = svc && date && time != null && !isCurrentSlot(time) && !dateFull && !submitting && (!covered || aboDateOk)
  const hint = !svc ? t("hintService") : unbookable ? t("hintUnbookable") : !date ? t("hintDate") : dateFull ? t("dayFull") : time == null ? t("hintTime") : null

  /** Step 2/3: persist the selections, then either route a guest to sign-in
   *  (they come back on ?confirm=1 with everything restored) or show the résumé. */
  const goConfirm = () => {
    if (!ready) return
    if (reschedId) { rescheduleBooking(); return } // no recap/payment step — just move the slot
    savePending({
      salonSlug: salon.slug,
      svcName: svc.n,
      staffId,
      dateISO: date.toISOString(),
      time,
      aboId: covered ? abo.id : null,
    })
    if (authReady && !user) {
      router.push(`/connexion?next=${encodeURIComponent(lp(`/salon/${salon.slug}/reserver?confirm=1`))}`)
      return
    }
    setSubmitErr("")
    setView("recap")
    try { window.scrollTo({ top: 0 }) } catch {}
  }

  /** Step 4: final confirmation → real reservation on the API. */
  const createBooking = async () => {
    setSubmitting(true)
    setSubmitErr("")
    try {
      const startAt = new Date(date)
      startAt.setHours(Math.floor(time / 60), time % 60, 0, 0)
      const res = await fetch("/api/account/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          salonSlug: salon.slug,
          ...(svc.isPack ? { packageId: svc.packId } : { services: [svc.n] }),
          // The id decides who is booked; the first name only labels it "(avec X)".
          staffId: staffId === "any" ? "any" : staffId,
          staffName: staffId === "any" ? "any" : staff.find((p) => p.id === staffId)?.n.split(" ")[0],
          startAt: startAt.toISOString(),
          // Online payment is not offered yet, so the booking is always
          // settled at the salon. The API still supports Stripe; nothing in
          // the UI can reach it.
          payment: "onsite",
          promoCode: covered ? undefined : promo?.code || undefined,
          membershipId: covered ? abo.id : undefined,
        }),
      })
      const data = await res.json().catch(() => null)
      if (res.status === 401) {
        router.push(`/connexion?next=${encodeURIComponent(lp(`/salon/${salon.slug}/reserver?confirm=1`))}`)
        return
      }
      if (!res.ok) {
        // Slot no longer bookable (passed / taken meanwhile) → back to the
        // picker with the message visible, so the user chooses a new créneau.
        if (data?.code === "booking/bad-date" || data?.code === "booking/service-not-found" || data?.code === "booking/slot-taken") {
          setTime(null)
          setView("pick")
        }
        // Whatever the refusal, the times shown are re-read.
        setAvailTick((n) => n + 1)
        throw apiError(data, t("errBooking"))
      }
      // Card deposit → hand over to Stripe's hosted page; we come back on
      // ?paid=1 (verified server-side) or ?paycancel=1 (reservation deleted).
      // Pending stays saved so a cancelled payment restores the résumé.
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }
      clearPending()
      setBooked(data)
    } catch (ex) {
      setSubmitErr(errorText(ex, t("errBooking"), locale))
    } finally {
      setSubmitting(false)
    }
  }

  /** Ask the API what this code is worth for the current basket. */
  const applyPromo = async () => {
    const code = promoInput.trim()
    if (!code || !svc) return
    setPromoBusy(true)
    setPromoErr("")
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ salonSlug: salon.slug, code, services: svc.isPack ? svc.contents : [svc.n] }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw apiError(data, t("errPromo"))
      setPromo(data)
    } catch (ex) {
      setPromo(null)
      setPromoErr(errorText(ex, t("errPromo"), locale))
    } finally {
      setPromoBusy(false)
    }
  }
  const clearPromo = () => { setPromo(null); setPromoInput(""); setPromoErr("") }
  // A code is validated against a basket — changing the prestation invalidates it.
  useEffect(() => { setPromo(null); setPromoErr("") }, [svcI])

  const dateLabel = date ? fmtDay(date, { weekday: "short", day: "numeric", month: "short" }) : null
  // « Sans préférence »: once a time is picked, the salon's engine says who it
  // goes to (the same fair pick the booking makes) — shown before booking.
  const anyWho = useMemo(() => {
    if (staffId !== "any" || time == null || !date || dayAvail?.date !== dayKey(date)) return ""
    const ids = dayAvail?.slotStaff?.[time] ?? []
    const names = [...new Set(ids.map((id) => staff.find((p) => p.id === id)?.n?.split(" ")[0]).filter(Boolean))]
    return names.join(", ")
  }, [staffId, time, date, dayAvail, staff])
  const staffLabel = staffId === "any"
    ? (anyWho ? t("anyPicked", { name: anyWho }) : t("noPreference"))
    : staff.find((p) => p.id === staffId)?.n.split(" ")[0]

  if (booked) {
    const ref = booked.ref
    // The service, then who does it, in the page's language ("avec" / "with" / "مع").
    // Everyone who does it (a chain can be split between two people), first names.
    const who = [...new Set((booked.staffNames?.length ? booked.staffNames : [booked.staff?.name]).filter(Boolean).map((n) => n.split(" ")[0]))].join(", ")
    const bookedService = `${booked.service ?? ""}${who ? t("withWho", { name: who }) : ""}`
    return (
      <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 20, padding: "40px 30px", textAlign: "center", marginTop: 24, maxWidth: 560, marginInline: "auto" }}>
        <div style={{ width: 58, height: 58, borderRadius: "50%", background: "var(--green-soft)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
          <span style={{ color: "var(--green)", fontSize: 26, fontWeight: 800 }}>✓</span>
        </div>
        {/* Not "confirmée": the salon confirms it afterwards — the screen used to
            say both. Focus moves here, the button that was pressed is gone. */}
        <h2 ref={(el) => el?.focus()} tabIndex={-1} className="serif" style={{ fontSize: 24, margin: "16px 0 0", fontWeight: 400, outline: "none" }}>
          {booked.rescheduled ? t("sentResched") : t("sent")}
        </h2>
        <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 8, lineHeight: 1.7 }}>
          {bookedService}{time != null ? <> · {booked.rescheduled ? t("newSlot") : ""}{t("dateAt", { date: dateLabel, time: T(time) })}</> : null}<br />
          {t("reference")} <span style={{ fontWeight: 800, color: "var(--ink)" }}>{ref}</span><br />
          <b style={{ color: "var(--ink)" }}>{t("salonWillConfirm")}</b>{t("salonWillConfirmRest")}<br />
          {booked.payment === "deposit"
            ? <span style={{ color: "var(--green)", fontWeight: 700 }}>{t("depositPaid", { rest: booked.rescheduled ? t("depositStillValid") : t("balanceAtSalon") })}</span>
            : booked.amountTnd > 0
              ? <span>{t("payOnsite", { total: booked.amountTnd })}</span>
              : <span>{QUOTE_NOTE}</span>}
          <br />{CANCEL_RULE}
          {salon.phone && (
            <>
              <br />{t("aQuestion")} <a href={`tel:${salon.phone.replace(/\s/g, "")}`} title={t("callName", { name: salon.name })} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("callSalon", { phone: ltr(salon.phone) })}</a>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
          <Link href={`/salon/${salon.slug}`} style={{ background: "transparent", border: "1px solid var(--line-strong)", color: "var(--muted-2)", borderRadius: 11, padding: "11px 18px", fontWeight: 700, fontSize: 12.5 }}>{t("backToSalon")}</Link>
          <button onClick={() => router.push("/compte/rendez-vous")} className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 11, padding: "11px 20px", fontWeight: 800, fontSize: 12.5 }}>{t("seeBookings")}</button>
        </div>
      </div>
    )
  }

  /* ── Reschedule mode: loading / not-reschedulable states ── */
  if (reschedId && resched === "missing") {
    return (
      <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 20, padding: "40px 30px", textAlign: "center", marginTop: 24, maxWidth: 560, marginInline: "auto" }}>
        <div className="serif" style={{ fontSize: 22 }}>{t("cantResched")}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 8, lineHeight: 1.7 }}>{t("cantReschedWhy")}</div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
          <Link href="/compte/rendez-vous" className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 11, padding: "11px 20px", fontWeight: 800, fontSize: 12.5 }}>{t("seeBookings")}</Link>
        </div>
      </div>
    )
  }
  if (reschedId && !resched) {
    return <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--faint)", fontSize: 13 }}>{t("loadingBooking")}</div>
  }

  /* ── Step 4 : page de confirmation (résumé) ── */
  if (view === "recap" && svc && date && time != null) {
    const longDate = fmtDay(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    const row = { display: "flex", alignItems: "baseline", gap: 12, padding: "13px 0", borderBottom: "1px solid var(--line-soft)", fontSize: 13.5 }
    const k = { color: "var(--muted)", width: 110, flex: "none", fontSize: 12.5 }
    return (
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <button onClick={() => setView("pick")} style={{ background: "none", border: "none", fontSize: 12.5, color: "var(--gold-dark)", fontWeight: 700, cursor: "pointer", padding: 0, marginBottom: 12 }}><span className="flip-rtl">‹</span> {t("editBooking")}</button>
        <h1 className="serif" style={{ fontSize: 26, margin: 0, fontWeight: 400 }}>{t("confirmTitle")}</h1>
        <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>{t("confirmSub")}</p>

        <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: "22px 24px", marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 14, borderBottom: "1px solid var(--line-soft)" }}>
            <span style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#333333,#000000)", color: "#FFFFFF", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17, flex: "none" }}>{salon.ini}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{salon.name}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{/* Address and city each keep their own direction (a Latin address inside an Arabic page) — in ONE span, so a flex row does not put its gap around the comma. */}<span><bdi dir="auto">{salon.address}</bdi>{salon.address && salon.city ? (locale === "ar" ? "، " : ", ") : ""}<bdi dir="auto">{salon.city}</bdi></span></div>
            </div>
          </div>

          <div style={row}><span style={k}>{t("rowService")}</span><span style={{ fontWeight: 800, flex: 1 }}>{svc.n}</span><span style={{ color: "var(--muted)", fontSize: 12.5 }}>{duration(locale, svc.d)}</span><span style={{ fontWeight: 800 }}>{priceText(svc.p)}</span></div>
          <div style={row}><span style={k}>{t("rowWith")}</span><span style={{ fontWeight: 700 }}>{staffLabel}</span></div>
          <div style={row}><span style={k}>{t("rowDate")}</span><span style={{ fontWeight: 700 }}>{((x) => x.charAt(0).toLocaleUpperCase(locale) + x.slice(1))(t("dateAt", { date: longDate, time: T(time) }))}</span></div>
          {covered && (
            <div style={row}>
              <span style={k}>{t("rowCarnet")}</span>
              <span style={{ fontWeight: 700, flex: 1 }}>{t("carnetLine", { name: abo.name, service: aboCredit.service, n: aboCredit.left - 1 })}</span>
              <span style={{ fontWeight: 800, color: "var(--green)" }}>−{subtotal} {t("currency")}</span>
            </div>
          )}
          {discount > 0 && (
            <div style={row}>
              <span style={k}>{t("promoRow", { code: promo.code })}</span>
              <span style={{ flex: 1 }} />
              <span style={{ fontWeight: 800, color: "var(--green)" }}>−{discount} {t("currency")}</span>
            </div>
          )}
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={k}>{t("total")}{totalM > 0 ? ` · ${fmtD(totalM)}` : ""}</span>
            <span style={{ flex: 1 }} />
            <span className="serif" style={{ fontSize: 24 }}>
              {(discount > 0 || covered) && <span style={{ fontSize: 14, color: "var(--faint)", textDecoration: "line-through", marginInlineEnd: 8 }}>{subtotal}</span>}
              {onQuote ? t("onQuote") : <>{total} <span style={{ fontSize: 13 }}>{t("currency")}</span></>}
            </span>
          </div>

          {/* Promo code — the discount is computed and re-checked server-side.
              Not with a subscription credit: the visit is already covered. */}
          {!covered && !onQuote && <>
          <label htmlFor="promo-code" style={{ ...lbl, display: "block", marginTop: 16 }}>{t("promoLabel")}</label>
          {promo ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, background: "var(--green-soft)", border: "1px solid var(--green-soft)", borderRadius: 10, padding: "9px 12px" }}>
              <span style={{ fontWeight: 800, fontSize: 12.5, color: "var(--green)" }}>{promo.code}</span>
              <span style={{ fontSize: 12, color: "var(--muted-2)" }}>
                −{discount} {t("currency")}{promo.capped ? t("capped") : ""}
              </span>
              <span style={{ flex: 1 }} />
              <button onClick={clearPromo} style={{ background: "none", border: "none", fontSize: 12, fontWeight: 700, color: "var(--muted)", cursor: "pointer" }}>{t("remove")}</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <input
                id="promo-code"
                autoComplete="off"
                aria-invalid={promoErr ? true : undefined}
                value={promoInput}
                onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoErr("") }}
                onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                placeholder={t("promoPlaceholder")}
                style={{ flex: 1, minWidth: 0, background: "var(--bg)", border: `1px solid ${promoErr ? "var(--red-soft)" : "var(--line-2)"}`, borderRadius: 10, padding: "10px 12px", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", color: "var(--ink)", outline: "none" }}
              />
              <button onClick={applyPromo} disabled={promoBusy || !promoInput.trim()} style={{ background: "transparent", border: "1px solid var(--line-strong)", color: "var(--muted-2)", borderRadius: 10, padding: "10px 16px", fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap", cursor: "pointer", opacity: promoBusy || !promoInput.trim() ? 0.6 : 1 }}>
                {promoBusy ? "…" : t("apply")}
              </button>
            </div>
          )}
          {promoErr && <div role="alert" style={{ fontSize: 12, color: "var(--red)", fontWeight: 600, marginTop: 6 }}>{promoErr}</div>}
          </>}

          {/* The terms come BEFORE the button — read, then commit — and the
              button says what it does: it sends a request the salon confirms. */}
          <div style={{ fontSize: 12, color: "var(--muted-2)", lineHeight: 1.6, marginTop: 16, borderTop: "1px solid var(--line-soft)", paddingTop: 12 }}>
            {covered ? t("termsCovered") : onQuote ? t("termsQuote", { note: QUOTE_NOTE }) : t("termsTotal", { total })}
            <br />{CANCEL_RULE}
            <br />{t("emailA")}{user ? <>{t("emailTo")}<b style={{ color: "var(--ink)" }}>{user.email}</b></> : null}{t("emailB")}
          </div>

          <button onClick={createBooking} disabled={submitting} className="btn-gold" style={{ width: "100%", marginTop: 14, background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 12, padding: "14px 16px", fontWeight: 800, fontSize: 14, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}>
            {submitting ? t("sending") : t("sendRequest")}
          </button>
          {submitErr && <div role="alert" style={{ fontSize: 12.5, color: "var(--red)", fontWeight: 700, textAlign: "center", marginTop: 10 }}>{submitErr}</div>}
          <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center", marginTop: 10 }}>
            {t("acceptTerms")}<Link href="/cgv" prefetch={false} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("terms")}</Link>.
          </div>
        </div>
      </div>
    )
  }

  /* ── Month calendar (render fn — keeps DOM stable across re-renders) ── */
  const renderCal = () => {
    const first = new Date(ym.y, ym.m, 1)
    const daysIn = new Date(ym.y, ym.m + 1, 0).getDate()
    const startWd = (first.getDay() + 6) % 7
    const label = fmtDay(first, { month: "long", year: "numeric" })
    const canPrev = new Date(ym.y, ym.m + 1, 0) > today
    // Forward navigation stops at the salon's booking horizon (an admin
    // setting, sent by the API). Unbounded, the calendar happily walked to
    // 2056 and offered slots the booking gate would refuse.
    const canNext = !maxDate || new Date(ym.y, ym.m + 1, 1) <= maxDate
    const nav = (delta) => setYm(({ y, m }) => { const nm = m + delta; if (nm < 0) return { y: y - 1, m: 11 }; if (nm > 11) return { y: y + 1, m: 0 }; return { y, m: nm } })
    const cells = []
    for (let i = 0; i < startWd; i++) cells.push(null)
    for (let d = 1; d <= daysIn; d++) cells.push(d)
    const navBtn = { width: 30, height: 30, borderRadius: 9, border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)", cursor: "pointer", fontSize: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }
    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button type="button" aria-label={t("prevMonth")} onClick={() => nav(-1)} disabled={!canPrev} style={{ ...navBtn, opacity: canPrev ? 1 : 0.35 }}><span className="flip-rtl">‹</span></button>
          <div style={{ flex: 1, textAlign: "center", fontSize: 14.5, fontWeight: 800, textTransform: "capitalize" }}>{label}</div>
          <button type="button" aria-label={t("nextMonth")} onClick={() => nav(1)} disabled={!canNext} style={{ ...navBtn, opacity: canNext ? 1 : 0.35 }}><span className="flip-rtl">›</span></button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, fontSize: 11, color: "var(--faint)", fontWeight: 800, textAlign: "center", margin: "12px 0 4px" }}>
          {t("weekdays").split(",").map((d, i) => <div key={i}>{d}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const dt = new Date(ym.y, ym.m, d)
            const past = dt < today
            const closed = isClosed(dt)
            const tooFar = maxDate && dt > maxDate
            const unknown = isUnknown(dt)
            const dis = past || closed || tooFar || unknown
            const on = date && dt.getTime() === date.getTime()
            const full = !dis && isFull(dt)
            const isToday = dt.getTime() === today.getTime()
            return (
              <button key={i} disabled={dis} onClick={() => pickDate(dt)}
                aria-label={`${fmtDay(dt, { weekday: "long", day: "numeric", month: "long" })}${closed ? t("closedSuffix") : full ? t("fullSuffix") : ""}`}
                aria-pressed={!!on}
                title={closed ? t("closed") : tooFar ? t("tooFar") : full ? t("full") : undefined}
                style={{
                  position: "relative", height: 42, width: 42, maxWidth: "100%", borderRadius: "50%", margin: "0 auto", cursor: dis ? "default" : "pointer",
                  fontSize: 13.5, fontWeight: on || isToday ? 800 : 600,
                  border: isToday && !on ? "1.5px solid var(--line-strong)" : "1.5px solid transparent",
                  background: on ? "var(--ink)" : "transparent",
                  color: dis ? "var(--faint)" : on ? "var(--card)" : full ? "var(--muted)" : "var(--ink)",
                  textDecoration: closed ? "line-through" : "none",
                }}>
                {d}
                {/* A full day can still be picked (the waiting list lives there), but it reads as full. */}
                {full && !on && <span style={{ position: "absolute", bottom: 5, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: "var(--red)" }} />}
              </button>
            )
          })}
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10, fontSize: 11, color: "var(--muted)" }}>
          <span><span style={{ textDecoration: "line-through" }}>12</span> {t("legendClosed")}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--red)" }} /> {t("legendFull")}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 12, height: 12, borderRadius: "50%", border: "1.5px solid var(--line-strong)" }} /> {t("legendToday")}</span>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Salon header */}
      <Link href={`/salon/${salon.slug}`} style={{ fontSize: 12.5, color: "var(--gold-dark)", fontWeight: 700, display: "inline-block", marginBottom: 10 }}><span className="flip-rtl">←</span> {t("back")}</Link>
      <h1 className="serif booking-title" style={{ margin: 0, fontWeight: 400 }}>{salon.name}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7, fontSize: 12.5, color: "var(--muted)", flexWrap: "wrap" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="2.6" /></svg>
        {/* Address and city each keep their own direction (a Latin address inside an Arabic page) — in ONE span, so a flex row does not put its gap around the comma. */}<span><bdi dir="auto">{salon.address}</bdi>{salon.address && salon.city ? (locale === "ar" ? "، " : ", ") : ""}<bdi dir="auto">{salon.city}</bdi></span>
        <span style={{ color: "var(--gold-dark)", fontWeight: 800 }}>★ {salon.rate}</span>
        <span>({reviewsLabel(locale, salon.rev)})</span>
      </div>

      {reschedId && resched && resched !== "missing" && (
        <div style={{ marginTop: 16, background: "var(--accent-soft)", border: "1px solid var(--accent-line)", borderRadius: 14, padding: "13px 18px", fontSize: 12.5, color: "var(--muted-2)", lineHeight: 1.6 }}>
          <b style={{ color: "var(--gold-dark)" }}>{t("rescheduling")}</b> — {t("refShort")} <b style={{ color: "var(--ink)" }}>{resched.ref}</b> · {t("currently")}{" "}
          <b className="cap-first" style={{ color: "var(--ink)" }}>
            {t("dateAt", {
              date: fmtDay(new Date(resched.startAt), { weekday: "long", day: "numeric", month: "long" }),
              // French writes the clock "14h30"; the others use their own.
              time: ((hm) => (locale === DEFAULT_LOCALE ? hm.replace(":", "h") : hm))(fmtDay(new Date(resched.startAt), { hour: "2-digit", minute: "2-digit" })),
            })}
          </b>.{" "}
          {t("chooseNewSlot")}{resched.payment === "deposit" ? t("depositKept") : ""}.
        </div>
      )}

      <div className="booking-grid" style={{ marginTop: 20 }}>
        {/* ── Main: the booking, as numbered steps ── */}
        <div style={{ minWidth: 0 }}>
          <div className="booking-card" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18 }}>
            {/* 1 · Prestation */}
            <div style={{ paddingBottom: 18 }}>
              <StepHead
                n={1}
                title={svc ? svc.n : t("hintService")}
                done={!!svc}
                sub={svc ? `${duration(locale, svc.d)} · ${priceText(svc.p)}${svc.isPack ? ` · ${svc.contents.join(" + ")}` : ""}` : null}
                action={svc && !reschedId ? (
                  <button onClick={() => { setSvcI(null); setTime(null) }} style={{ background: "none", border: "1px solid var(--line-2)", borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 700, color: "var(--ink)", cursor: "pointer", flex: "none" }}>{t("edit")}</button>
                ) : null}
              />
              {!svc && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 8, marginTop: 14 }}>
                  {flat.map((x, i) => (
                    <button key={i} onClick={() => pickSvc(i)} style={{ border: "1px solid var(--line-2)", background: "var(--card)", borderRadius: 12, padding: "12px 14px", textAlign: "start", cursor: "pointer", color: "var(--ink)" }}>
                      <div style={{ display: "flex", fontSize: 13, fontWeight: 700, gap: 7 }}>
                        <span style={{ flex: 1, minWidth: 0 }}>{x.n}</span>
                        <span style={{ whiteSpace: "nowrap" }}>{priceText(x.p)}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 3 }}>{x.cat} · {duration(locale, x.d)}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2 · Avec qui — not for a forfait: the engine assigns each of its steps. */}
            {svc && !svc.isPack && elig.length > 0 && (
              <div style={stepBox}>
                <StepHead n={2} title={t("whoTitle")} done sub={staffId === "any" ? t("whoAnySub") : t("withName", { name: staffLabel })} />
                <div className="booking-scroll" style={{ display: "flex", gap: 9, marginTop: 14, overflowX: "auto", paddingBottom: 4 }}>
                  {[{ id: "any", n: t("noPreference"), r: t("anyRole"), c: null, ini: "✦" }, ...elig].map((pp) => {
                    const on = staffId === pp.id
                    return (
                      <button key={pp.id} onClick={() => pickStaff(pp.id)} aria-pressed={on} style={{ flex: "none", width: 92, border: `1.5px solid ${on ? "var(--ink)" : "var(--line-2)"}`, background: on ? "var(--line-soft)" : "var(--card)", borderRadius: 14, padding: "12px 6px 10px", textAlign: "center", cursor: "pointer", color: "var(--ink)" }}>
                        <span style={{ width: 40, height: 40, borderRadius: "50%", background: pp.c || "var(--line)", color: pp.c ? "#111111" : "var(--ink)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: pp.c ? 12.5 : 15, fontWeight: 800 }}>{pp.ini}</span>
                        <div style={{ fontSize: 12, fontWeight: 800, marginTop: 7, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pp.id === "any" ? t("anyShort") : pp.n.split(" ")[0]}</div>
                        <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pp.r}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Pay with a carnet — only when one here covers this service. */}
            {svc && !reschedId && aboOptions.length > 0 && abo && aboCredit && (
              <div style={{ paddingBottom: 18 }}>
                <AboChooser
                  abo={abo}
                  credit={aboCredit}
                  options={aboOptions}
                  onPickAbo={setAboChoice}
                  useAbo={useAbo}
                  setUseAbo={setUseAbo}
                  price={svc.p}
                  endDate={aboEnd}
                  dateOk={aboDateOk}
                />
              </div>
            )}

            {svc && unbookable && (
              <div style={stepBox}>
                <div style={{ background: "var(--bg)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "16px 18px" }}>
                  <div style={{ fontWeight: 800, fontSize: 13.5 }}>{t("unbookableTitle")}</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted-2)", marginTop: 5, lineHeight: 1.6 }}>
                    {t("unbookableText", { salon: salon.name, service: svc.n })}{" "}
                    {salon.phone ? (
                      <>{t("contactToBook")}{" "}
                        <Phone value={salon.phone} link title={t("callName", { name: salon.name })} style={{ color: "var(--ink)", fontWeight: 800 }} />
                      </>
                    ) : (
                      t("contactDirect")
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3 · Date */}
            {svc && !unbookable && (
              <div style={stepBox}>
                <StepHead
                  n={svc.isPack || !elig.length ? 2 : 3}
                  title={t("dateTitle")}
                  done={!!date}
                  sub={date ? fmtDay(date, { weekday: "long", day: "numeric", month: "long" }) : t("closedHint")}
                />
                <div style={{ maxWidth: 440, marginTop: 14 }}>{renderCal()}</div>
              </div>
            )}

            {/* 4 · Heure */}
            {svc && !unbookable && date && (
              <div style={{ ...stepBox, scrollMarginTop: 84 }} ref={slotsRef}>
                <StepHead
                  n={svc.isPack || !elig.length ? 3 : 4}
                  title={t("timeTitle")}
                  done={time != null}
                  sub={time != null ? `${T(time)} · ${fmtD(totalM)}` : dateFull ? t("dayFull") : t("slotsOf", { date: fmtDay(date, { weekday: "long", day: "numeric", month: "long" }) })}
                />
                {!dateFull && (
                  <div style={{ marginTop: 14 }}>
                    {availLoading && !slots.length && <div style={{ fontSize: 13, color: "var(--muted)" }}>{t("searching")}</div>}
                    {availErr && <div role="alert" style={{ fontSize: 13, color: "var(--red)", fontWeight: 600 }}>{availErr}</div>}
                    {!availLoading && !availErr && !slots.length && <div style={{ fontSize: 13, color: "var(--muted)" }}>{t("noSlots")}</div>}
                    {PERIODS.map(([label, inPeriod]) => {
                      const all = slots.filter(inPeriod)
                      if (!all.length) return null
                      // Two rows per period, the rest on demand — the chosen time always stays visible.
                      const open = openPeriods.includes(label) || all.length <= SLOT_PREVIEW
                      const list = open ? all : all.slice(0, SLOT_PREVIEW).concat(time != null && all.indexOf(time) >= SLOT_PREVIEW ? [time] : [])
                      return (
                        <div key={label} style={{ marginBottom: 12 }}>
                          <div style={{ fontSize: 11.5, fontWeight: 800, color: "var(--muted)", marginBottom: 7 }}>{t(label)}</div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(74px,1fr))", gap: 7 }}>
                            {list.map((m) => {
                              const on = time === m
                              const [bd, bg] = sel(on)
                              // The appointment's own time (same day, same person): shown, not offered.
                              if (isCurrentSlot(m)) {
                                return (
                                  <button key={m} disabled aria-disabled="true" title={t("currentSlot")} style={{ height: 44, fontSize: 12.5, fontWeight: 700, border: "1.5px dashed var(--line-strong)", background: "var(--bg)", borderRadius: 11, color: "var(--muted)", cursor: "default", lineHeight: 1.1 }}>
                                    {T(m)}<br /><span style={{ fontSize: 10.5, fontWeight: 600 }}>{t("currentSlot")}</span>
                                  </button>
                                )
                              }
                              return (
                                <button key={m} onClick={() => setTime(m)} aria-pressed={on} style={{ height: 44, fontSize: 13.5, fontWeight: on ? 800 : 700, border: `1.5px solid ${bd}`, background: on ? "var(--ink)" : bg, borderRadius: 11, color: on ? "var(--card)" : "var(--ink)", cursor: "pointer" }}>
                                  {T(m)}
                                </button>
                              )
                            })}
                          </div>
                          {!open && (
                            <button onClick={() => setOpenPeriods((xs) => [...xs, label])} style={{ marginTop: 7, background: "none", border: "none", padding: "4px 0", fontSize: 12.5, fontWeight: 700, color: "var(--ink)", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>
                              {t("showMore", { n: all.length - list.length })}
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
                {dateFull && !(salon.waitlist && !reschedId) && (
                  <div style={{ marginTop: 12, fontSize: 13, color: "var(--muted-2)" }}>{t("tryOther")}</div>
                )}

                {/* Instead of a créneau: the waiting list — once a day is chosen,
                    only where the salon offers it, never while rescheduling. */}
                {salon.waitlist && !reschedId && (
                  <WaitlistJoin salon={salon} svc={svc} staffId={staffId} date={date} user={user} authReady={authReady} full={dateFull} />
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Sticky aside: recap + acompte + CTA ── */}
        <aside className="booking-aside">
          <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: 20 }}>
            <div style={{ ...lbl }}>{t("yourBooking")}</div>
            <div style={{ marginTop: 10 }}>
              {!svc ? (
                <div style={{ fontSize: 12.5, color: "var(--faint)" }}>{t("noService")}</div>
              ) : (
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, fontSize: 12.5 }}>
                  <span style={{ fontWeight: 700, flex: 1, minWidth: 0 }}>{svc.n}</span>
                  <span style={{ color: "var(--muted)", fontSize: 11 }}>{staffLabel}</span>
                  <span style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{priceText(svc.p)}</span>
                </div>
              )}
              <div style={{ display: "flex", marginTop: 10, fontSize: 12.5 }}>
                <span style={{ color: "var(--muted)", width: 60 }}>{t("dateLbl")}</span>
                <span className="cap-first" style={{ fontWeight: 700 }}>{dateLabel || "—"}{time != null ? ` · ${T(time)}` : ""}</span>
              </div>
            </div>

            {covered && (
              <div style={{ display: "flex", marginTop: 10, fontSize: 12.5 }}>
                <span style={{ color: "var(--muted)", flex: 1 }}>{t("carnetAside", { name: abo.name })}</span>
                <span style={{ fontWeight: 800, color: "var(--green)" }}>{t("oneCredit")}</span>
              </div>
            )}
            {discount > 0 && (
              <div style={{ display: "flex", marginTop: 10, fontSize: 12.5 }}>
                <span style={{ color: "var(--muted)", flex: 1 }}>{t("promoRow", { code: promo.code })}</span>
                <span style={{ fontWeight: 800, color: "var(--green)" }}>−{discount} {t("currency")}</span>
              </div>
            )}
            <div style={{ borderTop: "1px solid var(--line-soft)", marginTop: 12, paddingTop: 12, display: "flex", alignItems: "baseline" }}>
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{t("total")}{totalM > 0 ? ` · ${fmtD(totalM)}` : ""}</span>
              <span style={{ flex: 1 }} />
              <span className="serif" style={{ fontSize: 22 }}>
                {(discount > 0 || covered) && <span style={{ fontSize: 13, color: "var(--faint)", textDecoration: "line-through", marginInlineEnd: 7 }}>{subtotal}</span>}
                {!svc ? "—" : onQuote ? t("onQuote") : <>{total} <span style={{ fontSize: 13 }}>{t("currency")}</span></>}
              </span>
            </div>


            <button onClick={goConfirm} disabled={!ready} className={ready ? "btn-gold" : undefined} style={{ width: "100%", marginTop: 14, background: ready ? "var(--gold)" : "var(--line-2)", color: ready ? "var(--on-gold)" : "var(--muted)", border: "none", borderRadius: 12, padding: "13px 16px", fontWeight: 800, fontSize: 13.5, cursor: ready ? "pointer" : "default" }}>
              {reschedId
                ? submitting ? t("reschedBusy") : t("confirmNewSlot")
                : authReady && !user ? t("loginAndBook") : t("checkConfirm")}
            </button>
            {hint && <div style={{ fontSize: 11.5, color: "var(--faint)", textAlign: "center", marginTop: 8 }}>{hint}</div>}
            {submitErr && <div role="alert" style={{ fontSize: 12, color: "var(--red)", fontWeight: 700, textAlign: "center", marginTop: 8 }}>{submitErr}</div>}

            <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.6, marginTop: 12, borderTop: "1px solid var(--line-soft)", paddingTop: 10 }}>
              {reschedId
                ? resched?.payment === "deposit"
                  ? t("paySameDeposit")
                  : t("paySameOnsite")
                : covered
                  ? t("termsCovered")
                  : !svc
                    ? t("nothingOnline")
                    : onQuote
                      ? QUOTE_NOTE
                      : t("totalAtSalon", { total })}
              <br />{t("emailReminder")}
            </div>
          </div>
        </aside>
      </div>

      {/* Phones: the recap and the button live at the bottom of the screen,
          where the thumb is — never a scroll away from the slot just picked. */}
      <div className="booking-bar-spacer" aria-hidden="true" />
      <div className="booking-bar" role="region" aria-label={t("yourBooking")}>
        {submitErr && <div role="alert" style={{ fontSize: 12, color: "var(--red)", fontWeight: 700, marginBottom: 6 }}>{submitErr}</div>}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {svc ? svc.n : t("noServiceShort")}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {/* "Jeu. 3 déc." — the first letter only (capitalize made it "Jeu. 3 Déc."). */}
              {date && time != null ? ((x) => x.charAt(0).toUpperCase() + x.slice(1))(`${dateLabel} · ${T(time)}`) : hint || ""}
            </div>
          </div>
          <div style={{ textAlign: "end", flex: "none" }}>
            {(discount > 0 || covered) && <div style={{ fontSize: 11, color: "var(--faint)", textDecoration: "line-through" }}>{subtotal} {t("currency")}</div>}
            <div className="serif" style={{ fontSize: 19, lineHeight: 1 }}>{!svc ? "—" : onQuote ? t("onQuote") : <>{total} <span style={{ fontSize: 11 }}>{t("currency")}</span></>}</div>
          </div>
          <button
            onClick={goConfirm}
            disabled={!ready}
            className={ready ? "btn-gold" : undefined}
            style={{ flex: "none", background: ready ? "var(--gold)" : "var(--line-2)", color: ready ? "var(--on-gold)" : "var(--muted)", border: "none", borderRadius: 12, padding: "12px 16px", fontWeight: 800, fontSize: 13.5, cursor: ready ? "pointer" : "default", minHeight: 46 }}
          >
            {reschedId ? (submitting ? "…" : t("confirmShort")) : authReady && !user ? t("continue") : t("book")}
          </button>
        </div>
      </div>
    </>
  )
}
