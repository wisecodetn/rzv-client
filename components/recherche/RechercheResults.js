import Link from "@/components/Link"
import SalonCard from "@/components/SalonCard"
import SearchForm from "./SearchForm"
import TrackSearch from "@/components/TrackSearch"
import { getCategories, getCategory, getCity, searchSalons } from "@/lib/data"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import listing from "@/messages/listing"
import { Fragment } from "react"
import VitrineDivider, { startsVitrine } from "../VitrineDivider"

export function parseSearch(sp) {
  return {
    q: sp.q || "",
    category: sp.cat || "",
    city: sp.city || "",
    rate: parseFloat(sp.rate) || 0,
    dispo: sp.dispo || "",
    sort: sp.sort || "note",
  }
}

/** ?page=N of the free search (1 when absent or nonsense). */
export const parsePageParam = (sp) => {
  const n = parseInt(sp?.page, 10)
  return Number.isInteger(n) && n > 0 ? n : 1
}

function buildQs(p) {
  const s = new URLSearchParams()
  if (p.q) s.set("q", p.q)
  if (p.city) s.set("city", p.city)
  if (p.category) s.set("cat", p.category)
  if (p.rate) s.set("rate", String(p.rate))
  if (p.dispo) s.set("dispo", p.dispo)
  if (p.sort && p.sort !== "note") s.set("sort", p.sort)
  return s.toString()
}

export default async function RechercheResults({ params, page }) {
  const t = getT(listing, await getLocale())
  const [res, catNode, cityObj, categories] = await Promise.all([
    searchSalons({ ...params, page }),
    params.category ? getCategory(params.category) : null,
    params.city ? getCity(params.city) : null,
    getCategories(),
  ])
  const qs = buildQs(params)
  // The free search is one dynamic page; its pages are a query parameter. A
  // /salons/page-N path shares a route with the pre-rendered city pages,
  // where reading the query is not allowed — page 2 used to crash there.
  const href = (n) => {
    const s = new URLSearchParams(qs)
    if (n > 1) s.set("page", String(n))
    const out = s.toString()
    return `/salons${out ? `?${out}` : ""}`
  }

  const catName = catNode?.name || null
  const cityName = cityObj?.name || null
  const bits = [params.q && t("quoted", { q: params.q }), catName, cityName && t("inCity", { city: cityName }), params.rate && t("ratePlus", { r: params.rate }), params.dispo === "today" && t("availToday")].filter(Boolean)
  const label = bits.join(" · ")

  const nums = []
  for (let i = 1; i <= res.totalPages; i++) nums.push(i)
  const pnav = { minWidth: 36, height: 36, borderRadius: 10, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, padding: "0 10px", border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)" }
  const pactive = { ...pnav, background: "var(--gold)", color: "var(--on-gold)", border: "1px solid var(--gold)" }
  const pdis = { ...pnav, opacity: 0.4, pointerEvents: "none" }

  return (
    <div className="wrap" style={{ padding: "28px 24px 60px" }}>
      {page === 1 && <TrackSearch q={params.q} category={params.category} city={params.city} results={res.total} />}
      <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center" }}>
        <Link href="/" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("home")}</Link>
        <span>/</span>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{t("salonsCrumb")}</span>
      </nav>
      <h1 className="serif" style={{ fontSize: 30, marginTop: 12, marginBottom: 0, fontWeight: 400 }}>
        {label ? t("searchResults") : t("allSalons")}
      </h1>

      <SearchForm initial={params} />

      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 18 }}>
        {t("salons", { n: res.total })}{label ? <> · {label}</> : ""}{res.totalPages > 1 ? ` · ${t("pageOf", { page: res.page, total: res.totalPages })}` : ""}
      </div>

      {res.items.length > 0 ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 18, marginTop: 16 }}>
            {res.items.map((s, i) => (
              <Fragment key={s.slug}>
                {startsVitrine(res.items, i) && <VitrineDivider title={t("vitrineDividerTitle")} text={t("vitrineDividerText")} />}
                <SalonCard salon={s} />
              </Fragment>
            ))}
          </div>

          {res.totalPages > 1 && (
            <nav aria-label={t("pagination")} style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginTop: 30 }}>
              {res.page <= 1 ? <span style={pdis}><span className="flip-rtl">‹</span> {t("prev")}</span> : <Link href={href(res.page - 1)} className="lift" style={pnav}><span className="flip-rtl">‹</span> {t("prev")}</Link>}
              {nums.map((n) => n === res.page ? <span key={n} style={pactive}>{n}</span> : <Link key={n} href={href(n)} className="lift" style={pnav}>{n}</Link>)}
              {res.page >= res.totalPages ? <span style={pdis}>{t("next")} <span className="flip-rtl">›</span></span> : <Link href={href(res.page + 1)} className="lift" style={pnav}>{t("next")} <span className="flip-rtl">›</span></Link>}
            </nav>
          )}
        </>
      ) : (
        <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: "26px 22px", marginTop: 18, textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: "var(--muted)" }}>{t("noneFound")}</div>
          <div style={{ fontSize: 13, color: "var(--faint)", marginTop: 6 }}>{t("widen")}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", justifyContent: "center" }}>
            {categories.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="pill" style={{ fontSize: 12.5, fontWeight: 700, background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 999, padding: "7px 15px", color: "var(--ink)" }}>{c.name}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
