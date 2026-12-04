import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getCatalog } from "@/lib/data"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import glossary from "@/messages/glossary"
import common from "@/messages/common"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(glossary, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDescription"),
    path: "/glossaire",
    locale,
  })
}

// [message id (term = `${id}T`, definition = `${id}D`), category slug to link when the site has that page]
const COIFFURE = [
  ["brushing", "brushing"],
  ["color", "coloration"],
  ["balayage", "balayage-meches"],
  ["highlights", "balayage-meches"],
  ["straightening", "lissage-bresilien"],
  ["keratin", "soin-keratine"],
  ["barber", "barbier"],
  ["beard", "taille-de-barbe"],
]
const ESTHETIQUE = [
  ["manicure", "manucure"],
  ["pedicure", "pedicure"],
  ["gelPolish", "vernis-semi-permanent"],
  ["gelNails", "pose-gel"],
  ["nailArt", "nail-art"],
  ["facial", "soins-du-visage"],
  ["scrub", "gommage-corps"],
  ["waxing", "epilation"],
  ["makeup", "maquillage"],
  ["lashes", "extension-de-cils"],
]
const BIEN_ETRE = [
  ["spa", "spa-massage"],
  ["hammam", "hammam-gommage"],
  ["massage", "massage"],
  ["body", "soins-du-corps"],
]
const RESERVATION = [["online"], ["slot"], ["pay"], ["deposit"], ["cancel"], ["waitlist"], ["review"], ["partner"], ["package"]]

export default async function Glossaire() {
  // A term links to its category page only when the site has that page.
  const [{ nodeBySlug }, locale] = await Promise.all([getCatalog(), getLocale()])
  const t = getT(glossary, locale)
  const tc = getT(common, locale)
  const rules = { payRule: tc("payRule"), cancelRule: tc("cancelRule") }
  const link = (rows) => rows.map(([id, slug]) => [t(`${id}T`), t(`${id}D`, rules), slug && nodeBySlug[slug] ? `/${slug}` : undefined])
  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/glossaire"
      subtitle={t("subtitle")}
      sections={[
        { p: [t("intro")] },
        { h: t("hairH"), dl: link(COIFFURE) },
        { h: t("beautyH"), dl: link(ESTHETIQUE) },
        { h: t("wellnessH"), dl: link(BIEN_ETRE) },
        { h: t("bookingH"), dl: link(RESERVATION) },
      ]}
      ctas={[
        { href: "/salons", label: t("ctaSalons") },
        { href: "/faqs", label: t("ctaFaq") },
      ]}
    />
  )
}
