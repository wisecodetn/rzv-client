import PageShell, { Section } from "@/components/PageShell"
import { pageMeta } from "@/lib/meta"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { OPERATOR } from "@/lib/site"
import { getT, fmtDate } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import legalTerms from "@/messages/legalTerms"
import common from "@/messages/common"

/** Date of the last update of these terms (shown per language). */
const UPDATED = new Date(Date.UTC(2026, 9, 15))

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(legalTerms, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDescription"),
    path: "/cgv",
    locale,
  })
}

const SECTIONS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13"]

export default async function CGU() {
  const locale = await getLocale()
  const t = getT(legalTerms, locale)
  const tc = getT(common, locale)
  // Arabic pages are right-to-left: the phone number is isolated so its digit
  // groups keep their order. French output is unchanged.
  const phone = locale === "ar" ? `⁦${OPERATOR.phone}⁩` : OPERATOR.phone
  const vars = {
    name: OPERATOR.name,
    address: `${OPERATOR.street}, ${OPERATOR.postalCode} ${OPERATOR.city}, ${tc("tunisia")}`,
    phone,
    email: OPERATOR.email,
    city: OPERATOR.city,
    hours: tc("supportHours").toLowerCase(),
  }
  const date = fmtDate(locale, UPDATED, { month: "long", year: "numeric", timeZone: "UTC" })
  return (
    <>
    <JsonLd data={breadcrumbLd([{ name: t("home"), url: "/" }, { name: t("crumb"), url: "/cgv" }], locale)} />
    <PageShell title={t("title")} crumb={t("crumb")} maxWidth={800} subtitle={t("updated", { date })}>
      {locale !== "fr" && (
        <p role="note" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 16px", margin: 0, fontSize: 13, color: "var(--muted-2)", lineHeight: 1.65 }}>
          {t("translationNotice")}
        </p>
      )}
      {SECTIONS.map((s) => (
        <Section key={s} h={t(`${s}h`)}>{t(s, vars)}</Section>
      ))}
    </PageShell>
    </>
  )
}
