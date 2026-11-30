import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { OPERATOR } from "@/lib/site"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import business from "@/messages/business"
import common from "@/messages/common"
import { ltr } from "@/lib/site"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(business, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/solutions-entreprises",
    locale,
  })
}

export default async function SolutionsEntreprises() {
  const locale = await getLocale()
  const t = getT(business, locale)
  const hours = getT(common, locale)("supportHours").toLowerCase()
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/solutions-entreprises"
      subtitle={t("subtitle")}
      sections={t("sections", { email: OPERATOR.email, phone: ltr(OPERATOR.phone), hours })}
      faq={t("faq")}
      ctas={[
        { href: "/contact", label: t("cta1") },
        { href: "/salons", label: t("cta2") },
      ]}
    />
  )
}
