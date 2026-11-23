import { SITE } from "@/lib/site"
import { getPlans, fromLabel, formatPrice, priceLabel } from "@/lib/plans"
import Image from "@/components/Image"
import Photo from "@/components/Photo"
import { pageMeta } from "@/lib/meta"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { abs } from "@/lib/site"
import { getCoverage } from "@/lib/data"
import { getT, localePath } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import partner from "@/messages/partner"
import pricing from "@/messages/pricing"
import pages from "@/messages/pages"

// Today rzv-pro.wisecode.tn, pro.rezervy.io at launch (NEXT_PUBLIC_PRO_URL).
const PRO_URL = SITE.proUrl

// Price and trial come from the plans billing actually charges (see lib/plans).
// "Dès 39 TND/mois" — the "from" label opening a sentence, in the page's language.
const fromCap = (pl, locale) => getT(pricing, locale)("fromCap", { price: priceLabel(pl.from, locale) })
const offer = (pl, locale) =>
  [pl ? fromCap(pl, locale) : "", pl?.trialDays ? getT(partner, locale)("trialShort", { n: pl.trialDays }) : ""].filter(Boolean).join(getT(partner, locale)("listSep"))

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(partner, locale)
  const pl = await getPlans()
  const tail = offer(pl, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc", { tail: tail ? ` ${tail}.` : "" }),
    path: "/devenir-partenaire",
    locale,
  })
}

const Icon = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

const BENEFITS = [
  { t: "b1", d: "b1d", d2: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" },
  { t: "b2", d: "b2d", d2: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { t: "b3", d: "b3d", d2: "M2 7h20v13H2z M2 11h20 M6 15h4" },
  { t: "b4", d: "b4d", d2: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87" },
  { t: "b5", d: "b5d", d2: "M3 3v18h18 M7 14l3-3 3 3 4-5" },
  { t: "b6", d: "b6d", d2: "M12 8v4l3 2 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" },
]

export default async function PartnerPage() {
  const [pl, { cities }, locale] = await Promise.all([getPlans(), getCoverage(), getLocale()])
  const t = getT(partner, locale)
  const tp = getT(pricing, locale)
  const cityCount = Object.keys(cities).length
  // Real figures only: salons and cities on the site right now (this block
  // used to claim "+50% de réservations", "4× moins de no-show"…).
  const salonCount = Object.values(cities).reduce((t, n) => t + n, 0)
  const STATS = [
    ...(salonCount > 0 ? [{ v: String(salonCount), l: t("statSalons", { n: salonCount }) }] : []),
    ...(cityCount > 0 ? [{ v: String(cityCount), l: t("statCities", { n: cityCount }) }] : []),
    { v: t("statAlways"), l: t("statAlwaysL") },
    { v: t("statFee"), l: t("statFeeL") },
  ]
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Rezervy Pro",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web, Android",
            url: abs(localePath(locale, "/devenir-partenaire")),
            description: t("ldDesc"),
            publisher: { "@id": abs("/#organization") },
            ...(pl?.plans?.length
              ? {
                  offers: pl.plans.map((p) => ({
                    "@type": "Offer",
                    name: p.name,
                    price: p.price,
                    priceCurrency: p.currency || "TND",
                  })),
                }
              : {}),
          },
          breadcrumbLd([{ name: getT(pages, locale)("home"), url: "/" }, { name: t("crumb"), url: "/devenir-partenaire" }], locale),
        ]}
      />
      {/* Hero */}
      <section style={{ position: "relative", background: "linear-gradient(120deg,#1a1a1a,#000000 58%,#333333)", color: "#FFFFFF" }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <Photo label={t("heroImg")}>
            <Image src="/main/pro-manage.webp" alt={t("heroImg")} fill sizes="100vw" loading="eager" fetchPriority="high" style={{ objectFit: "cover" }} />
          </Photo>
        </div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${locale === "ar" ? 260 : 100}deg,rgba(0,0,0,0.85) 0%,rgba(0,0,0,0.65) 46%,rgba(0,0,0,0.3) 78%,rgba(0,0,0,0.15) 100%)`, pointerEvents: "none" }} />
        <div className="wrap" style={{ position: "relative", padding: "72px 24px 66px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.04em" }}>
            {t("heroBadge")}
          </div>
          <h1 className="serif" style={{ fontSize: 44, lineHeight: 1.1, maxWidth: 640, marginTop: 16, marginBottom: 0, fontWeight: 400 }}>
            {t("heroTitle")}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 15.5, marginTop: 14, maxWidth: 560, lineHeight: 1.65 }}>
            {t("heroText", { price: pl ? t("heroPrice", { from: fromLabel(pl, locale) }) : "" })}
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap" }}>
            <a href={PRO_URL} title={t("joinTitle")} target="_blank" rel="noopener noreferrer" style={{ background: "#FFFFFF", color: "#000000", border: "none", borderRadius: 12, padding: "14px 26px", fontWeight: 800, fontSize: 14 }}>{t("join")}</a>
            <a href={PRO_URL} title={t("signInTitle")} target="_blank" rel="noopener noreferrer" style={{ background: "rgba(255,255,255,0.1)", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "14px 24px", fontWeight: 700, fontSize: 14 }}>{t("signIn")}</a>
          </div>
          <div style={{ display: "flex", gap: 34, marginTop: 40, flexWrap: "wrap" }}>
            {STATS.map((s) => (
              <div key={s.l}>
                <div className="serif" style={{ fontSize: 30, color: "#e0e0e0" }}>{s.v}</div>
                <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="wrap" style={{ padding: "54px 24px 20px" }}>
        <div className="serif" style={{ fontSize: 27, textAlign: "center" }}>{t("benefitsTitle")}</div>
        <div style={{ fontSize: 13.5, color: "var(--muted)", textAlign: "center", marginTop: 8, maxWidth: 560, marginInline: "auto" }}>
          {t("benefitsSub")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16, marginTop: 30 }}>
          {BENEFITS.map((b) => (
            <div key={b.t} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: "22px 22px 24px" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={b.d2} /></div>
              <div style={{ fontWeight: 800, fontSize: 15, marginTop: 14 }}>{t(b.t)}</div>
              <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: 6 }}>{t(b.d)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How to join */}
      <section style={{ background: "var(--card)", borderTop: "1px solid var(--line-soft)", borderBottom: "1px solid var(--line-soft)", marginTop: 34 }}>
        <div className="wrap" style={{ padding: "48px 24px" }}>
          <div className="serif" style={{ fontSize: 24, textAlign: "center" }}>{t("stepsTitle")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18, marginTop: 26 }}>
            {[["1", t("s1"), t("s1d")], ["2", t("s2"), t("s2d")], ["3", t("s3"), t("s3d")]].map(([i, st, d]) => (
              <div key={i} style={{ textAlign: "center", padding: "0 12px" }}>
                <div style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--accent-soft)", color: "var(--gold-dark)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, margin: "0 auto" }}>{i}</div>
                <div style={{ fontWeight: 800, fontSize: 14.5, marginTop: 12 }}>{st}</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.65, marginTop: 6 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / final CTA */}
      <section className="wrap" style={{ padding: "48px 24px 64px" }}>
        <div style={{ background: "var(--inverse-bg)", border: "1px solid var(--inverse-line)", borderRadius: 22, padding: "40px 34px", textAlign: "center", color: "#FFFFFF" }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(255,255,255,0.9)" }}>{t("billing")}</div>
          <div className="serif" style={{ fontSize: 34, marginTop: 10 }}>{pl ? fromCap(pl, locale) : t("offersFallback")}</div>
          {/* The plans on sale, straight from billing — names, prices, taglines. */}
          {pl && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginTop: 22, textAlign: "start" }}>
              {pl.plans.map((p) => (
                <div key={p.tier} style={{ border: `1px solid ${p.featured ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.22)"}`, borderRadius: 16, padding: "16px 18px", background: "rgba(255,255,255,0.05)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 800, fontSize: 15 }}>{p.name}</span>
                    {p.featured && <span style={{ fontSize: 10.5, fontWeight: 800, borderRadius: 999, padding: "2px 9px", background: "#FFFFFF", color: "#000000" }}>{t("recommended")}</span>}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <span className="serif" style={{ fontSize: 26 }}>{formatPrice(p.price, locale)}</span>
                    <span style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>{priceLabel(p, locale).slice(formatPrice(p.price, locale).length)}</span>
                  </div>
                  {p.yearlyPrice != null && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>{tp("orYearly", { price: priceLabel({ ...p, price: p.yearlyPrice, period: "an" }, locale) })}</div>}
                  {p.tagline && <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.85)", lineHeight: 1.55, marginTop: 8 }}>{p.tagline}</div>}
                </div>
              ))}
            </div>
          )}
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", marginTop: 18, maxWidth: 520, marginInline: "auto", lineHeight: 1.6 }}>
            {pl?.trialDays ? t("trialLong", { n: pl.trialDays }) : ""}{t("noFee")}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            <a href={PRO_URL} title={t("applyTitle")} target="_blank" rel="noopener noreferrer" style={{ background: "#FFFFFF", color: "#000000", border: "none", borderRadius: 12, padding: "14px 28px", fontWeight: 800, fontSize: 14 }}>{pl?.trialDays ? t("startTrial") : t("apply")}</a>
          </div>
        </div>
      </section>
    </>
  )
}
