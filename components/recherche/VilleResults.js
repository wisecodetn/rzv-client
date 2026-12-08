import Link from "@/components/Link"
import TrackSearch from "@/components/TrackSearch"
import SalonCard from "@/components/SalonCard"
import JsonLd from "@/components/JsonLd"
import SearchForm from "./SearchForm"
import { breadcrumbLd, itemListLd } from "@/lib/jsonld"
import AreaFacts from "@/components/AreaFacts"
import { SITE, abs } from "@/lib/site"
import { getT, localePath } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import listing, { num } from "@/messages/listing"
import { Fragment } from "react"
import VitrineDivider, { startsVitrine } from "../VitrineDivider"
import { querySalons, getCategories, getCoverage } from "@/lib/data"

/**
 * SEO city search page — /salons/[ville] (+ /page-N). Path-based, indexable,
 * server-rendered: crawlable salon list, per-category internal links, editorial
 * copy and BreadcrumbList + CollectionPage + ItemList JSON-LD.
 */
export default async function VilleResults({ city, page = 1 }) {
  const locale = await getLocale()
  const t = getT(listing, locale)
  const [q, categories, { pairs }] = await Promise.all([
    querySalons({ city: city.slug, page }),
    getCategories(),
    getCoverage(),
  ])
  const base = `/salons/${city.slug}`
  const href = (n) => (n === 1 ? base : `${base}/page-${n}`)

  // Real content for SEO: the categories this city's salons actually sell (same
  // matching as the listings), and the listing's own price floor and rating.
  const present = new Map(pairs.filter((p) => p.city === city.slug).map((p) => [p.category, p.count]))
  const catLinks = categories.filter((c) => present.has(c.slug))
  const minFrom = q.stats?.priceMin ?? null
  const avgRate = q.stats?.rating != null ? num(locale, q.stats.rating.toFixed(1), { minimumFractionDigits: 1 }) : null

  const nums = []
  for (let i = 1; i <= q.totalPages; i++) nums.push(i)
  const pnav = { minWidth: 36, height: 36, borderRadius: 10, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, padding: "0 10px", border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)" }
  const pactive = { ...pnav, background: "var(--gold)", color: "var(--on-gold)", border: "1px solid var(--gold)" }
  const pdis = { ...pnav, opacity: 0.4, pointerEvents: "none" }

  return (
    <div className="wrap" style={{ padding: "28px 24px 60px" }}>
      {page === 1 && <TrackSearch city={city.slug} results={q.total} />}
      <JsonLd
        data={[
          breadcrumbLd([
            { name: t("home"), url: "/" },
            { name: t("salonsCrumb"), url: "/salons" },
            { name: t("salonsIn", { city: city.name }), url: base },
          ], locale),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": abs(`${localePath(locale, base)}#collection`),
            name: t("beautyIn", { city: city.name }),
            url: `${SITE.url}${localePath(locale, base)}`,
            description: t("villeLdDesc", { n: q.total, city: city.name, cats: catLinks.map((c) => c.name.toLowerCase()).join(t("listSep")) }),
            isPartOf: { "@id": abs("/#website") },
          },
          q.items.length ? itemListLd(q.items, locale) : null,
        ]}
      />

      <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("home")}</Link>
        <span>/</span>
        <Link href="/salons" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("salonsCrumb")}</Link>
        <span>/</span>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{city.name}</span>
      </nav>

      <h1 className="serif" style={{ fontSize: 30, marginTop: 12, marginBottom: 0, fontWeight: 400 }}>
        {t("beautyIn", { city: city.name })}
      </h1>
      <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 8, maxWidth: 660, lineHeight: 1.7 }}>
        {q.total > 0 ? (
          <>
            {t("villeIntroA", { n: q.total, city: city.name })}
            {minFrom != null ? <> ({t("fromWord")} <strong style={{ color: "var(--ink)" }}>{t("price", { n: num(locale, minFrom) })}</strong>)</> : null}
            {t("villeIntroB")}
            {avgRate ? t("villeRate", { r: avgRate }) : null}
            {t("villeIntroC")}
          </>
        ) : (
          t("villeNone", { city: city.name })
        )}
      </p>

      {/* Per-category internal links (only categories actually present) */}
      {catLinks.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          {catLinks.map((c) => (
            <Link key={c.slug} href={`/${c.slug}/${city.slug}`} className="pill" style={{ fontSize: 12.5, fontWeight: 700, background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 999, padding: "7px 15px", color: "var(--ink)" }}>
              {t("catInCity", { cat: c.name, city: city.name })} ({present.get(c.slug)})
            </Link>
          ))}
        </div>
      )}

      <SearchForm initial={{ city: city.slug, cityName: city.name }} />

      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 18 }}>
        {t("salons", { n: q.total })}{q.totalPages > 1 ? ` · ${t("pageOf", { page: q.page, total: q.totalPages })}` : ""}
      </div>

      {q.items.length > 0 ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 18, marginTop: 16 }}>
            {q.items.map((s, i) => (
              <Fragment key={s.slug}>
                {startsVitrine(q.items, i) && <VitrineDivider title={t("vitrineDividerTitle")} text={t("vitrineDividerText")} />}
                <SalonCard salon={s} first={i === 0} />
              </Fragment>
            ))}
          </div>

          {q.totalPages > 1 && (
            <nav aria-label={t("pagination")} style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginTop: 30 }}>
              {q.page <= 1 ? <span style={pdis}><span className="flip-rtl">‹</span> {t("prev")}</span> : <Link href={href(q.page - 1)} className="lift" style={pnav}><span className="flip-rtl">‹</span> {t("prev")}</Link>}
              {nums.map((n) => n === q.page ? <span key={n} style={pactive}>{n}</span> : <Link key={n} href={href(n)} className="lift" style={pnav}>{n}</Link>)}
              {q.page >= q.totalPages ? <span style={pdis}>{t("next")} <span className="flip-rtl">›</span></span> : <Link href={href(q.page + 1)} className="lift" style={pnav}>{t("next")} <span className="flip-rtl">›</span></Link>}
            </nav>
          )}
        </>
      ) : (
        <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: "26px 22px", marginTop: 18, textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: "var(--muted)" }}>{t("villeNoneShort", { city: city.name })}</div>
          <div style={{ fontSize: 13, color: "var(--faint)", marginTop: 6 }}>{t("exploreByCat")}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", justifyContent: "center" }}>
            {categories.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="pill" style={{ fontSize: 12.5, fontWeight: 700, background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 999, padding: "7px 15px", color: "var(--ink)" }}>{c.name}</Link>
            ))}
          </div>
        </div>
      )}

      {/* Editorial block — written from this city's real figures */}
      <div style={{ marginTop: 30, maxWidth: 760 }}>
        <AreaFacts title={t("villeFactsTitle", { city: city.name })} stats={q.stats} cityName={city.name} />
      </div>
    </div>
  )
}
