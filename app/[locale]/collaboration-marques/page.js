import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { OPERATOR } from "@/lib/site"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import brands from "@/messages/brands"
import { ltr } from "@/lib/site"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(brands, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/collaboration-marques",
    locale,
  })
}

export default async function CollaborationMarques() {
  const t = await serverT(brands)
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/collaboration-marques"
      subtitle={t("subtitle")}
      sections={t("sections", { email: OPERATOR.email, phone: ltr(OPERATOR.phone) })}
      ctas={[
        { href: "/contact", label: t("cta1") },
        { href: "/blog", label: t("cta2") },
      ]}
    />
  )
}
