import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import JsonLd from "@/components/JsonLd"
import NewsletterForm from "@/components/newsletter/NewsletterForm"
import { breadcrumbLd, faqLd } from "@/lib/jsonld"
import { getCategories, getCities, getCoverage } from "@/lib/data"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import waitlist from "@/messages/waitlist"
import common from "@/messages/common"
import pages from "@/messages/pages"

/**
 * The waiting list: what Rezervy is, then the newsletter sign-up (source
 * "waitlist_page", double opt-in like every sign-up). Indexed — it is the
 * page to share while Rezervy opens city by city. Every figure on it comes
 * from the live catalogue (coverage), never a constant.
 */
export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(waitlist, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/liste-attente",
    keywords: t("keywords"),
    locale,
  })
}

const card = { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 20 }

export default async function ListeAttente() {
  const [categories, cities, coverage, locale] = await Promise.all([getCategories(), getCities(), getCoverage(), getLocale()])
  const t = getT(waitlist, locale)
  const tc = getT(common, locale)
  const FAQ = t("faq")
  // Cities that have salons today, busiest first — the honest state of the map.
  const open = cities.filter((c) => coverage.cities[c.slug] > 0).sort((a, b) => coverage.cities[b.slug] - coverage.cities[a.slug])
  const salons = Object.values(coverage.cities).reduce((t, n) => t + n, 0)
  const offered = new Set(coverage.pairs.map((p) => p.category))
  const catNames = categories.filter((c) => offered.has(c.slug)).map((c) => c.name.toLowerCase())
  const what = catNames.length ? catNames.join(", ") : t("whatFallback")

  const FEATURES = [
    { t: t("fFind"), d: t("fFindD", { what }) },
    { t: t("fBook"), d: t("fBookD") },
    { t: t("fPay"), d: tc("payRule") },
    { t: t("fFree"), d: t("fFreeD", { cancel: tc("cancelRule") }) },
  ]

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(
            [
              { name: getT(pages, locale)("home"), url: "/" },
              { name: t("crumb"), url: "/liste-attente" },
            ],
            locale,
          ),
          faqLd(FAQ, locale),
        ]}
      />
      <PageShell
        title={t("title")}
        crumb={t("crumb")}
        maxWidth={960}
        subtitle={t("subtitle")}
      >
        {/* The sign-up first: it is what the page is for. */}
        <section aria-labelledby="la-form" style={{ background: "var(--inverse-bg)", border: "1px solid var(--inverse-line)", borderRadius: 20, padding: "26px 26px 22px", color: "#FFFFFF" }}>
          <h2 id="la-form" className="serif" style={{ fontSize: 22, fontWeight: 400, margin: 0 }}>{t("formTitle")}</h2>
          <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.9)", lineHeight: 1.65, margin: "8px 0 16px", maxWidth: 560 }}>
            {t("formText")}
          </p>
          <div style={{ maxWidth: 520 }}>
            <NewsletterForm source="waitlist_page" tone="dark" />
          </div>
          <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.75)", lineHeight: 1.55, margin: "12px 0 0" }}>
            {t("formFine")}{" "}
            <Link href="/confidentialite" style={{ color: "#FFFFFF", fontWeight: 700, textDecoration: "underline" }}>{t("yourData")}</Link>
          </p>
        </section>

        <h2 className="serif" style={{ fontSize: 21, fontWeight: 400, margin: "36px 0 12px" }}>{t("howTitle")}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
          {FEATURES.map((f) => (
            <div key={f.t} style={card}>
              <h3 style={{ fontWeight: 800, fontSize: 15, color: "var(--gold-dark)", margin: 0 }}>{f.t}</h3>
              <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, margin: "6px 0 0" }}>{f.d}</p>
            </div>
          ))}
        </div>

        <h2 className="serif" style={{ fontSize: 21, fontWeight: 400, margin: "36px 0 12px" }}>{t("statusTitle")}</h2>
        <div style={card}>
          {open.length ? (
            <>
              <p style={{ fontSize: 14, color: "var(--muted-2)", lineHeight: 1.75, margin: 0 }}>
                {t("statusStart")}<b style={{ color: "var(--ink)" }}>{t("statusSalons", { n: salons })}</b>{t("statusEnd", { n: salons, cities: open.length })}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                {open.map((c) => (
                  <Link key={c.slug} href={`/salons/${c.slug}`} className="link-soft" style={{ fontSize: 12.5, fontWeight: 700, background: "var(--bg)", border: "1px solid var(--line-2)", borderRadius: 999, padding: "6px 13px", color: "var(--ink)" }}>
                    {t("cityLink", { city: c.name, n: coverage.cities[c.slug] })}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p style={{ fontSize: 14, color: "var(--muted-2)", lineHeight: 1.75, margin: 0 }}>
              {t("statusSoon")}
            </p>
          )}
        </div>

        <h2 className="serif" style={{ fontSize: 21, fontWeight: 400, margin: "36px 0 12px" }}>{t("faqTitle")}</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {FAQ.map(([q, a]) => (
            <div key={q} style={{ ...card, padding: "16px 20px" }}>
              <h3 style={{ fontSize: 14.5, fontWeight: 800, margin: 0 }}>{q}</h3>
              <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.7, margin: "6px 0 0" }}>{a}</p>
            </div>
          ))}
        </div>

        <div style={{ ...card, marginTop: 30, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{t("proTitle")}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4, lineHeight: 1.6 }}>{t("proText")}</div>
          </div>
          <Link href="/devenir-partenaire" className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "12px 20px", fontWeight: 800, fontSize: 13, whiteSpace: "nowrap" }}>
            {t("proCta")}
          </Link>
        </div>
      </PageShell>
    </>
  )
}
