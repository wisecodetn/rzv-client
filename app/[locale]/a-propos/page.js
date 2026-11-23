import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import { getPlans, fromLabel } from "@/lib/plans"
import { pageMeta } from "@/lib/meta"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { abs } from "@/lib/site"
import { getSiteContent } from "@/lib/site-content"
import { getT, localePath } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import about from "@/messages/about"
import pages from "@/messages/pages"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(about, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/a-propos",
    locale,
  })
}

const VALUES = [
  { t: "v1", d: "v1d" },
  { t: "v2", d: "v2d" },
  { t: "v3", d: "v3d" },
]

export default async function QuiSommesNous() {
  // The same figures as the home page, managed in admin (Site client →
  // Chiffres clés) with live {salons}/{villes} counts. These used to be
  // constants: "480+ salons", "65 000 rendez-vous / mois", "4,8/5".
  const [plans, { stats: STATS }, locale] = await Promise.all([getPlans(), getSiteContent(), getLocale()])
  const t = getT(about, locale)
  const tp = getT(pages, locale)
  return (
    <>
    <JsonLd
      data={[
        {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: t("ldName"),
          url: abs(localePath(locale, "/a-propos")),
          about: { "@id": abs("/#organization") },
        },
        breadcrumbLd([{ name: tp("home"), url: "/" }, { name: t("crumb"), url: "/a-propos" }], locale),
      ]}
    />
    <PageShell
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: "24px 26px" }}>
        <div className="serif" style={{ fontSize: 20, marginBottom: 10 }}>{t("missionTitle")}</div>
        <p style={{ fontSize: 14, color: "var(--muted-2)", lineHeight: 1.8 }}>
          {t("mission")}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginTop: 16 }}>
        {STATS.map((s) => (
          <div key={s.l} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: "18px 16px", textAlign: "center" }}>
            <div className="serif" style={{ fontSize: 28, color: "var(--gold-dark)" }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <h2 className="serif" style={{ fontSize: 20, margin: "34px 0 12px", fontWeight: 400 }}>{t("valuesTitle")}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 14 }}>
        {VALUES.map((v) => (
          <div key={v.t} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 20 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: "var(--gold-dark)" }}>{t(v.t)}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: 6 }}>{t(v.d)}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--inverse-bg)", border: "1px solid var(--inverse-line)", borderRadius: 20, padding: "30px 28px", marginTop: 34, textAlign: "center", color: "#FFFFFF" }}>
        <div className="serif" style={{ fontSize: 22 }}>{t("proTitle")}</div>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", marginTop: 8, maxWidth: 460, marginInline: "auto", lineHeight: 1.6 }}>{t("proText", { price: plans ? t("proPrice", { from: fromLabel(plans, locale) }) : "" })}</div>
        <Link href="/devenir-partenaire" className="btn-on-dark" style={{ display: "inline-block", borderRadius: 12, padding: "13px 26px", fontWeight: 800, fontSize: 13.5, marginTop: 18 }}>{t("proCta")}</Link>
      </div>
    </PageShell>
    </>
  )
}
