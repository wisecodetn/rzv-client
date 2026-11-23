import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import { getT, localePath } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import booking from "@/messages/booking"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(booking, locale)
  return {
    title: t("manageTitle"),
    description: t("manageDesc"),
    alternates: { canonical: localePath(locale, "/gerer-rendez-vous") },
    robots: { index: false, follow: true },
  }
}

/* Every booking is made from a client account, so that is where it is managed —
   reschedule and cancel are real there. */
export default async function GererRdvPage() {
  const t = await serverT(booking)
  return (
    <PageShell title={t("manageTitle")} subtitle={t("manageSub")}>
      <div style={{ maxWidth: 460, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: 24 }}>
        <Link
          href="/compte/rendez-vous"
          className="btn-gold"
          style={{ display: "block", textAlign: "center", background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: 13, fontWeight: 800, fontSize: 14 }}
        >
          {t("seeBookings")}
        </Link>
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.6 }}>
          {t("noAccount")}{" "}
          <Link href="/inscription" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>
            {t("createAccount")}
          </Link>
          .
        </div>
      </div>
    </PageShell>
  )
}
