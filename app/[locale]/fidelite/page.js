import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import loyalty from "@/messages/loyalty"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(loyalty, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/fidelite",
    locale,
  })
}

export default async function Fidelite() {
  const t = await serverT(loyalty)
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/fidelite"
      subtitle={t("subtitle")}
      soon={t("soon")}
      sections={t("sections")}
      faq={t("faq")}
      ctas={[
        { href: "/salons", label: t("cta1") },
        { href: "/compte/abonnements", label: t("cta2") },
      ]}
    />
  )
}
