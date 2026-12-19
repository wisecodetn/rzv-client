import { fmtDate, fmtNumber, getT } from "@/lib/i18n"
import { CONTRACTS, TRADES, WORK_TIMES, jobLabel, jobPlace, jobsUrl } from "@/lib/jobs"
import jobsNs from "@/messages/jobs"

const tag = { display: "inline-flex", alignItems: "center", height: 24, padding: "0 9px", borderRadius: 7, background: "var(--accent-soft)", fontSize: 12, fontWeight: 700, color: "var(--muted-2)" }

/**
 * One open offer, linking to its page on the jobs site (applying happens there).
 * Used by /emplois and the home page's Rezervy Jobs section.
 */
export default function JobOfferCard({ o, locale, compact = false }) {
  const t = getT(jobsNs, locale)
  const place = jobPlace(o.salon, locale)
  const n = (v) => fmtNumber(locale, v, { maximumFractionDigits: 0 })
  const salary = o.salary && (o.salary.min != null || o.salary.max != null) ? t("salary", { min: o.salary.min != null ? n(o.salary.min) : null, max: o.salary.max != null ? n(o.salary.max) : null }) : null
  return (
    <a
      href={jobsUrl(locale, `/offres/${o.slug}`)}
      data-job={o.slug}
      className="lift"
      style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: compact ? "13px 15px" : "16px 18px", color: "var(--ink)", display: "flex", flexDirection: "column", gap: compact ? 6 : 8 }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
        <strong style={{ fontSize: compact ? 14.5 : 15.5 }} dir="auto">{o.title}</strong>
        {o.state === "full" && <span style={{ ...tag, color: "var(--amber)", flex: "none" }}>{t("full")}</span>}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>
        <bdi dir="auto">{o.salon?.name}</bdi>
        {place ? ` · ${place}` : ""}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <span style={tag}>{jobLabel(TRADES, o.trade, locale)}</span>
        <span style={tag}>{jobLabel(CONTRACTS, o.contract, locale)}</span>
        {!compact && <span style={tag}>{jobLabel(WORK_TIMES, o.workTime, locale)}</span>}
        {salary && <span style={tag}>{salary}</span>}
      </div>
      {!compact && o.openedAt && <div style={{ fontSize: 12, color: "var(--faint)" }}>{t("postedOn", { date: fmtDate(locale, o.openedAt, { day: "numeric", month: "short" }) })}</div>}
    </a>
  )
}
