import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import giftCard from "@/messages/giftCard"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(giftCard, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/carte-cadeau",
    locale,
  })
}

export default async function CarteCadeau() {
  const t = await serverT(giftCard)
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/carte-cadeau"
      subtitle={t("subtitle")}
      soon={t("soon")}
      sections={t("sections")}
      faq={t("faq")}
      ctas={[
        { href: "/salons", label: t("cta1") },
        { href: "/solutions-entreprises", label: t("cta2") },
      ]}
    />
  )
}
