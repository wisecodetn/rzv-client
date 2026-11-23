import InfoPage from "@/components/pages/InfoPage"
import Link from "@/components/Link"
import { pageMeta } from "@/lib/meta"
import { SITE, OPERATOR, LEGAL, HOST } from "@/lib/site"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import legalNotice from "@/messages/legalNotice"
import common from "@/messages/common"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(legalNotice, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDescription"),
    path: "/mentions-legales",
    locale,
  })
}

const host = new URL(SITE.url).hostname

export default async function MentionsLegales() {
  const locale = await getLocale()
  const t = getT(legalNotice, locale)
  const tc = getT(common, locale)
  // Arabic pages are right-to-left: the number is isolated so its digit groups keep their order.
  const phone = locale === "ar" ? `⁦${OPERATOR.phone}⁩` : OPERATOR.phone
  const address = `${OPERATOR.street}, ${OPERATOR.postalCode} ${OPERATOR.city}, ${tc("tunisia")}`
  const hostAddress = HOST.address.replace(/, Allemagne$/, `, ${t("germany")}`)
  const line = (key, v) => t(key, { v })
  // Only what is known: an empty legal field is left out rather than printed
  // as a placeholder (see LEGAL in lib/site.js).
  const publisher = [
    line("publisher", OPERATOR.name),
    LEGAL.legalForm && line("legalForm", LEGAL.legalForm),
    LEGAL.taxId && line("taxId", LEGAL.taxId),
    LEGAL.capital && line("capital", LEGAL.capital),
    line("seat", address),
    line("phone", phone),
    line("email", OPERATOR.email),
    LEGAL.publicationDirector && line("director", LEGAL.publicationDirector),
  ].filter(Boolean)

  return (
    <InfoPage
      title={t("title")}
      path="/mentions-legales"
      subtitle={t("subtitle", { host })}
      sections={[
        ...(locale !== "fr"
          ? [{
              node: (
                <p role="note" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 16px", margin: 0, fontSize: 13, color: "var(--muted-2)", lineHeight: 1.65 }}>
                  {t("translationNotice")}
                </p>
              ),
            }]
          : []),
        {
          h: t("publisherH"),
          p: [t("publisherP", { host, name: OPERATOR.name })],
          list: publisher,
        },
        {
          h: t("hostH"),
          p: [t("hostP")],
          list: [line("hostName", HOST.name), line("hostAddress", hostAddress), line("hostWebsite", HOST.website)],
        },
        {
          h: t("ipH"),
          p: [t("ip1"), t("ip2"), t("ip3")],
        },
        {
          h: t("dataH"),
          p: [t("data1"), t("data2", { email: OPERATOR.email })],
          node: (
            <p style={{ fontSize: 14, color: "var(--muted-2)", lineHeight: 1.8, margin: 0 }}>
              {t("detailBefore")}
              <Link href="/confidentialite" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("detailLink")}</Link>
              {t("detailAfter")}
            </p>
          ),
        },
        {
          h: t("cookiesH"),
          p: [t("cookies")],
        },
        {
          h: t("liabilityH"),
          p: [t("liability1"), t("liability2"), t("liability3")],
        },
        {
          h: t("lawH"),
          p: [t("law")],
        },
        {
          h: t("contactH"),
          p: [t("contact", { email: OPERATOR.email, phone, hours: tc("supportHours").toLowerCase() })],
        },
      ]}
      ctas={[
        { href: "/cgv", label: t("ctaTerms") },
        { href: "/confidentialite", label: t("ctaPrivacy") },
      ]}
    />
  )
}
