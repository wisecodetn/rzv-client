import Link from "@/components/Link"
import Image from "@/components/Image"
import AppDownloadCard from "@/components/AppDownloadCard"

/**
 * One of Rezervy's phone apps, promoted on a page: text and download on one
 * side, a phone drawn in HTML/CSS on the other (no screenshot to keep up to
 * date). Used for the customer app on the home page and for Rezervy Pro on
 * /devenir-partenaire — `copy` holds the words, `screen` what the phone shows.
 * The phone is an illustration (aria-hidden); everything a reader needs is in
 * the text. Colours are the site's theme tokens (light and dark themes).
 *
 * `t` is the download card's translator (messages/appPage keys: download,
 * version, soonTitle, soonText…).
 */
const ICONS = {
  fast: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20",
  calendar: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  team: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87",
}

export default function AppPromo({ id, app, t, copy, screen, icons = ["fast", "bell", "globe"] }) {
  return (
    <section className="wrap" style={{ padding: "48px 24px 8px" }} aria-labelledby={id}>
      <div className="app-promo2">
        <div className="app-promo2-text">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Image src="/app/rezervy-app-icon.png" alt={copy.iconAlt} title={copy.title} width={52} height={52} style={{ borderRadius: 14, flex: "none", boxShadow: "0 8px 22px var(--shadow)" }} />
            <span className="app-promo2-badge">{copy.badge}</span>
          </div>
          <h2 id={id} className="serif" style={{ fontSize: "clamp(24px, 3vw, 32px)", fontWeight: 400, lineHeight: 1.2, margin: "18px 0 0" }}>
            {copy.title}
          </h2>
          <p style={{ fontSize: 14.5, color: "var(--muted-2)", lineHeight: 1.7, margin: "10px 0 0", maxWidth: 520 }}>{copy.text}</p>

          <ul className="app-promo2-points">
            {copy.points.map((x, i) => (
              <li key={x}>
                <span className="app-promo2-ico" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={ICONS[icons[i % icons.length]]} />
                  </svg>
                </span>
                <span>{x}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "14px 22px", marginTop: 22 }}>
            <AppDownloadCard app={app} t={t} locale={copy.locale} compact />
            {copy.more && (
              <Link href={copy.more.href} className="link-soft" style={{ fontSize: 13.5, fontWeight: 700, color: "var(--gold-dark)", paddingTop: 13 }}>
                {copy.more.label} <span className="flip-rtl">→</span>
              </Link>
            )}
          </div>
          {copy.note && <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6, margin: "14px 0 0", maxWidth: 520 }}>{copy.note}</p>}
        </div>

        {/* The phone: decoration only. */}
        <div className="app-promo2-visual" aria-hidden="true">
          <div className="app-promo2-glow" />
          <div className="app-promo2-phone">
            <div className="app-promo2-notch" />
            <div className="app-promo2-screen">{screen}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The phone's top notification ("Rezervy · …"). */
export function PhoneNotif({ title = "Rezervy", text, children }) {
  return (
    <div className="app-promo2-notif">
      <Image src="/app/rezervy-app-icon.png" alt="" width={26} height={26} style={{ borderRadius: 7, flex: "none" }} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 10.5, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: 10.5, color: "var(--muted)", lineHeight: 1.35 }}>{text}</div>
        {children}
      </div>
    </div>
  )
}

/** The customer app's screen: the reminder, the next appointment, a few times to book. */
export function ClientScreen({ ta, locale }) {
  return (
    <>
      <PhoneNotif text={ta("mockReminder")} />
      <div className="app-promo2-label" style={{ letterSpacing: locale === "ar" ? 0 : "0.06em" }}>{ta("mockNext")}</div>
      <div className="app-promo2-appt">
        <div className="app-promo2-date">
          <span style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase" }}>{ta("mockDay")}</span>
          <span style={{ fontSize: 18, fontWeight: 800, lineHeight: 1 }}>12</span>
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800 }}>{ta("mockService")}</div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
            <bdi dir="ltr">10:00</bdi> · {ta("mockSalon")}
          </div>
          <span className="app-promo2-ok">✓ {ta("mockConfirmed")}</span>
        </div>
      </div>
      <div className="app-promo2-slots">
        {["09:30", "10:00", "11:15", "14:00", "15:30", "17:00"].map((h, i) => (
          <span key={h} className={i === 1 ? "is-on" : undefined} dir="ltr">{h}</span>
        ))}
      </div>
      <div className="app-promo2-cta">{ta("mockBook")}</div>
    </>
  )
}

/** Rezervy Pro's screen: an online request to confirm, then the day's agenda. */
export function ProScreen({ t, locale }) {
  const rows = [
    { h: "09:30", c: t("proMockC1"), s: t("proMockS1"), k: "ok", color: "#7e9cd8" },
    { h: "11:00", c: t("proMockC2"), s: t("proMockS2"), k: "ok", color: "#5fbf9f" },
    { h: "14:30", c: t("proMockC3"), s: t("proMockS3"), k: "wait", color: "#d4a874" },
  ]
  return (
    <>
      <PhoneNotif title={t("proMockNotifTitle")} text={t("proMockNotif")}>
        <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
          <span className="app-promo2-mini is-main">{t("proMockConfirm")}</span>
          <span className="app-promo2-mini">{t("proMockLater")}</span>
        </div>
      </PhoneNotif>
      <div className="app-promo2-label" style={{ letterSpacing: locale === "ar" ? 0 : "0.06em" }}>{t("proMockToday")}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {rows.map((r) => (
          <div key={r.h} className="app-promo2-row" style={{ borderInlineStart: `3px solid ${r.color}` }}>
            <bdi dir="ltr" style={{ fontSize: 11, fontWeight: 800, width: 36, flex: "none" }}>{r.h}</bdi>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.c}</div>
              <div style={{ fontSize: 10, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.s}</div>
            </div>
            <span className={r.k === "ok" ? "app-promo2-ok" : "app-promo2-wait"} style={{ marginTop: 0 }}>{r.k === "ok" ? t("proMockOk") : t("proMockWait")}</span>
          </div>
        ))}
      </div>
      <div className="app-promo2-tabs">
        {["calendar", "team", "bell", "fast"].map((k, i) => (
          <span key={k} className={i === 0 ? "is-on" : undefined}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[k]} /></svg>
          </span>
        ))}
      </div>
    </>
  )
}
