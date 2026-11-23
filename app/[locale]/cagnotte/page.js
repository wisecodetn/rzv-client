import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import groupGift from "@/messages/groupGift"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(groupGift, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/cagnotte",
    locale,
  })
}

export default async function Cagnotte() {
  const t = await serverT(groupGift)
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/cagnotte"
      subtitle={t("subtitle")}
      soon={t("soon")}
      sections={t("sections")}
      faq={t("faq")}
      ctas={[
        { href: "/salons", label: t("cta1") },
        { href: "/contact", label: t("cta2") },
      ]}
    />
  )
}
