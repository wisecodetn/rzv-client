import Image from "@/components/Image"
import { INTL_LOCALE } from "@/lib/i18n"
import { formatSize } from "@/lib/app-download"

/**
 * The download block of the customer app: icon, Android · free, the button
 * (the APK served by the API, or the Google Play page once published) and the
 * version line. Without an APK online it says the app is coming — never a dead
 * link. `compact` = the home-page variant (no notes, no fingerprint).
 */
export default function AppDownloadCard({ app, t, locale, compact = false }) {
  const date = app?.updatedAt ? new Intl.DateTimeFormat(INTL_LOCALE[locale], { day: "numeric", month: "long", year: "numeric" }).format(new Date(app.updatedAt)) : null
  const href = app ? (app.published && app.storeUrl ? app.storeUrl : app.url) : null
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {!compact && (
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Image src="/app/rezervy-app-icon.png" alt={t("iconAlt")} width={64} height={64} style={{ borderRadius: 16, flex: "none" }} />
          <div>
            <div className="serif" style={{ fontSize: 20 }}>Rezervy</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>
              {t("android")} · {t("free")}
            </div>
          </div>
        </div>
      )}

      {href ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
          <a
            href={href}
            // The APK is a file: "download" keeps the browser from trying to open it.
            {...(app.published ? { target: "_blank", rel: "noopener noreferrer" } : { download: true })}
            className="btn-gold"
            style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "13px 22px", fontWeight: 800, fontSize: 14 }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            {app.published ? t("onPlay") : t("download")}
          </a>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            {t("version", { v: app.version })}
            {app.size ? ` · ${formatSize(app.size, locale)}` : ""}
            {date ? ` · ${t("updated", { d: date })}` : ""}
          </div>
        </div>
      ) : (
        <div>
          <span style={{ fontSize: 11, fontWeight: 800, borderRadius: 999, padding: "4px 11px", background: "var(--accent-soft)", color: "var(--gold-dark)", letterSpacing: "0.03em", textTransform: "uppercase" }}>
            {t("soonTitle")}
          </span>
          <p style={{ fontSize: 13.5, color: "var(--muted-2)", lineHeight: 1.7, margin: "10px 0 0" }}>{t("soonText")}</p>
        </div>
      )}

      {!compact && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5, color: "var(--muted-2)", lineHeight: 1.65 }}>
          {app && !app.published && <div>{t("notPlay")}</div>}
          <div>{t("iphone")}</div>
          {app?.sha256 && !app.published && (
            <details style={{ fontSize: 12, color: "var(--muted)" }}>
              <summary style={{ cursor: "pointer" }}>{t("fingerprint")}</summary>
              <code dir="ltr" style={{ display: "block", marginTop: 6, wordBreak: "break-all", fontSize: 11.5 }}>{app.sha256}</code>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
