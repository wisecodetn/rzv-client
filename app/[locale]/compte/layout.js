"use client"
import { useEffect } from "react"
import Link from "@/components/Link"
import { usePath, useRouter, useT } from "@/components/LocaleProvider"
import common from "@/messages/common"
import account from "@/messages/account"
import { useAuth } from "@/components/AuthProvider"
import Phone from "@/components/Phone"

const ICON = {
  dash: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  profil: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  rdv: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  favoris: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z",
  fid: "M12 2l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 20.2 6.8 18.1l1-5.8L3.5 8.2l5.9-.9z",
  aide: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
}
const SECTIONS = [
  { href: "/compte", l: "acctDash", icon: "dash" },
  { href: "/compte/profil", l: "acctProfile", icon: "profil" },
  { href: "/compte/rendez-vous", l: "acctBookings", icon: "rdv" },
  { href: "/compte/favoris", l: "acctFavorites", icon: "favoris" },
  { href: "/compte/abonnements", l: "acctLoyalty", icon: "fid" },
  { href: "/compte/aide", l: "help", icon: "aide" },
]

export default function CompteLayout({ children }) {
  const { user, ready } = useAuth()
  const router = useRouter()
  const tc = useT(common)
  const ta = useT(account)
  // Without the language prefix: compared with the hrefs below, and handed to
  // /connexion as `next` (the router puts the language back on both sides).
  const pathname = usePath() || "/compte"

  useEffect(() => { if (ready && !user) router.replace("/connexion?next=" + encodeURIComponent(pathname)) }, [ready, user, pathname, router])
  if (!ready || !user) return null

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "34px 24px 60px", overflowX: "hidden" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--gold)", color: "var(--on-gold)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, flex: "none" }}>{user.initials}</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="serif" style={{ fontSize: 23 }}>{user.name}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email || <Phone value={user.phone} />}</div>
        </div>
      </div>

      <div className="account-layout" style={{ marginTop: 24 }}>
        <nav aria-label={ta("myAccount")} className="account-nav">
          <div className="account-navlist">
            {SECTIONS.map((s) => {
              const on = s.href === "/compte" ? pathname === "/compte" : pathname.startsWith(s.href)
              return (
                <Link key={s.href} href={s.href} className="account-nav-item" style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", borderRadius: 11, fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? "var(--gold-dark)" : "var(--muted-2)", background: on ? "rgba(0,0,0,0.1)" : "transparent", border: on ? "1px solid rgba(0,0,0,0.3)" : "1px solid transparent", whiteSpace: "nowrap" }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[s.icon]} /></svg>{s.l === "help" ? ta("help") : tc(s.l)}
                </Link>
              )
            })}
          </div>
        </nav>

        <div style={{ minWidth: 0, overflowX: "hidden" }}>{children}</div>
      </div>
    </div>
  )
}
