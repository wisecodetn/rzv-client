import Link from "@/components/Link"
import { serverT } from "@/lib/i18n-server"
import salonMsgs from "@/messages/salon"

/**
 * Mode vitrine — a salon Rezervy shows before it has joined: no booking, no
 * contact (the API sends none). Said plainly where the "Réserver" button and the
 * contact card would be, with the way in for the salon itself.
 *
 * `compact`: one line, for the header and the phone bar.
 */
export default async function PreviewNotice({ name, compact = false, style }) {
  const t = await serverT(salonMsgs)
  if (compact) {
    return (
      <span style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 700, ...style }}>
        {t("comingSoon")}
      </span>
    )
  }
  return (
    <div style={{ background: "var(--card)", border: "1px dashed var(--accent-line)", borderRadius: 16, padding: "16px 18px", ...style }}>
      <div style={{ fontWeight: 800, fontSize: 13.5 }}>{t("vitrineTitle")}</div>
      <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6, margin: "6px 0 10px" }}>
        {t("vitrineText", { name })}
      </p>
      <Link href="/devenir-partenaire" style={{ fontSize: 12.5, fontWeight: 800, color: "var(--gold-dark)" }}>
        {t("vitrineCta")} <span className="flip-rtl">→</span>
      </Link>
    </div>
  )
}
