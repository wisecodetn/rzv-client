"use client"
import { OPERATOR } from "@/lib/site"
import { priceText } from "@/lib/price"
import { Fragment, memo, useEffect, useMemo, useRef, useState } from "react"
import Link from "@/components/Link"
import { useRouter, useLocale, useT } from "./LocaleProvider"
import Photo from "./Photo"
import SalonMap from "./SalonMap"
import FavButton from "./FavButton"
import { useCatalog } from "./CatalogProvider"
import Image from "@/components/Image"
import { fmtDate } from "@/lib/i18n"
import { duration, openLabel } from "@/lib/salon-i18n"
import listing, { num } from "@/messages/listing"
import VitrineDivider, { startsVitrine } from "./VitrineDivider"
import { scrollBehavior } from "@/lib/motion"
import { VerifiedMark } from "./VerifiedBadge"
import TrackSearch from "./TrackSearch"

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n)
// Labels are keys of messages/listing.js.
const SORTS = [
  { k: "note", l: "sortNote" },
  { k: "avis", l: "sortReviews" },
  { k: "prixA", l: "sortPriceAsc" },
  { k: "prixD", l: "sortPriceDesc" },
  { k: "dispo", l: "sortDispo" },
]
// One option per metric (single-select). "Date précise" reveals the calendar.
const FILT_METRICS = [
  { key: "dispo", label: "fDispo", opts: [["any", "optAll"], ["today", "optToday"], ["tmrw", "optTomorrow"], ["wkend", "optWeekend"], ["week", "optWeek"], ["date", "optDate"]] },
  { key: "note", label: "fNote", opts: [[0, "optAll"], [4, "rate4"], [4.5, "rate45"]] },
  { key: "budget", label: "fBudget", opts: [["any", "budgetAny"], ["lo", "budgetLo"], ["mid", "budgetMid"]] },
]
/** "12 TND" in the page's language; French prints the figure as it always did. */
const money = (t, locale, n) => t("price", { n: locale === "fr" ? n : num(locale, n) })
const DEFAULTS = { dispo: "any", date: null, note: 0, budget: "any", sort: "note" }

/* Mini month calendar for the "Date précise" option. */
function DateCal({ value, onPick }) {
  const locale = useLocale()
  const t = useT(listing)
  const [ym, setYm] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() } })
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const daysIn = new Date(ym.y, ym.m + 1, 0).getDate()
  const startWd = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7
  const iso = (d) => `${ym.y}-${String(ym.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
  const label = fmtDate(locale, new Date(ym.y, ym.m, 1), { month: "long", year: "numeric" })
  const cells = []
  for (let i = 0; i < startWd; i++) cells.push(null)
  for (let d = 1; d <= daysIn; d++) cells.push(d)
  const nav = (delta) => setYm(({ y, m }) => { const nm = m + delta; if (nm < 0) return { y: y - 1, m: 11 }; if (nm > 11) return { y: y + 1, m: 0 }; return { y, m: nm } })
  const navBtn = { width: 26, height: 26, borderRadius: 8, border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)", cursor: "pointer", fontSize: 13, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }
  const canPrev = new Date(ym.y, ym.m, 1) > today
  return (
    <div style={{ background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 12, padding: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <button type="button" aria-label={t("prevMonth")} onClick={() => nav(-1)} disabled={!canPrev} style={{ ...navBtn, opacity: canPrev ? 1 : 0.4 }}><span className="flip-rtl">‹</span></button>
        <div aria-live="polite" style={{ flex: 1, textAlign: "center", fontSize: 12.5, fontWeight: 700, textTransform: "capitalize", color: "var(--ink)" }}>{label}</div>
        <button type="button" aria-label={t("nextMonth")} onClick={() => nav(1)} style={navBtn}><span className="flip-rtl">›</span></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, fontSize: 10, color: "var(--faint)", fontWeight: 800, textAlign: "center", marginBottom: 3 }}>
        {t("weekInitials").split(",").map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />
          const past = new Date(ym.y, ym.m, d) < today
          const on = value === iso(d)
          return (
            <button key={i} disabled={past} onClick={() => onPick(iso(d))} style={{ textAlign: "center", fontSize: 11.5, fontWeight: 600, padding: "6px 0", borderRadius: 8, border: "none", cursor: past ? "default" : "pointer", background: on ? "var(--gold)" : "transparent", color: past ? "var(--faint)" : (on ? "var(--on-gold)" : "var(--ink)") }}>{d}</button>
          )
        })}
      </div>
    </div>
  )
}

const PAGE_CELL = { minWidth: 36, height: 36, borderRadius: 10, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, padding: "0 10px", border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)", cursor: "pointer", textDecoration: "none", font: "inherit" }
const PAGE_CELL_ACTIVE = { ...PAGE_CELL, background: "var(--gold)", color: "var(--on-gold)", border: "1px solid var(--gold)" }
const PAGE_CELL_DISABLED = { ...PAGE_CELL, opacity: 0.4, cursor: "default" }

/* Module-level, not created inside Pagination: a component re-created on each
   render is a new type to React, so it remounts (and drops focus) every time. */
function PageCell({ n, children, active, disabled, apiMode, href, onPage }) {
  if (disabled) return <span style={PAGE_CELL_DISABLED}>{children}</span>
  const st = active ? PAGE_CELL_ACTIVE : PAGE_CELL
  if (apiMode) return <button type="button" aria-current={active ? "page" : undefined} onClick={() => onPage(n)} style={st}>{children}</button>
  return <Link href={href(n)} aria-current={active ? "page" : undefined} style={st} className="lift">{children}</Link>
}

function Pagination({ pageNow, pagesTotal, apiMode, basePath, onPage }) {
  const t = useT(listing)
  if (pagesTotal <= 1) return null
  const nums = []
  for (let i = 1; i <= pagesTotal; i++) nums.push(i)
  const href = (n) => (n === 1 ? basePath : `${basePath}/page-${n}`)
  const cell = { apiMode, href, onPage }
  return (
    <nav aria-label={t("pagination")} style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginTop: 24 }}>
      <PageCell {...cell} n={pageNow - 1} disabled={pageNow <= 1}><span className="flip-rtl">‹</span> {t("prev")}</PageCell>
      {nums.map((n) => <PageCell {...cell} key={n} n={n} active={n === pageNow}>{n}</PageCell>)}
      <PageCell {...cell} n={pageNow + 1} disabled={pageNow >= pagesTotal}>{t("next")} <span className="flip-rtl">›</span></PageCell>
    </nav>
  )
}

/* One salon result card — responsive (photo stacks on top on phones) */
/* memo: hovering a row or a pin re-renders the page (hoverSlug); only the two
   rows whose `active` flips need to follow. */
const SalonRow = memo(function SalonRow({ s, catSlugs, active, onHover, first = false }) {
  const locale = useLocale()
  const t = useT(listing)
  const [tab, setTab] = useState(null)
  const hasReviews = Number(s.rev) > 0
  const all = s.serviceGroups.flatMap((g) => g.rows)
  // Show what the visitor came for: on /coiffure-femme the card lists the
  // salon's coiffure-femme prestations, not simply its first three. Salons
  // whose services carry no category still show something rather than nothing.
  const matching = catSlugs ? all.filter((r) => r.cat && catSlugs.has(r.cat)) : []
  const top = (matching.length ? matching : all).slice(0, 3)
  // "dès" for what the visitor browses: on /coiffure, the cheapest coiffure
  // service — the salon's overall cheapest could be a barbier one.
  const prices = matching.map((r) => r.p).filter((p) => Number.isFinite(p) && p > 0)
  const from = prices.length ? prices.reduce((a, b) => Math.min(a, b)) : s.from
  return (
    <div
      id={`salon-${s.slug}`}
      className={`lift salon-row${active ? " is-active" : ""}`}
      onMouseEnter={() => onHover?.(s.slug)}
      onMouseLeave={() => onHover?.(null)}
      style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: 14 }}
    >
      <div className="salon-top">
        <div className="salon-photo" style={{ position: "relative" }}><Photo label={t("photoOf", { name: s.name })}>{s.logo && <Image src={s.logo} fill sizes="(max-width: 560px) 100vw, 200px" preload={first} style={{ objectFit: "cover" }} alt={t("photoOf", { name: s.name })} />}</Photo><FavButton slug={s.slug} name={s.name} variant="icon" size={34} /></div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
            {/* H3: each salon is a section under the page's H2 (H1 → H2 → H3). */}
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, lineHeight: 1.3 }}>
              <Link href={`/salon/${s.slug}`} style={{ color: "var(--ink)" }}>{s.name}</Link>
              {s.verified && <VerifiedMark size={15} style={{ marginInlineStart: 6 }} />}
            </h3>
            {/* No reviews yet: no « ★ 0 (0) » (user, 2026-12-10). */}
            {hasReviews && <span style={{ whiteSpace: "nowrap" }}><span style={{ fontSize: 12.5, fontWeight: 800, color: "var(--ink)" }}>★ {num(locale, s.rate)}</span> <span style={{ fontSize: 12, color: "var(--faint)" }}>({s.rev})</span></span>}
          </div>
          <div dir="auto" style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2, textAlign: "start" }}>{[s.address, s.area].filter(Boolean).join(" · ")}</div>
          <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
            {s.tags.slice(0, 3).map((t) => (
              <span key={t} style={{ fontSize: 11, fontWeight: 600, background: "var(--surface-2)", color: "var(--muted-2)", borderRadius: 999, padding: "3px 10px" }}>{t}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 9, flexWrap: "wrap" }}>
            {from > 0 ? (
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{t("fromWord")} <span style={{ fontWeight: 800, color: "var(--ink)" }}>{money(t, locale, from)}</span></span>
            ) : (
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{t("onQuote")}</span>
            )}
            {/* Green only when the doors are actually open now. */}
            <span style={{ fontSize: 10.5, fontWeight: 800, borderRadius: 999, padding: "3px 9px", background: s.open ? "var(--green-soft)" : "var(--accent-soft)", color: s.open ? "var(--green)" : "var(--muted-2)" }}>{openLabel(locale, s.slotLabel)}</span>
            <span style={{ flex: 1 }} />
            {/* Each card links to the same 2 routes several times; only the
                salon-name link prefetches, so 20 cards don't fire ~100 requests. */}
            {/* A vitrine salon (not on Rezervy yet) is shown, not booked. */}
            {s.preview ? (
              <Link href={`/salon/${s.slug}`} prefetch={false} style={{ border: "1px solid var(--line-2)", color: "var(--ink)", borderRadius: 10, padding: "9px 17px", fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap", flex: "none" }}>{t("seeSalon")}</Link>
            ) : (
              <Link href={`/salon/${s.slug}/reserver`} prefetch={false} style={{ background: "var(--gold)", border: "none", color: "var(--on-gold)", borderRadius: 10, padding: "9px 17px", fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap", flex: "none" }} className="btn-gold">{t("book")}</Link>
            )}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 11, borderTop: "1px solid var(--line-soft)", paddingTop: 9 }}>
        <button onClick={() => setTab(tab === "svc" ? null : "svc")} style={{ fontSize: 12.5, fontWeight: 700, color: tab === "svc" ? "var(--gold-dark)" : "var(--muted)", background: "none", border: "none", display: "flex", gap: 5, alignItems: "center" }}>{t("servicesTab")} <span style={{ fontSize: 9 }}>{tab === "svc" ? "▲" : "▼"}</span></button>
        {hasReviews && <button onClick={() => setTab(tab === "rev" ? null : "rev")} style={{ fontSize: 12.5, fontWeight: 700, color: tab === "rev" ? "var(--gold-dark)" : "var(--muted)", background: "none", border: "none", display: "flex", gap: 5, alignItems: "center" }}>{t("reviewsTab")} <span style={{ fontSize: 9 }}>{tab === "rev" ? "▲" : "▼"}</span></button>}
      </div>
      {tab === "svc" && (
        <div style={{ marginTop: 8, background: "var(--bg)", borderRadius: 12, padding: "4px 14px" }}>
          {top.map((ts) => (
            <div key={ts.n} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid var(--line-soft)", fontSize: 12.5 }}>
              <div style={{ minWidth: 0, flex: 1, fontWeight: 600 }}>{ts.n}</div>
              <div style={{ color: "var(--muted)", fontSize: 11.5, whiteSpace: "nowrap" }}>{duration(locale, ts.d)}</div>
              <div style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{priceText(ts.p, locale)}</div>
              {!s.preview && <Link href={`/salon/${s.slug}/reserver?svc=${encodeURIComponent(ts.id)}`} prefetch={false} style={{ fontSize: 11.5, color: "var(--gold-dark)", fontWeight: 700, whiteSpace: "nowrap" }}>{t("book")}</Link>}
            </div>
          ))}
          <Link href={`/salon/${s.slug}`} prefetch={false} style={{ display: "block", fontSize: 11.5, color: "var(--gold-dark)", fontWeight: 600, padding: "8px 0" }}>{t("allServices")} <span className="flip-rtl">→</span></Link>
        </div>
      )}
      {tab === "rev" && hasReviews && (
        <div style={{ marginTop: 8, background: "var(--bg)", borderRadius: 12, padding: "4px 14px" }}>
          {s.reviews.map((tr, i) => (
            <div key={i} style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 11.5 }}>
                <span style={{ fontWeight: 800 }}>{tr.n}</span>
                <span style={{ color: "var(--amber)", letterSpacing: 1, fontSize: 10.5 }}>{stars(tr.starsNum)}</span>
                <span style={{ flex: 1 }} />
                <span style={{ color: "var(--muted)" }}>{locale !== "fr" && tr.at ? fmtDate(locale, tr.at, { day: "numeric", month: "short", year: "numeric" }) : tr.date}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-2)", lineHeight: 1.6, marginTop: 3 }}>{tr.txt}</div>
            </div>
          ))}
          <Link href={`/salon/${s.slug}`} prefetch={false} style={{ display: "block", fontSize: 11.5, color: "var(--gold-dark)", fontWeight: 600, padding: "8px 0" }}>{t("seeReviews", { n: s.rev })} <span className="flip-rtl">→</span></Link>
        </div>
      )}
    </div>
  )
})

export default function CityView({ salons, mapSalons, cat, city, page = 1, totalPages = 1, total = 0, basePath, live = [] }) {
  const router = useRouter()
  const locale = useLocale()
  const t = useT(listing)
  const { categories, cities, categoryChildren, categoryParent } = useCatalog()
  const TOP_NAME = Object.fromEntries(categories.map((c) => [c.slug, c.name]))
  const children = categoryChildren(cat.slug)
  const parent = categoryParent(cat.slug)
  const badgeNodes = children.length ? children : (parent ? categoryChildren(parent.slug) : [])
  const badgeOwner = children.length ? cat : (parent || cat)
  // Links go only to (category, city) pages that have salons — an empty one is
  // a dead end for the visitor and a wasted, noindexed page for crawlers. The
  // page being viewed always keeps its own chip.
  const liveSet = new Set(live)
  const isLive = (slug) => slug === cat.slug || liveSet.has(slug)
  const shownBadges = badgeNodes.filter((n) => isLive(n.slug))
  const showParent = parent && isLive(parent.slug)
  /** The browsed category and everything under it — what its prestations are. */
  const catSlugs = useMemo(() => {
    const out = new Set([cat.slug])
    const walk = (slug) => {
      for (const c of categoryChildren(slug)) {
        if (out.has(c.slug)) continue
        out.add(c.slug)
        walk(c.slug)
      }
    }
    walk(cat.slug)
    return out
  }, [cat.slug, categoryChildren])

  const [q, setQ] = useState(cat.name)
  const [cityQ, setCityQ] = useState(city.name)
  const [applied, setApplied] = useState({ ...DEFAULTS }) // committed filters (drive the results)
  const [draft, setDraft] = useState({ ...DEFAULTS })      // being edited in the panel
  const [bounds, setBounds] = useState(null)               // map "Rechercher dans cette zone"
  const [searchOpen, setSearchOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [filtOpen, setFiltOpen] = useState(false)
  const [drawer, setDrawer] = useState(null)
  const [results, setResults] = useState(salons)
  const [mapItems, setMapItems] = useState(mapSalons)
  // The salon a pin points to (outlined in the list), and the row being hovered (its pin grows).
  const [activeSlug, setActiveSlug] = useState(null)
  const [hoverSlug, setHoverSlug] = useState(null)
  const focusTimer = useRef(null)
  // The list column (results + pagination): a pin click never scrolls past its end.
  const listColRef = useRef(null)
  const [meta, setMeta] = useState({ page, totalPages, total })
  const [apiMode, setApiMode] = useState(false)
  const [loading, setLoading] = useState(false)

  const filtCount = (applied.dispo !== "any" ? 1 : 0) + (applied.note ? 1 : 0) + (applied.budget !== "any" ? 1 : 0)
  const browsing = !q.trim() || q.trim() === cat.name
  const cityBrowsing = !cityQ.trim() || cityQ.trim() === city.name

  const buildQuery = (pageNum) => {
    const p = new URLSearchParams({ category: cat.slug, city: city.slug, page: String(pageNum), sort: applied.sort })
    if (applied.dispo !== "any") p.set("dispo", applied.dispo)
    if (applied.dispo === "date" && applied.date) p.set("date", applied.date)
    if (applied.note) p.set("note", String(applied.note))
    if (applied.budget !== "any") p.set("budget", applied.budget)
    if (bounds) p.set("bounds", `${bounds.n},${bounds.s},${bounds.e},${bounds.w}`)
    if (locale !== "fr") p.set("lang", locale)
    return p.toString()
  }
  // Only the latest request may update the list: filters and the map area can
  // change faster than the API answers, and a slow earlier reply used to win.
  const querySeq = useRef(0)
  const runQuery = (pageNum) => {
    const seq = ++querySeq.current
    setLoading(true)
    return fetch(`/api/salons?${buildQuery(pageNum)}`)
      // An error answer has no items: keep the current list rather than blank it.
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((d) => {
        if (seq !== querySeq.current) return
        setResults(d.items); setMapItems(d.mapItems); setMeta({ page: d.page, totalPages: d.totalPages, total: d.total }); setApiMode(true); setLoading(false)
      })
      .catch(() => { if (seq === querySeq.current) setLoading(false) })
  }
  // Fetch ONLY when applied filters or the map zone change — both are button-driven,
  // so editing the panel (draft) never triggers a request.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    runQuery(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applied, bounds])

  const goToPage = (n) => { runQuery(n); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: scrollBehavior() }) }

  const goCity = (slug) => router.push(`/${cat.slug}/${slug}`)
  const goNode = (slug) => { setSearchOpen(false); setDrawer(null); if (slug !== cat.slug) router.push(`/${slug}/${city.slug}`) }
  const pickEstab = (slug) => { setSearchOpen(false); setDrawer(null); router.push(`/salon/${slug}`) }

  const setDraftField = (key, v) => setDraft((d) => { const nd = { ...d, [key]: v }; if (key === "dispo" && v !== "date") nd.date = null; return nd })
  const clearDraft = () => setDraft({ ...DEFAULTS })
  const applyFilters = () => { setApplied(draft); setFiltOpen(false); setDrawer(null) }
  const openFilters = () => { setDraft(applied) }

  // While the filter drawer (or a mobile sheet) is open: close on Escape and
  // lock the page scroll — only the drawer's own body scrolls.
  useEffect(() => {
    const open = filtOpen || !!drawer
    if (!open) return
    const onEsc = (e) => {
      if (e.key === "Escape") { setFiltOpen(false); setDrawer(null); return }
      if (e.key !== "Tab") return
      // Tab stays inside the open drawer: it is modal, and focus wandering to
      // the page behind it — hidden under the backdrop — lost keyboard users.
      const d = document.querySelector('[role="dialog"][aria-modal="true"]')
      if (!d) return
      const items = [...d.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || !d.contains(document.activeElement))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (document.activeElement === last || !d.contains(document.activeElement))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", onEsc)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    // Keyboard users land back where they were once the drawer closes; focus
    // moves into the drawer once it is painted (its search field first, else
    // its first button). Recorded before that move, so the opener is right.
    const opener = document.activeElement
    const t = setTimeout(() => {
      const d = document.querySelector('[role="dialog"][aria-modal="true"]')
      ;(d?.querySelector("input") || d?.querySelector("button, a[href]"))?.focus()
    }, 0)
    return () => {
      clearTimeout(t)
      document.removeEventListener("keydown", onEsc)
      document.documentElement.style.overflow = prev
      if (opener && typeof opener.focus === "function" && document.contains(opener)) opener.focus()
    }
  }, [filtOpen, drawer])

  const cityOpts = cityBrowsing ? cities : cities.filter((c) => c.name.toLowerCase().includes(cityQ.trim().toLowerCase()))
  const dateLabel = applied.dispo === "date" && applied.date ? fmtDate(locale, applied.date, { day: "numeric", month: "short" }) : null
  const pillSummary = dateLabel ? t("onDate", { d: dateLabel }) : (filtCount > 0 ? t("filtersN", { n: filtCount }) : t("anyTime"))
  /** The browsed category, as the sentences below name it. */
  const words = { cat: cat.name, lower: cat.lower || cat.name.toLowerCase(), city: city.name }

  // Typed search hits the backend suggest index (categories / prestations /
  // établissements, 4/8/5 budget, 17 max). Debounced + per-session query cache;
  // previous results stay visible while the next response arrives.
  const SUGGEST_EMPTY = { cats: [], subs: [], estabs: [] }
  const [searchResults, setSearchResults] = useState(SUGGEST_EMPTY)
  const suggestCache = useRef(new Map())
  useEffect(() => {
    const term = q.trim()
    if (!searchOpen || !term || term === cat.name) { setSearchResults(SUGGEST_EMPTY); return }
    const key = term.toLowerCase()
    const hit = suggestCache.current.get(key)
    if (hit) { setSearchResults(hit); return }
    let alive = true
    const t = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(term)}&lang=${locale}`)
        .then((r) => (r.ok ? r.json() : SUGGEST_EMPTY))
        .then((d) => {
          if (!alive) return
          const v = { cats: d.cats || [], subs: d.subs || [], estabs: d.estabs || [] }
          suggestCache.current.set(key, v)
          if (suggestCache.current.size > 100) suggestCache.current.delete(suggestCache.current.keys().next().value)
          setSearchResults(v)
        })
        .catch(() => {})
    }, 200)
    return () => { alive = false; clearTimeout(t) }
  }, [q, searchOpen, cat.name, locale])
  const submitSearch = () => {
    const r = searchResults
    if (q.trim()) {
      if (r.cats[0]) return goNode(r.cats[0].slug)
      if (r.subs[0]) return goNode(r.subs[0].slug)
      if (r.estabs[0]) return pickEstab(r.estabs[0].slug)
    }
    goCity(city.slug)
  }

  const chip = (active) => ({
    display: "inline-block", fontFamily: "inherit", lineHeight: "normal",
    fontSize: 12.5, fontWeight: 600, borderRadius: 999, padding: "7px 14px", whiteSpace: "nowrap", cursor: "pointer",
    background: active ? "var(--accent-soft)" : "var(--card)",
    border: `1px solid ${active ? "var(--accent-line)" : "var(--line-2)"}`,
    color: active ? "var(--gold-dark)" : "var(--muted-2)",
  })
  const secLabel = { fontSize: 11, color: "var(--muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }
  /** A button that looks like plain text (rows, "Tout effacer", "×"). */
  const bare = { background: "transparent", border: "none", padding: 0, font: "inherit", color: "inherit", textAlign: "start", cursor: "pointer" }

  const FilterPanel = () => (
    <>
      {FILT_METRICS.map((m) => (
        <div key={m.key} style={{ marginBottom: 14 }}>
          <div id={`f-${m.key}`} style={secLabel}>{t(m.label)}</div>
          <div role="group" aria-labelledby={`f-${m.key}`} style={{ display: "flex", gap: 6, marginTop: 7, flexWrap: "wrap" }}>
            {m.opts.map(([v, l]) => <button type="button" key={String(v)} aria-pressed={draft[m.key] === v} onClick={() => setDraftField(m.key, v)} style={chip(draft[m.key] === v)}>{t(l)}</button>)}
          </div>
          {m.key === "dispo" && draft.dispo === "date" && (
            <div style={{ marginTop: 10 }}><DateCal value={draft.date || null} onPick={(iso) => setDraft((d) => ({ ...d, date: iso }))} /></div>
          )}
        </div>
      ))}
      <div style={{ marginBottom: 8 }}>
        <div id="f-sort" style={secLabel}>{t("sortBy")}</div>
        <div role="group" aria-labelledby="f-sort" style={{ display: "flex", gap: 6, marginTop: 7, flexWrap: "wrap" }}>
          {SORTS.map((s) => <button type="button" key={s.k} aria-pressed={draft.sort === s.k} onClick={() => setDraftField("sort", s.k)} style={chip(draft.sort === s.k)}>{t(s.l)}</button>)}
        </div>
      </div>
    </>
  )

  const Ico = ({ t }) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {t === "cat" && <path d="M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z" />}
      {t === "sub" && <path d="M12 3l2.1 4.6L19 8.3l-3.5 3.3.9 4.9L12 14.9 7.6 16.5l.9-4.9L5 8.3l4.9-.7z" />}
      {t === "est" && <path d="M3 9l1-5h16l1 5 M4 9v11h16V9 M9 20v-6h6v6" />}
    </svg>
  )
  const SRow = ({ t, label, sub, active, onClick }) => (
    <button type="button" onClick={onClick} className="row-hover" style={{ ...bare, width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "10px 14px" }}>
      <span style={{ width: 30, height: 30, borderRadius: 8, background: "var(--accent-soft)", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Ico t={t} /></span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: active ? 800 : 600, color: active ? "var(--gold-dark)" : "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
        {sub && <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{sub}</div>}
      </div>
    </button>
  )
  const SGroup = ({ children: ch }) => <div style={{ ...secLabel, padding: "11px 14px 3px" }}>{ch}</div>
  const ResultsList = () => {
    const term = q.trim()
    // On focus, before typing: only the categories (already loaded with the site).
    if (browsing) return (
      <>
        <SGroup>{t("groupCats")}</SGroup>
        {categories.map((c) => <SRow key={c.slug} t="cat" label={c.name} sub={t("catSub")} active={c.slug === cat.slug || c.slug === cat.top} onClick={() => goNode(c.slug)} />)}
      </>
    )
    const { cats, subs, estabs } = searchResults
    if (!cats.length && !subs.length && !estabs.length) return <div style={{ padding: "18px 16px", fontSize: 13, color: "var(--muted)" }}>{t("noResults", { q: term })}</div>
    return (
      <>
        {cats.length > 0 && <><SGroup>{t("groupCats")}</SGroup>{cats.map((c) => <SRow key={c.slug} t="cat" label={c.name} sub={t("catSub")} active={c.slug === cat.slug} onClick={() => goNode(c.slug)} />)}</>}
        {subs.length > 0 && <><SGroup>{t("groupSubs")}</SGroup>{subs.map((n) => <SRow key={n.slug} t="sub" label={n.name} sub={n.topName || TOP_NAME[n.top]} active={n.slug === cat.slug} onClick={() => goNode(n.slug)} />)}</>}
        {estabs.length > 0 && <><SGroup>{t("groupEstabs")}</SGroup>{estabs.map((s) => <SRow key={s.slug} t="est" label={s.name} sub={s.sub || t("estabSub")} onClick={() => pickEstab(s.slug)} />)}</>}
      </>
    )
  }

  /* A pin was clicked: bring that salon into view in the list and outline it.
     Only salons on the current page have a row; others still get the popup. */
  const focusSalon = (slug) => {
    setActiveSlug(slug)
    const row = typeof document !== "undefined" ? document.getElementById(`salon-${slug}`) : null
    if (row) {
      // Bring the salon to the top (under the sticky header), but never further
      // than where the end of the list meets the bottom of the screen: past that
      // point the sticky map runs out of room and is pushed up with the page.
      const top = row.getBoundingClientRect().top + window.scrollY - 86
      const col = listColRef.current
      const end = col ? col.getBoundingClientRect().bottom + window.scrollY - window.innerHeight : top
      window.scrollTo({ top: Math.max(0, Math.min(top, end)), behavior: scrollBehavior() })
    }
    clearTimeout(focusTimer.current)
    focusTimer.current = setTimeout(() => setActiveSlug(null), 2600)
  }

  const pageNow = apiMode ? meta.page : page
  const pagesTotal = apiMode ? meta.totalPages : totalPages
  const count = apiMode ? meta.total : total

  return (
    <>
      {/* A category × city page is where most searches end: counted as one. */}
      {page === 1 && <TrackSearch category={cat.slug} city={city.slug} results={total} />}
      {/* ══════════ DESKTOP search + filter ══════════ */}
      <div className="cv-desktop">
        <div className="city-gutter" style={{ display: "flex", gap: 16, alignItems: "stretch", paddingTop: 20, paddingBottom: 14 }}>
          <div style={{ position: "relative", flex: 1.1 }}>
            <label htmlFor="cv-q" style={{ position: "absolute", top: -8, insetInlineStart: 13, background: "var(--bg)", padding: "0 5px", fontSize: 12, color: "var(--muted-2)", fontWeight: 500, zIndex: 2 }}>{t("whatLabel")}</label>
            <div style={{ display: "flex", alignItems: "center", gap: 11, border: `1px solid ${searchOpen ? "var(--gold)" : "var(--line-strong)"}`, borderRadius: 10, padding: "15px 16px", background: "var(--card)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" /></svg>
              <input id="cv-q" className="shell-input" value={q} onChange={(e) => { setQ(e.target.value); setSearchOpen(true) }} onFocus={(e) => { setSearchOpen(true); setCityOpen(false); e.target.select() }} onKeyDown={(e) => e.key === "Enter" && submitSearch()} placeholder={t("whatPlaceholder")} style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", fontSize: 15, fontWeight: 500, color: "var(--ink)", padding: 0 }} />
              {browsing ? <span aria-hidden="true" style={{ fontSize: 10, color: "var(--muted)" }}>▼</span> : <button type="button" aria-label={t("clearSearch")} onClick={() => setQ("")} style={{ ...bare, color: "var(--muted)", fontSize: 16, lineHeight: 1 }}>×</button>}
            </div>
            {searchOpen && (
              <>
                <div onClick={() => { setSearchOpen(false); setQ(cat.name) }} style={{ position: "fixed", inset: 0, zIndex: 19 }} />
                <div className="autocomplete-scroll" style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, maxHeight: 400, overflowY: "auto", background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 12, boxShadow: "0 18px 44px var(--shadow-strong)", zIndex: 20, paddingBottom: 6 }}>
                  {ResultsList()}
                </div>
              </>
            )}
          </div>
          <div style={{ position: "relative", flex: 1.1 }}>
            <label htmlFor="cv-city" style={{ position: "absolute", top: -8, insetInlineStart: 13, background: "var(--bg)", padding: "0 5px", fontSize: 12, color: "var(--muted-2)", fontWeight: 500, zIndex: 2 }}>{t("whereLabel")}</label>
            <div style={{ display: "flex", alignItems: "center", gap: 11, border: "1px solid var(--line-strong)", borderRadius: 10, padding: "15px 16px", background: "var(--card)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /></svg>
              <input id="cv-city" className="shell-input" value={cityQ} onChange={(e) => setCityQ(e.target.value)} onFocus={(e) => { setCityOpen(true); setSearchOpen(false); e.target.select() }} placeholder={city.name} style={{ background: "transparent", border: "none", outline: "none", fontSize: 15, fontWeight: 500, color: "var(--ink)", width: "100%", padding: 0 }} />
              <span aria-hidden="true" style={{ fontSize: 10, color: "var(--muted)" }}>▼</span>
            </div>
            {cityOpen && (
              <>
                <div onClick={() => { setCityOpen(false); setCityQ(city.name) }} style={{ position: "fixed", inset: 0, zIndex: 19 }} />
                <div className="autocomplete-scroll" style={{ position: "absolute", top: "calc(100% + 8px)", insetInlineStart: 0, minWidth: 250, maxHeight: 320, overflowY: "auto", background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 12, boxShadow: "0 16px 40px var(--shadow)", zIndex: 20 }}>
                  {cityOpts.map((c) => (
                    <button type="button" key={c.slug} onClick={() => { setCityOpen(false); setCityQ(""); goCity(c.slug) }} className="row-hover" style={{ ...bare, width: "100%", padding: "11px 16px", fontSize: 14, display: "flex", gap: 8, alignItems: "baseline", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: c.slug === city.slug ? 800 : 500, color: c.slug === city.slug ? "var(--gold-dark)" : "var(--ink)" }}>{c.name}</span>
                      <span style={{ fontSize: 12, color: "var(--faint)" }}>{t("salons", { n: c.total })}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button onClick={submitSearch} className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 10, padding: "0 26px", display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", flex: "none" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" /></svg>
            {t("search")}
          </button>
        </div>

        <div className="city-gutter" style={{ display: "flex", gap: 8, paddingBottom: 14, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "none" }}>
            <button type="button" aria-haspopup="dialog" aria-expanded={filtOpen} onClick={() => { if (!filtOpen) openFilters(); setFiltOpen((o) => !o) }} style={{ font: "inherit", display: "flex", alignItems: "center", gap: 8, padding: "9px 16px", cursor: "pointer", borderRadius: 999, border: `1px solid ${filtCount ? "var(--accent-line)" : "var(--line-2)"}`, background: filtCount ? "var(--accent-soft)" : "var(--card)" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 3H2l8 9.5V19l4 2v-8.5z" /></svg>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)", whiteSpace: "nowrap" }}>{t("filtersSort")}</span>
              {filtCount > 0 && <span style={{ background: "var(--gold)", color: "var(--on-gold)", fontSize: 10.5, fontWeight: 800, borderRadius: 999, padding: "1px 7px" }}>{filtCount}</span>}
            </button>
            {filtOpen && (
              <>
                {/* Off-canvas drawer: full viewport height, own scroll area and a
                    footer always in view — no page scrolling to reach Appliquer. */}
                <div onClick={() => setFiltOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(0,0,0,0.35)", backdropFilter: "blur(2px)" }} />
                <aside className="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="cv-filters-title" style={{ position: "fixed", top: 0, insetInlineEnd: 0, bottom: 0, width: 370, maxWidth: "92vw", background: "var(--card)", borderInlineStart: "1px solid var(--line-2)", boxShadow: `${locale === "ar" ? "" : "-"}24px 0 60px var(--shadow-strong)`, zIndex: 81, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 18px", borderBottom: "1px solid var(--line-soft)", flex: "none" }}>
                    <h2 id="cv-filters-title" className="serif" style={{ fontSize: 18, flex: 1, margin: 0, fontWeight: 400 }}>{t("filtersSort")}</h2>
                    <button type="button" onClick={() => setFiltOpen(false)} aria-label={t("closeFilters")} style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)", fontSize: 15, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>×</button>
                  </div>
                  <div className="autocomplete-scroll" style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>
                    {FilterPanel()}
                  </div>
                  <div style={{ display: "flex", gap: 9, alignItems: "center", borderTop: "1px solid var(--line-soft)", padding: "13px 18px", flex: "none", background: "var(--card)" }}>
                    <button type="button" onClick={clearDraft} style={{ ...bare, fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>{t("clearAll")}</button>
                    <div style={{ flex: 1 }} />
                    <button onClick={applyFilters} className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 10, padding: "11px 22px", fontWeight: 800, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}>{t("apply")}</button>
                  </div>
                </aside>
              </>
            )}
          </div>
          {showParent && <Link href={`/${parent.slug}/${city.slug}`} prefetch={false} style={{ ...chip(false), display: "inline-flex", alignItems: "center", gap: 5 }}><span aria-hidden="true" className="flip-rtl" style={{ fontSize: 13 }}>‹</span>{parent.name}</Link>}
          {shownBadges.map((n) => (
            <Link key={n.slug} href={`/${n.slug}/${city.slug}`} prefetch={false} aria-current={n.slug === cat.slug ? "page" : undefined} style={chip(n.slug === cat.slug)}>{n.name}</Link>
          ))}
        </div>
      </div>

      {/* ══════════ MOBILE search pill + tab buttons ══════════ */}
      <div className="cv-mobile city-gutter" style={{ paddingTop: 14 }}>
        <button type="button" aria-haspopup="dialog" onClick={() => { setQ(cat.name); setDrawer("search") }} className="lift" style={{ ...bare, width: "100%", display: "flex", alignItems: "center", gap: 13, border: "1px solid var(--line-2)", borderRadius: 14, padding: "15px 16px", boxShadow: "0 1px 4px var(--shadow)", cursor: "pointer", background: "var(--card)" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" /></svg>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15.5, fontWeight: 700, color: "var(--ink)" }}>{cat.name} <span style={{ color: "var(--faint)", fontWeight: 400 }}>•</span> {city.name}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{pillSummary}</div>
          </div>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></svg>
        </button>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button onClick={() => setDrawer("prest")} style={mtab}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16 M4 12h10 M4 18h6" /></svg>
            {t("prestations")} {!cat.isTop && <span style={mbadge}>1</span>}
          </button>
          <button onClick={() => setDrawer("map")} style={mtab}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 20l-6-3V4l6 3 6-3 6 3v13l-6-3-6 3z M9 7v13 M15 4v13" /></svg>
            {t("map")}
          </button>
          <button onClick={() => { openFilters(); setDrawer("filt") }} style={mtab}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 3H2l8 9.5V19l4 2v-8.5z" /></svg>
            {t("filters")} {filtCount > 0 && <span style={mbadge}>{filtCount}</span>}
          </button>
        </div>
      </div>

      {/* ══════════ List + map ══════════ */}
      <div className="city-gutter" style={{ borderTop: "1px solid var(--line-soft)", marginTop: 14, paddingTop: 4 }}>
        <div className="city-layout">
          <div ref={listColRef} className="city-list" style={{ minWidth: 0, paddingTop: 16 }}>
            <h1 className="serif" style={{ fontSize: 24, margin: 0, fontWeight: 400 }}>{t("catInCity", words)}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
              <h2 style={{ fontSize: 14, margin: 0, fontWeight: 600, color: "var(--muted-2)" }}>
                {count > 0 ? t("h2Find", { ...words, n: count }) : t("h2None", words)}
              </h2>
              {loading && <span style={{ fontSize: 13, color: "var(--muted)" }}>…</span>}
              {bounds && (
                <button type="button" aria-label={t("removeArea")} onClick={() => setBounds(null)} className="pill" style={{ font: "inherit", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 700, color: "var(--gold-dark)", background: "var(--accent-soft)", border: "1px solid var(--accent-line)", borderRadius: 999, padding: "4px 10px", cursor: "pointer" }}>{t("areaChip")} ✕</button>
              )}
            </div>

            {results.length === 0 ? (
              <div style={{ textAlign: "center", padding: "72px 20px 90px" }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "var(--muted)" }}>{t("noneFound")}</div>
                {/* Filters can only explain an empty list when some are set. */}
                {apiMode || bounds ? (
                  <>
                    <div style={{ fontSize: 14, color: "var(--faint)", marginTop: 10 }}>{t("tryFilters")}</div>
                    <button onClick={() => { setApplied({ ...DEFAULTS }); setBounds(null) }} className="btn-outline" style={{ marginTop: 16, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 10, padding: "9px 16px", fontWeight: 800, fontSize: 12.5 }}>{t("reset")}</button>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 10 }}>{t("noneYet", words)}</div>
                    <Link href={`/${cat.slug}`} className="btn-outline" style={{ display: "inline-block", marginTop: 16, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 10, padding: "9px 16px", fontWeight: 800, fontSize: 12.5 }}>{t("otherCities")}</Link>
                  </>
                )}
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16, opacity: loading ? 0.55 : 1, transition: "opacity .15s" }}>
                  {results.map((s, i) => (
                    // The first photo is the page's largest paint on a phone: preloaded, not lazy.
                    <Fragment key={s.slug}>
                      {startsVitrine(results, i) && <VitrineDivider title={t("vitrineDividerTitle")} text={t("vitrineDividerText")} />}
                      <SalonRow s={s} catSlugs={catSlugs} active={activeSlug === s.slug} onHover={setHoverSlug} first={i === 0} />
                    </Fragment>
                  ))}
                </div>
                <Pagination pageNow={pageNow} pagesTotal={pagesTotal} apiMode={apiMode} basePath={basePath} onPage={goToPage} />
              </>
            )}
          </div>

          <aside className="city-map" style={{ position: "sticky", top: 78, alignSelf: "flex-start" }}>
            <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", border: "1px solid var(--line)" }}>
              <SalonMap salons={mapItems} height="max(460px, calc(100vh - 94px))" onSearchArea={setBounds} areaActive={!!bounds} onResetArea={() => setBounds(null)} onSelect={focusSalon} activeSlug={hoverSlug || activeSlug} />
            </div>
          </aside>
        </div>
      </div>

      {/* ══════════ "Encore des questions ?" CTA ══════════ */}
      {/* <div style={{ textAlign: "center", padding: "60px 24px 68px" }}>
        <div className="serif" style={{ fontSize: 26 }}>Encore des questions ?</div>
        <div style={{ fontSize: 14.5, color: "var(--muted)", marginTop: 12, lineHeight: 1.65, maxWidth: 540, marginLeft: "auto", marginRight: "auto" }}>Décrivez votre situation pour recevoir des conseils adaptés de la part de l'équipe Rezervy.</div>
        <a href={`mailto:${OPERATOR.email}`} title={`Écrire à ${OPERATOR.email}`} className="btn-gold" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--gold)", color: "var(--on-gold)", borderRadius: 999, padding: "14px 28px", fontSize: 14.5, fontWeight: 700, marginTop: 26, whiteSpace: "nowrap" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6" /></svg>
          Contactez-nous
        </a>
      </div> */}

      {/* ══════════ Mobile drawers ══════════ */}
      {drawer && (
        <div onClick={() => setDrawer(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 90 }}>
          <div role="dialog" aria-modal="true" aria-label={{ search: t("search"), prest: t("prestations"), map: t("mapAria"), filt: t("filtersSortDlg") }[drawer]} onClick={(e) => e.stopPropagation()} className="autocomplete-scroll" style={{ position: "fixed", left: 0, right: 0, bottom: 0, background: "var(--card)", borderRadius: "22px 22px 0 0", zIndex: 95, padding: "10px 20px 26px", maxHeight: "82vh", overflowY: "auto", boxShadow: "0 -16px 50px rgba(0,0,0,0.4)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 99, background: "var(--line-strong)", margin: "8px auto 4px" }} />

            {drawer === "search" && (<>
              <DrawerHead title={t("search")} closeLabel={t("close")} onClose={() => setDrawer(null)} />
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg)", border: `1px solid ${q ? "var(--gold)" : "var(--line-strong)"}`, borderRadius: 12, padding: "12px 14px", marginTop: 12 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" /></svg>
                <input aria-label={t("mobileSearchAria")} className="shell-input" value={q} onChange={(e) => setQ(e.target.value)} onFocus={(e) => e.target.select()} placeholder={t("mobilePlaceholder")} style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", fontSize: 14, fontWeight: 600, color: "var(--ink)", padding: 0 }} />
                {!browsing && <button type="button" aria-label={t("clearSearch")} onClick={() => setQ("")} style={{ ...bare, color: "var(--muted)", fontSize: 17 }}>×</button>}
              </div>
              {!browsing ? (
                <div style={{ marginTop: 6 }}>{ResultsList()}</div>
              ) : (<>
                <div style={{ ...secLabel, marginTop: 16 }}>{t("category")}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  {categories.filter((c) => isLive(c.slug) || c.slug === cat.top).map((c) => <Link key={c.slug} href={`/${c.slug}/${city.slug}`} prefetch={false} style={{ ...chip(c.slug === cat.slug || c.slug === cat.top), fontWeight: c.slug === cat.top ? 800 : 600 }}>{c.name}</Link>)}
                </div>
                <div style={{ ...secLabel, marginTop: 16 }}>{t("city")}</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", background: "var(--bg)", border: "1px solid var(--line-strong)", borderRadius: 12, padding: "12px 14px", marginTop: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /></svg>
                  <input aria-label={t("city")} className="shell-input" value={cityQ} onChange={(e) => setCityQ(e.target.value)} placeholder={city.name} style={{ background: "transparent", border: "none", outline: "none", fontSize: 13.5, fontWeight: 600, color: "var(--ink)", width: "100%", padding: 0 }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", marginTop: 6 }}>
                  {cityOpts.map((c) => (
                    <button type="button" key={c.slug} onClick={() => { setDrawer(null); setCityQ(""); goCity(c.slug) }} style={{ ...bare, width: "100%", display: "flex", gap: 8, alignItems: "baseline", padding: "12px 6px", borderBottom: "1px solid var(--line-soft)" }}>
                      <span style={{ fontSize: 13.5, fontWeight: c.slug === city.slug ? 800 : 600, color: c.slug === city.slug ? "var(--gold-dark)" : "var(--ink)" }}>{c.name}</span>
                      <span style={{ fontSize: 11.5, color: "var(--faint)" }}>{t("salons", { n: c.total })}</span>
                    </button>
                  ))}
                </div>
              </>)}
            </>)}

            {drawer === "prest" && (<>
              <DrawerHead title={t("prestationsOf", { name: badgeOwner.name })} closeLabel={t("close")} onClose={() => setDrawer(null)} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
                {showParent && (
                  <Link href={`/${parent.slug}/${city.slug}`} prefetch={false} style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 14px", borderRadius: 12, border: "1px solid var(--line-2)", background: "var(--card)" }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--gold-dark)", flex: 1 }}><span className="flip-rtl">‹</span> {parent.name}</span>
                  </Link>
                )}
                {shownBadges.map((n) => (
                  <Link key={n.slug} href={`/${n.slug}/${city.slug}`} prefetch={false} aria-current={n.slug === cat.slug ? "page" : undefined} style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 14px", borderRadius: 12, border: `1px solid ${n.slug === cat.slug ? "var(--accent-line)" : "var(--line-2)"}`, background: n.slug === cat.slug ? "var(--accent-soft)" : "var(--card)" }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: n.slug === cat.slug ? "var(--gold-dark)" : "var(--ink)", flex: 1 }}>{n.name}</span>{n.slug === cat.slug && <span aria-hidden="true" style={{ color: "var(--gold)", fontWeight: 800 }}>✓</span>}
                  </Link>
                ))}
              </div>
            </>)}

            {drawer === "map" && (<>
              <DrawerHead title={t("salonsIn", words)} closeLabel={t("close")} onClose={() => setDrawer(null)} />
              <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", marginTop: 12, border: "1px solid var(--line-2)" }}>
                <SalonMap salons={mapItems} height="52vh" onSearchArea={(b) => { setBounds(b); setDrawer(null) }} areaActive={!!bounds} onResetArea={() => setBounds(null)} activeSlug={activeSlug} onShowInList={(slug) => { setDrawer(null); setTimeout(() => focusSalon(slug), 260) }} />
              </div>
            </>)}

            {drawer === "filt" && (<>
              <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
                <h2 className="serif" style={{ fontSize: 18, margin: 0, fontWeight: 400 }}>{t("filtersSort")}</h2>
                <div style={{ flex: 1 }} />
                <button type="button" onClick={clearDraft} style={{ ...bare, fontSize: 12.5, color: "var(--muted)", fontWeight: 600, marginInlineEnd: 12 }}>{t("clearAll")}</button>
                <button type="button" aria-label={t("close")} onClick={() => setDrawer(null)} style={{ ...bare, color: "var(--muted)", fontSize: 19, padding: "2px 8px" }}>×</button>
              </div>
              <div style={{ marginTop: 12 }}>{FilterPanel()}</div>
              <button onClick={applyFilters} className="btn-gold" style={{ width: "100%", background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 12, padding: 14, fontWeight: 800, fontSize: 14, marginTop: 8 }}>{t("apply")}</button>
            </>)}
          </div>
        </div>
      )}
    </>
  )
}

function DrawerHead({ title, closeLabel, onClose }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
      <h2 className="serif" style={{ fontSize: 18, margin: 0, fontWeight: 400 }}>{title}</h2>
      <div style={{ flex: 1 }} />
      <button type="button" aria-label={closeLabel} onClick={onClose} style={{ background: "transparent", border: "none", font: "inherit", color: "var(--muted)", fontSize: 19, padding: "2px 8px", cursor: "pointer" }}>×</button>
    </div>
  )
}

const mtab = { flex: 1, position: "relative", display: "flex", gap: 7, alignItems: "center", justifyContent: "center", padding: "11px 8px", borderRadius: 10, border: "1px solid var(--line-2)", background: "var(--card)", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "var(--ink)", whiteSpace: "nowrap" }
const mbadge = { position: "absolute", top: -7, insetInlineEnd: 12, background: "var(--gold)", color: "var(--on-gold)", fontSize: 10, fontWeight: 800, borderRadius: 999, padding: "2px 7px" }
