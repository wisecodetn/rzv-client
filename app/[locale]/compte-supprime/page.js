import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import account from "@/messages/account"
import common from "@/messages/common"

// Where account deletion lands: the account is gone, the visitor is told so
// in plain words. Not for search engines.
export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(account, locale)
  return pageMeta({
    title: t("deletedMeta"),
    description: t("deletedMetaDesc"),
    path: "/compte-supprime",
    robots: { index: false, follow: false },
    locale,
  })
}

export default async function CompteSupprimePage() {
  const t = await serverT(account)
  const tc = await serverT(common)
  return (
    <PageShell title={t("deletedTitle")} crumb={t("deletedMeta")} maxWidth={720}>
      <p style={{ fontSize: 14.5, color: "var(--muted-2)", lineHeight: 1.75, margin: 0 }}>
        {t("deletedBefore")}<Link href="/confidentialite#conservation" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("privacyPolicy")}</Link>{t("deletedAfter")}
      </p>
      <p style={{ marginTop: 22 }}>
        <Link href="/" className="btn-gold" style={{ display: "inline-block", background: "var(--gold)", color: "var(--on-gold)", borderRadius: 11, padding: "11px 22px", fontWeight: 800, fontSize: 13 }}>
          {tc("backHome")}
        </Link>
      </p>
    </PageShell>
  )
}
