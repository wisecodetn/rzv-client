import PageShell from "@/components/PageShell"
import TarifsTabs from "@/components/TarifsTabs"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { pageMeta } from "@/lib/meta"
import { getSiteContent } from "@/lib/site-content"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import pricing from "@/messages/pricing"
import pages from "@/messages/pages"

// Meta title and description are edited in admin → Site client → Page Tarifs.
export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(pricing, locale)
  const { tarifs } = await getSiteContent()
  return pageMeta({
    absoluteTitle: tarifs?.metaTitle || t("metaTitle"),
    description: tarifs?.metaDescription || t("metaDesc"),
    path: "/tarifs",
    locale,
  })
}

export default async function TarifsPage() {
  // Managed in admin → Site client → Tarifs; plan prices are the live ones.
  const [{ tarifs }, locale] = await Promise.all([getSiteContent(), getLocale()])
  const t = getT(pricing, locale)
  const tp = getT(pages, locale)
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: tp("home"), url: "/" }, { name: t("crumb"), url: "/tarifs" }], locale)]} />
      <PageShell title={tarifs?.title || t("title")} subtitle={tarifs?.subtitle}>
        {tarifs ? (
          <>
            <TarifsTabs tabs={tarifs.tabs} />
            {tarifs.footnote && <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}>{tarifs.footnote}</p>}
          </>
        ) : (
          <p style={{ fontSize: 14, color: "var(--muted)" }}>{t("unavailable")}</p>
        )}
      </PageShell>
    </>
  )
}
