import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { SITE } from "@/lib/site"
import { getPlans, fromLabel } from "@/lib/plans"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import referential from "@/messages/referential"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(referential, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/referentiel-candidature",
    locale,
  })
}

export default async function ReferentielCandidature() {
  const [plans, locale] = await Promise.all([getPlans(), getLocale()])
  const t = getT(referential, locale)
  const trial = plans?.trialDays > 0 ? t("trialSentence", { n: plans.trialDays }) : ""
  const price = plans ? t("priceSentence", { from: fromLabel(plans, locale) }) : ""
  const docs = <p style={{ fontSize: 14, color: "var(--muted-2)", lineHeight: 1.8, margin: "6px 0 0" }}>{t("docsNote")}</p>

  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/referentiel-candidature"
      subtitle={t("subtitle")}
      sections={t("sections", { price, trial, docs })}
      faq={t("faq")}
      ctas={[
        { href: `${SITE.proUrl}/demande`, label: t("cta1") },
        { href: "/devenir-partenaire", label: t("cta2") },
      ]}
    />
  )
}
