import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import FaqAccordion from "@/components/FaqAccordion"
import { getSiteContent } from "@/lib/site-content"
import { pageMeta } from "@/lib/meta"
import JsonLd from "@/components/JsonLd"
import { faqLd, breadcrumbLd } from "@/lib/jsonld"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import faqs from "@/messages/faqs"
import pages from "@/messages/pages"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(faqs, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/faqs",
    locale,
  })
}

const TOPICS = [
  { t: "topicBook", d: "topicBookD", icon: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" },
  { t: "topicPay", d: "topicPayD", icon: "M2 7h20v13H2z M2 11h20 M6 15h4" },
  { t: "topicCancel", d: "topicCancelD", icon: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 4v4h4" },
  { t: "topicLoyalty", d: "topicLoyaltyD", icon: "M12 2l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 20.2 6.8 18.1l1-5.8L3.5 8.2l5.9-.9z" },
]

export default async function CentreAide() {
  const [{ faqs: FAQS }, locale] = await Promise.all([getSiteContent(), getLocale()])
  const t = getT(faqs, locale)
  const tp = getT(pages, locale)
  return (
    <>
    <JsonLd data={[breadcrumbLd([{ name: tp("home"), url: "/" }, { name: t("crumb"), url: "/faqs" }], locale), ...(FAQS.length ? [faqLd(FAQS, locale)] : [])]} />
    <PageShell
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
        {TOPICS.map((x) => (
          <div key={x.t} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 18 }}>
            <span style={{ width: 40, height: 40, borderRadius: 11, background: "var(--accent-soft)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={x.icon} /></svg>
            </span>
            <div style={{ fontWeight: 800, fontSize: 14, marginTop: 12 }}>{t(x.t)}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4, lineHeight: 1.55 }}>{t(x.d)}</div>
          </div>
        ))}
      </div>

      <h2 className="serif" style={{ fontSize: 20, margin: "34px 0 4px", fontWeight: 400 }}>{t("listTitle")}</h2>
      <FaqAccordion faqs={FAQS} />

      <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px", marginTop: 22, display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 14 }}>{t("notFound")}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{t("notFoundD")}</div>
        </div>
        <Link href="/contact" className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 11, padding: "11px 20px", fontWeight: 800, fontSize: 13, whiteSpace: "nowrap" }}>{t("contact")}</Link>
      </div>
    </PageShell>
    </>
  )
}
