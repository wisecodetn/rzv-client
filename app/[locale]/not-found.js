import Link from "@/components/Link"
import { serverT } from "@/lib/i18n-server"
import common from "@/messages/common"

const SUGGESTIONS = [
  { href: "/a-propos", l: "nfAbout", d: "nfAboutD", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 16v-4 M12 8h.01" },
  { href: "/contact", l: "nfContact", d: "nfContactD", icon: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6" },
  { href: "/faqs", l: "nfHelp", d: "nfHelpD", icon: "M9.1 9a3 3 0 1 1 5.8 1c0 2-3 3-3 3 M12 17h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" },
  { href: "/compte/rendez-vous", l: "nfManage", d: "nfManageD", icon: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" },
  { href: "/cgv", l: "nfTerms", d: "nfTermsD", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M9 13h6 M9 17h6" },
  { href: "/confidentialite", l: "nfPrivacy", d: "nfPrivacyD", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4" },
]

export default async function NotFound() {
  const t = await serverT(common)
  return (
    <div className="wrap" style={{ padding: "56px 24px 80px", maxWidth: 900, textAlign: "center" }}>
      <div className="serif" style={{ fontSize: 84, lineHeight: 1, color: "var(--gold)", letterSpacing: "0.02em" }}>404</div>
      <h1 className="serif" style={{ fontSize: 30, margin: "12px 0 0", fontWeight: 400 }}>{t("nfTitle")}</h1>
      <p style={{ color: "var(--muted)", fontSize: 14.5, marginTop: 10, maxWidth: 480, marginLeft: "auto", marginRight: "auto", lineHeight: 1.65 }}>
        {t("nfText")}
      </p>

      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
        <Link href="/" className="btn-gold" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "13px 26px", fontWeight: 800, fontSize: 14 }}>{t("backHome")}</Link>
        <Link href="/salons" className="btn-outline" style={{ background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 12, padding: "13px 26px", fontWeight: 800, fontSize: 14 }}>{t("exploreSalons")}</Link>
      </div>

      <div style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 44, marginBottom: 14 }}>{t("usefulPages")}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 12, textAlign: "start" }}>
        {SUGGESTIONS.map((s) => (
          <Link key={s.href} href={s.href} className="card-hover" style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: "14px 16px", color: "var(--ink)" }}>
            <span style={{ width: 38, height: 38, borderRadius: 11, background: "var(--accent-soft)", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gold-dark)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
            </span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontWeight: 800, fontSize: 13.5 }}>{t(s.l)}</span>
              <span style={{ display: "block", fontSize: 11.5, color: "var(--muted)", marginTop: 1 }}>{t(s.d)}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
