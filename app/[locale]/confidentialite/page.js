import { Fragment } from "react"
import Link from "@/components/Link"
import PageShell, { Section } from "@/components/PageShell"
import { getAssistantStatus } from "@/lib/assistant"
import { pageMeta } from "@/lib/meta"
import { OPERATOR } from "@/lib/site"
import { getT, fmtDate } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import legalPrivacy from "@/messages/legalPrivacy"
import common from "@/messages/common"

/** Date of the last update of this policy (shown per language). */
const UPDATED = new Date(Date.UTC(2026, 10, 23)) // anonymous audience measurement added

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(legalPrivacy, locale)
  return pageMeta({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/confidentialite",
    locale,
  })
}

/**
 * Turns a message into React nodes: `<tag>text</tag>` calls `parts[tag](text)`,
 * `{name}` is replaced by `parts[name]` (a string or a node).
 */
function rich(text, parts) {
  const out = []
  let last = 0
  for (const m of text.matchAll(/<(\w+)>(.*?)<\/\1>|\{(\w+)\}/g)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const v = m[1] ? parts[m[1]]?.(m[2]) ?? m[2] : parts[m[3]] ?? m[0]
    out.push(<Fragment key={m.index}>{v}</Fragment>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/* Written to match what the site actually does — every recipient, cookie and
   retention rule below exists in the code (server: client-auth deleteAccount,
   clients lookupByPhone, marketing MARKETING_KINDS, the hourly log and
   assistant purges). Change the code and this page together. */
export default async function Confidentialite() {
  const [{ retentionDays }, locale] = await Promise.all([getAssistantStatus(), getLocale()])
  const t = getT(legalPrivacy, locale)
  const tc = getT(common, locale)
  const mail = <a href={`mailto:${OPERATOR.email}`} title={t("mailTitle", { email: OPERATOR.email })}>{OPERATOR.email}</a>
  const parts = {
    b: (c) => <b>{c}</b>,
    profile: (c) => <Link href="/compte/profil">{c}</Link>,
    assistant: (c) => <Link href="/assistant">{c}</Link>,
    mail,
    name: OPERATOR.name,
    address: `${OPERATOR.street}, ${OPERATOR.postalCode} ${OPERATOR.city}, ${tc("tunisia")}`,
    // Arabic pages are right-to-left: the number is isolated so its digit groups keep their order.
    phone: locale === "ar" ? `⁦${OPERATOR.phone}⁩` : OPERATOR.phone,
    hours: tc("supportHours").toLowerCase(),
    days: t("days", { n: retentionDays }),
  }
  const r = (key) => rich(t(key), parts)
  const date = fmtDate(locale, UPDATED, { month: "long", year: "numeric", timeZone: "UTC" })
  return (
    <PageShell title={t("title")} crumb={t("crumb")} maxWidth={800} subtitle={t("updated", { date })}>
      {locale !== "fr" && (
        <p role="note" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 16px", margin: 0, fontSize: 13, color: "var(--muted-2)", lineHeight: 1.65 }}>
          {t("translationNotice")}
        </p>
      )}
      <Section h={t("controllerH")}>{r("controller")}</Section>
      <Section h={t("collectH")}>
        {r("collectAccount")}
        <br />
        {r("collectBookings")}
        <br />
        {r("collectMessages")}
        <br />
        {r("collectTech")}
      </Section>
      <Section h={t("useH")}>{r("use")}</Section>
      <Section h={t("shareH")}>
        {r("shareSalon")}
        <br />
        {r("shareOthers")}
        <br />
        {r("shareProviders")}
        <br />
        {r("shareAbroad")}
      </Section>
      <Section id="conservation" h={t("keepH")}>
        {r("keepIntro")}
        <br />{r("keepErased")}
        <br />{r("keepSalons")}
        <br />{r("keepUs")}
        <br />{r("keepReviews")}
        <br />
        {r("keepEnd")}
      </Section>
      <Section h={t("rightsH")}>{r("rights")}</Section>
      <Section h={t("cookiesH")}>{r("cookies")}</Section>
      <Section id="assistant" h={t("assistantH")}>{r("assistant")}</Section>
    </PageShell>
  )
}
