import Link from "@/components/Link"
import JobOfferCard from "@/components/jobs/JobOfferCard"
import { getT } from "@/lib/i18n"
import { SITE } from "@/lib/site"
import { TRADES, getLatestJobs, jobLabel, jobsUrl } from "@/lib/jobs"
import jobsNs from "@/messages/jobs"

/**
 * Home page: Rezervy Jobs in one block — what it is, the way in (jobs site, /emplois,
 * Rezervy Pro for salons) and the three newest offers. With no offer open yet, the
 * trades take their place, each opening the jobs site already filtered.
 */
export default async function JobsSection({ locale }) {
  const t = getT(jobsNs, locale)
  const { total, items } = await getLatestJobs(3)
  return (
    <section className="wrap" style={{ padding: "44px 24px 8px" }} aria-labelledby="home-jobs-title" data-home-jobs>
      <div className="jobs-home">
        <div>
          {/* Simplified 2026-12-23 (user: "over designed"): a plain label, no check list, one button. */}
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--muted)" }}>{t("homeBadge")}</span>
          <h2 id="home-jobs-title" className="serif" style={{ fontSize: "clamp(22px, 2.6vw, 26px)", fontWeight: 400, margin: "8px 0 0", lineHeight: 1.25 }}>{t("homeTitle")}</h2>
          <p style={{ fontSize: 14.5, color: "var(--muted-2)", lineHeight: 1.7, margin: "10px 0 0", maxWidth: 520 }}>{t("homeText")}</p>
          <div className="jobs-home-actions">
            <a href={jobsUrl(locale, "/")} data-home-cta="offers" className="jobs-home-btn">{t("homeCta")}</a>
            <Link href="/emplois" data-home-cta="more" className="link-soft" style={{ fontSize: 13.5, fontWeight: 700, color: "var(--gold-dark)" }}>{t("homeMore")} <span className="flip-rtl">→</span></Link>
          </div>
          <a href={`${SITE.proUrl}/recrutement`} className="link-soft jobs-home-salon" style={{ display: "inline-block", marginTop: 14, fontSize: 12.5, fontWeight: 600, color: "var(--muted)" }}>
            {t("homeSalon")} <span className="flip-rtl">→</span>
          </a>
        </div>
        <div>
          {items.length > 0 ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted)" }}>{t("homeLatest")}</span>
                {total > items.length && <a href={jobsUrl(locale, "/")} className="link-soft" style={{ fontSize: 12.5, fontWeight: 800, color: "var(--gold-dark)" }}>{t("latestAll")}</a>}
              </div>
              <div className="jobs-home-offers" style={{ display: "grid", gap: 10 }}>
                {items.map((o) => <JobOfferCard key={o.id} o={o} locale={locale} compact />)}
              </div>
            </>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
              {Object.keys(TRADES).map((k) => (
                <a key={k} href={jobsUrl(locale, `/?trade=${k}`)} className="jobs-region" style={{ justifyContent: "center", borderRadius: 12 }}>{jobLabel(TRADES, k, locale)}</a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
