import Link from "@/components/Link"
import JobOfferCard from "@/components/jobs/JobOfferCard"
import { getT } from "@/lib/i18n"
import { SITE } from "@/lib/site"
import { TRADES, getLatestJobs, jobLabel, jobsUrl } from "@/lib/jobs"
import jobsNs from "@/messages/jobs"

const CHECK = "M20 6 9 17l-5-5"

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
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, padding: "5px 12px", fontSize: 11.5, fontWeight: 800, background: "var(--gold)", color: "var(--on-gold)" }}>{t("homeBadge")}</span>
          <h2 id="home-jobs-title" className="serif" style={{ fontSize: 28, fontWeight: 400, margin: "14px 0 0", lineHeight: 1.2 }}>{t("homeTitle")}</h2>
          <p style={{ fontSize: 14.5, color: "var(--muted-2)", lineHeight: 1.7, margin: "10px 0 0", maxWidth: 520 }}>{t("homeText")}</p>
          <ul style={{ listStyle: "none", padding: 0, margin: "16px 0 0", display: "flex", flexWrap: "wrap", gap: "8px 18px" }}>
            {t("homePoints").map((p) => (
              <li key={p} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={CHECK} /></svg>
                {p}
              </li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
            <a href={jobsUrl(locale, "/")} data-home-cta="offers" style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "13px 22px", fontWeight: 800, fontSize: 14 }}>{t("homeCta")}</a>
            <Link href="/emplois" data-home-cta="more" style={{ border: "1px solid var(--line-2)", color: "var(--ink)", borderRadius: 12, padding: "13px 22px", fontWeight: 800, fontSize: 14 }}>{t("homeMore")}</Link>
          </div>
          <a href={`${SITE.proUrl}/recrutement`} className="link-soft" style={{ display: "inline-block", marginTop: 16, fontSize: 13, fontWeight: 700, color: "var(--muted-2)" }}>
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
              <div style={{ display: "grid", gap: 10 }}>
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
