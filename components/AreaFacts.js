import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import common from "@/messages/common"
import listing, { num } from "@/messages/listing"

/**
 * "Ce qu'il faut savoir" for a city listing — written from the listing's own
 * figures (`stats` from the API), so each page says something true and
 * specific: how many salons, the real price range of what is browsed, the most
 * offered services, the areas, the reviews. It replaced one paragraph repeated
 * on every city page, with claims ("l'une des meilleures offres de la région")
 * nothing backed. A sentence without data is simply left out.
 * Each sentence is a whole template per language (messages/listing.js).
 */
export default async function AreaFacts({ title, stats, what, cityName }) {
  if (!stats?.count) return null
  const locale = await getLocale()
  const t = getT(listing, locale)
  const tc = getT(common, locale)
  const fmt = (n) => num(locale, n)
  const { count, priceMin, priceMax, rating, reviews, areas = [], services = [] } = stats

  const intro = t("factsIntro", { n: count, what, city: cityName })
  const price =
    priceMin == null
      ? null
      : priceMin === priceMax
        ? t("factsPriceOne", { p: fmt(priceMin) })
        : t("factsPriceRange", { min: fmt(priceMin), max: fmt(priceMax) })
  const note = rating != null && reviews > 0 ? t("factsNote", { r: fmt(rating), n: reviews }) : null

  return (
    <section style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: 22, minWidth: 0 }}>
      <h2 className="serif" style={{ fontSize: 18, fontWeight: 400 }}>{title}</h2>
      <div style={{ fontSize: 13, color: "var(--muted-2)", lineHeight: 1.75, marginTop: 10 }}>
        <p style={{ margin: 0 }}>
          {intro} {price} {note}
        </p>

        {services.length > 0 && (
          <>
            <h3 style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)", margin: "14px 0 4px" }}>
              {t("factsServices", { n: services.length })}
            </h3>
            <ul style={{ margin: 0, paddingInlineStart: 18 }}>
              {services.map((s) => (
                <li key={s.name}>
                  {s.name} — {t("fromPrice", { price: t("price", { n: fmt(s.from) }) })}
                  {count > 1 ? ` · ${t("salons", { n: s.salons })}` : ""}
                </li>
              ))}
            </ul>
          </>
        )}

        {areas.length > 0 && (
          <p style={{ margin: "12px 0 0" }}>
            <strong style={{ color: "var(--ink)" }}>{t("factsAreas", { n: areas.length })}</strong>{" "}
            {areas.map((a) => (count > 1 ? `${a.name} (${a.count})` : a.name)).join(t("listSep"))}.
          </p>
        )}

        <p style={{ margin: "12px 0 0" }}>
          {tc("payRule")} {tc("cancelRule")} {t("factsMail")}
        </p>
      </div>
    </section>
  )
}
