"use client"
import { useEffect, useRef, useMemo, useState } from "react"
import { useLocale, useRouter, useT } from "./LocaleProvider"
import { useCatalog } from "./CatalogProvider"
import search from "@/messages/search"

const EMPTY = { cats: [], subs: [], estabs: [] }

const optId = (list, key) => `sb-${list}-${key}`

export default function SearchBar() {
  const router = useRouter()
  const t = useT(search)
  const locale = useLocale()
  const { categories, cities } = useCatalog()

  const [q, setQ] = useState("")
  const [ville, setVille] = useState("")
  const [qOpen, setQOpen] = useState(false)
  const [villeOpen, setVilleOpen] = useState(false)
  const [selectedCat, setSelectedCat] = useState(null)   // slug chosen from dropdown, if any
  const [selectedCity, setSelectedCity] = useState(null) // slug chosen from dropdown, if any

  // Typed search hits the backend suggest index (categories / prestations /
  // établissements, 4/8/5 budget). Debounced; per-session query cache avoids
  // refetching keystrokes already answered; stale results stay visible while
  // the next response arrives (no flicker).
  const [searchResults, setSearchResults] = useState(EMPTY)
  const suggestCache = useRef(new Map())
  useEffect(() => {
    const term = q.trim()
    if (!qOpen || !term) { setSearchResults(EMPTY); return }
    const key = term.toLowerCase()
    const hit = suggestCache.current.get(key)
    if (hit) { setSearchResults(hit); return }
    let alive = true
    const timer = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(term)}&lang=${locale}`)
        .then((r) => (r.ok ? r.json() : EMPTY))
        .then((d) => {
          if (!alive) return
          const v = { cats: d.cats || [], subs: d.subs || [], estabs: d.estabs || [] }
          suggestCache.current.set(key, v)
          if (suggestCache.current.size > 100) suggestCache.current.delete(suggestCache.current.keys().next().value)
          setSearchResults(v)
        })
        .catch(() => {})
    }, 200)
    return () => { alive = false; clearTimeout(timer) }
  }, [q, qOpen])

  // ---- results for the "Où ?" field ----
  const cityOpts = useMemo(() => {
    const term = ville.trim().toLowerCase()
    if (!term) return cities
    return cities.filter((c) => c.name.toLowerCase().includes(term))
  }, [ville, cities])

  const pickCategory = (node) => {
    setSelectedCat(node.slug)
    setQ(node.name)
    setQOpen(false)
  }
  const pickEstab = (slug) => {
    setQOpen(false)
    router.push(`/salon/${slug}`)
  }
  const pickCity = (c) => {
    setSelectedCity(c.slug)
    setVille(c.name)
    setVilleOpen(false)
  }

  const go = () => {
    // The city: the one picked, else the typed name when it is a known city
    // (accents and case aside). The results page filters by its slug — a bare
    // name used to be sent as ?ville= and silently ignored, so every city showed.
    const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase()
    const typed = plain(ville)
    const city = selectedCity || (typed ? cities.find((c) => plain(c.name) === typed || c.slug === typed)?.slug : null) || null

    // If a known category and/or city were picked from the dropdowns, prefer the clean route.
    if (selectedCat && city) return router.push(`/${selectedCat}/${city}`)
    if (selectedCat) return router.push(`/${selectedCat}`)
    // City alone → its own, indexable page (as the full search form does).
    if (city && !q.trim()) return router.push(`/salons/${city}`)

    const p = new URLSearchParams()
    if (q.trim()) p.set("q", q.trim())
    if (city) p.set("city", city)
    router.push("/salons" + (p.toString() ? `?${p}` : ""))
  }
  const clearQ = () => { setQ(""); setSelectedCat(null) }
  const clearVille = () => { setVille(""); setSelectedCity(null) }

  const label = { position: "absolute", top: -8, insetInlineStart: 13, background: "var(--bg)", padding: "0 5px", fontSize: 11.5, color: "var(--muted-2)", fontWeight: 500, zIndex: 2 }
  const box = (focused) => ({
    display: "flex", alignItems: "center", gap: 10,
    border: `1px solid ${focused ? "var(--gold)" : "var(--line-strong)"}`,
    borderRadius: 10, padding: "13px 14px", background: "var(--card)",
  })
  const inp = { flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", fontSize: 14, fontWeight: 500, color: "var(--ink)", padding: 0 }
  const secLabel = { fontSize: 10.5, color: "var(--muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", padding: "10px 14px 3px" }
  const dropdown = {
  position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0,
  maxHeight: 340, overflowY: "auto",
  background: "var(--card)", border: "1px solid var(--line-2)",
  borderRadius: 12, boxShadow: "0 18px 44px var(--shadow-strong)",
  zIndex: 20, paddingBottom: 6,
}

  const Ico = ({ k }) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {k === "cat" && <path d="M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z" />}
      {k === "sub" && <path d="M12 3l2.1 4.6L19 8.3l-3.5 3.3.9 4.9L12 14.9 7.6 16.5l.9-4.9L5 8.3l4.9-.7z" />}
      {k === "est" && <path d="M3 9l1-5h16l1 5 M4 9v11h16V9 M9 20v-6h6v6" />}
      {k === "city" && <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />}
    </svg>
  )
  /* Both fields are WAI-ARIA comboboxes: ↑/↓ move through the suggestions,
     Enter picks the highlighted one (or searches), Escape closes. The options
     are one flat list, rendered under their group headings. */
  const { cats, subs, estabs } = searchResults
  const qGroups = !q.trim()
    ? [[t("groupCats"), categories.map((c) => ({ key: `c-${c.slug}`, t: "cat", label: c.name, sub: t("catSub"), pick: () => pickCategory(c) }))]]
    : [
        [t("groupCats"), cats.map((c) => ({ key: `c-${c.slug}`, t: "cat", label: c.name, sub: t("catSub"), pick: () => pickCategory(c) }))],
        [t("groupSubs"), subs.map((n) => ({ key: `s-${n.slug}`, t: "sub", label: n.name, sub: n.topName, pick: () => pickCategory(n) }))],
        [t("groupEstabs"), estabs.map((e) => ({ key: `e-${e.slug}`, t: "est", label: e.name, sub: e.sub || t("estabSub"), pick: () => pickEstab(e.slug) }))],
      ].filter(([, rows]) => rows.length)
  const qOptions = qGroups.flatMap(([, rows]) => rows)
  const villeOptions = cityOpts.map((c) => ({ key: `v-${c.slug}`, t: "city", label: c.name, sub: c.total ? t("salonCount", { n: c.total }) : undefined, pick: () => pickCity(c) }))

  const [qActive, setQActive] = useState(-1)
  const [villeActive, setVilleActive] = useState(-1)
  useEffect(() => setQActive(-1), [q, qOpen, searchResults])
  // A click outside the search bar closes its lists — without swallowing that
  // click. (A full-screen layer used to catch it: the first click on "Où ?" or
  // "Rechercher" only closed the list, and the search needed a second click.)
  const rootRef = useRef(null)
  useEffect(() => {
    if (!qOpen && !villeOpen) return
    const close = (e) => {
      if (rootRef.current?.contains(e.target)) return
      setQOpen(false)
      setVilleOpen(false)
    }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [qOpen, villeOpen])
  useEffect(() => setVilleActive(-1), [ville, villeOpen])
  // The option chosen with the arrows stays in view in a scrolling list.
  useEffect(() => {
    const o = qOpen && qActive >= 0 ? qOptions[qActive] : null
    if (o) document.getElementById(optId("q", o.key))?.scrollIntoView({ block: "nearest" })
  }, [qActive, qOpen, qOptions])
  useEffect(() => {
    const o = villeOpen && villeActive >= 0 ? villeOptions[villeActive] : null
    if (o) document.getElementById(optId("v", o.key))?.scrollIntoView({ block: "nearest" })
  }, [villeActive, villeOpen, villeOptions])

  const keyNav = (open, setOpen, options, active, setActive) => (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!open) setOpen(true)
      if (options.length) setActive((i) => (i + 1) % options.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (options.length) setActive((i) => (i <= 0 ? options.length - 1 : i - 1))
    } else if (e.key === "Escape") {
      if (open) { e.preventDefault(); setOpen(false) }
    } else if (e.key === "Tab") {
      // Leaving the field closes its list — open, it covered the next field
      // and the button the keyboard was heading to.
      setOpen(false)
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (open && active >= 0 && options[active]) options[active].pick()
      else go()
    }
  }

  const Row = ({ o, list, active }) => (
    <div
      id={optId(list, o.key)}
      role="option"
      aria-selected={active}
      // mousedown, not click: picking must happen before the input's blur.
      onMouseDown={(e) => { e.preventDefault(); o.pick() }}
      className="row-hover"
      style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", cursor: "pointer", background: active ? "var(--accent-soft)" : undefined }}
    >
      <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: 7, background: "var(--accent-soft)", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Ico k={o.t} /></span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.label}</div>
        {o.sub && <div style={{ fontSize: 11, color: "var(--muted)" }}>{o.sub}</div>}
      </div>
    </div>
  )
  const clearBtn = { background: "transparent", border: "none", padding: 0, cursor: "pointer", color: "var(--muted)", fontSize: 15, lineHeight: 1 }

  let qIndex = 0
  return (
    <div ref={rootRef} style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap", maxWidth: 680, pointerEvents: "auto" }}>
      {/* ---- Que cherchez-vous ? ---- */}
      <div className="sb-q" style={{ position: "relative", flex: 2, minWidth: 200 }}>
        <label htmlFor="sb-q-input" style={label}>{t("whatLabel")}</label>
        <div style={box(qOpen)}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round">
            <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" />
          </svg>
          <input
            id="sb-q-input"
            className="shell-input"
            role="combobox"
            aria-expanded={qOpen}
            aria-controls="sb-q-list"
            aria-autocomplete="list"
            aria-activedescendant={qOpen && qActive >= 0 && qOptions[qActive] ? optId("q", qOptions[qActive].key) : undefined}
            autoComplete="off"
            value={q}
            onChange={(e) => { setQ(e.target.value); setSelectedCat(null); setQOpen(true) }}
            onFocus={(e) => { setQOpen(true); setVilleOpen(false); e.target.select() }}
            onKeyDown={keyNav(qOpen, setQOpen, qOptions, qActive, setQActive)}
            placeholder={t("whatPlaceholder")}
            style={inp}
          />
          {q ? <button type="button" aria-label={t("clearWhat")} onClick={clearQ} style={clearBtn}>×</button> : null}
        </div>
        {qOpen && (
          <>
            {/* tabIndex -1: a scrolling list is a Tab stop in Chrome; focus stays in the field. */}
            <div id="sb-q-list" role="listbox" aria-label={t("suggestions")} tabIndex={-1} className="autocomplete-scroll" style={dropdown}>
              {q.trim() && !qOptions.length ? (
                // No salon or category by that name — but salons may well offer it
                // as a service, which the full search finds: offer that instead of a dead end.
                <button
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); setQOpen(false); go() }}
                  style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "13px 14px", fontSize: 13, color: "var(--ink)", background: "none", border: 0, cursor: "pointer", textAlign: "start" }}
                >
                  <span aria-hidden="true" style={{ fontSize: 15 }}>⌕</span>
                  <span>{t("searchServices", { q: q.trim() })}</span>
                </button>
              ) : (
                qGroups.map(([title, rows]) => (
                  <div key={title} role="group" aria-label={title}>
                    <div aria-hidden="true" style={secLabel}>{title}</div>
                    {rows.map((o) => {
                      const i = qIndex++
                      return <Row key={o.key} o={o} list="q" active={i === qActive} />
                    })}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* ---- Où ? ---- */}
      <div style={{ position: "relative", flex: 1, minWidth: 150 }}>
        <label htmlFor="sb-ville-input" style={label}>{t("whereLabel")}</label>
        <div style={box(villeOpen)}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
          </svg>
          <input
            id="sb-ville-input"
            className="shell-input"
            role="combobox"
            aria-expanded={villeOpen}
            aria-controls="sb-ville-list"
            aria-autocomplete="list"
            aria-activedescendant={villeOpen && villeActive >= 0 && villeOptions[villeActive] ? optId("v", villeOptions[villeActive].key) : undefined}
            autoComplete="off"
            value={ville}
            onChange={(e) => { setVille(e.target.value); setSelectedCity(null); setVilleOpen(true) }}
            onFocus={(e) => { setVilleOpen(true); setQOpen(false); e.target.select() }}
            onKeyDown={keyNav(villeOpen, setVilleOpen, villeOptions, villeActive, setVilleActive)}
            placeholder={t("wherePlaceholder")}
            style={inp}
          />
          {ville ? <button type="button" aria-label={t("clearWhere")} onClick={clearVille} style={clearBtn}>×</button> : null}
        </div>
        {villeOpen && (
          <>
            <div id="sb-ville-list" role="listbox" aria-label={t("cities")} tabIndex={-1} className="autocomplete-scroll" style={{ ...dropdown, maxHeight: 280 }}>
              {villeOptions.length === 0 ? (
                <div role="status" style={{ padding: "14px", fontSize: 12.5, color: "var(--muted)" }}>{t("noCity")}</div>
              ) : (
                villeOptions.map((o, i) => <Row key={o.key} o={o} list="v" active={i === villeActive} />)
              )}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={go}
        className="btn-gold"
        // minHeight: on its own line the button has no row to stretch against.
        style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 10, padding: "0 22px", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13.5, fontWeight: 700, cursor: "pointer", flex: "none" }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
          <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3" />
        </svg>
        {t("submit")}
      </button>
    </div>
  )
}