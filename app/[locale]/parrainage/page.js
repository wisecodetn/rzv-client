import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import referral from "@/messages/referral"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(referral, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/parrainage",
    locale,
  })
}

export default async function Parrainage() {
  const t = await serverT(referral)
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/parrainage"
      subtitle={t("subtitle")}
      soon={t("soon")}
      sections={t("sections")}
      faq={t("faq")}
      ctas={[
        { href: "/salons", label: t("cta1") },
        { href: "/inscription", label: t("cta2") },
      ]}
    />
  )
}
