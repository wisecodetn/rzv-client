"use client"

import { useState } from "react"
import { useLocale, useT } from "@/components/LocaleProvider"
import { DEFAULT_LOCALE, fmtDate, fmtNumber } from "@/lib/i18n"
import { criterionLabel, reviewsLabel } from "@/lib/salon-i18n"
import salonMsgs from "@/messages/salon"

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n)
/** A score in the page's language ("4,8" in French, "4.8" in English). */
const score = (locale, n) => (n == null ? "—" : locale === DEFAULT_LOCALE ? String(n).replace(".", ",") : fmtNumber(locale, n, { maximumFractionDigits: 3 }))

/**
 * The salon's reputation, in one compact card — hidden while the salon has no review.
 *
 * "Note globale" breaks the score down by criterion — a salon rated 4,8 on
 * savoir-faire but 3,2 on propreté is a very different proposition from one
 * that averages 4,0 everywhere, and a single number hides that. "Avis" lists
 * what people actually wrote.
 */
export default function SalonReviews({ ratings, reviews = [] }) {
  const t = useT(salonMsgs)
  const locale = useLocale()
  const fr = (n) => score(locale, n)
  // The API's review date is written in French; elsewhere it is re-said from its timestamp.
  const dateOf = (rv) => (locale === DEFAULT_LOCALE || !rv.at ? rv.date : fmtDate(locale, rv.at, { day: "numeric", month: "long", year: "numeric" }))
  const [tab, setTab] = useState("note")
  const count = ratings?.count ?? 0
  const criteria = (ratings?.criteria ?? []).filter((c) => c.score != null)
  // No reviews yet: no block at all (an empty « Aucun avis » card only says the salon is new).
  if (count === 0 && reviews.length === 0) return null

  return (
    <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 18 }}>
      <div role="tablist" aria-label={t("reviewsAria")} style={{ display: "flex", gap: 18, borderBottom: "1px solid var(--line-soft)", marginBottom: 14 }}>
        <Tab id="note" active={tab === "note"} onClick={() => setTab("note")}>
          {t("tabRating")}
        </Tab>
        <Tab id="avis" active={tab === "avis"} onClick={() => setTab("avis")}>
          {t("tabReviews", { count })}
        </Tab>
      </div>

      {/* Both panels are always in the HTML (the inactive one is just hidden):
          the review texts used to exist only after a click, so search engines
          never saw what clients wrote. */}
      {count === 0 ? (
        <Empty>{t("noReviews")}</Empty>
      ) : (
        <>
        <div role="tabpanel" id="panel-note" aria-labelledby="tab-note" hidden={tab !== "note"}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 14 }}>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>{fr(ratings.overall)}</div>
            <div>
              <div role="img" aria-label={t("outOf5", { n: fr(ratings.overall) })} style={{ color: "var(--amber)", fontSize: 13, letterSpacing: 2 }}>
                {stars(Math.round(ratings.overall ?? 0))}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                {reviewsLabel(locale, count)}
              </div>
            </div>
          </div>

          {criteria.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {criteria.map((c) => (
                <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <div style={{ fontSize: 12, color: "var(--muted-2)", flex: 1, minWidth: 0 }}>{locale === DEFAULT_LOCALE ? c.label : criterionLabel(locale, c)}</div>
                  <div style={{ width: 74, height: 6, borderRadius: 999, background: "var(--line-2)", overflow: "hidden", flex: "none" }}>
                    <div style={{ width: `${(c.score / 5) * 100}%`, height: "100%", borderRadius: 999, background: "var(--gold)" }} />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 800, width: 26, textAlign: "end", flex: "none" }}>{fr(c.score)}</div>
                </div>
              ))}
            </div>
          ) : (
            // Reviews imported before the criteria existed only carry a total.
            <div style={{ fontSize: 12, color: "var(--muted)" }}>{t("noCriteria")}</div>
          )}
        </div>
        <div role="tabpanel" id="panel-avis" aria-labelledby="tab-avis" hidden={tab !== "avis"} style={{ flexDirection: "column", gap: 10, maxHeight: 330, overflowY: "auto", display: tab === "avis" ? "flex" : "none" }}>
          {reviews.map((rv, i) => (
            <div key={rv.id ?? i} style={{ borderBottom: i < reviews.length - 1 ? "1px solid var(--line-soft)" : "none", paddingBottom: 10 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ fontWeight: 800, fontSize: 12.5 }}>{rv.n === "Anonyme" ? t("anonymous") : rv.n}</div>
                <div role="img" aria-label={t("outOf5", { n: rv.starsNum })} style={{ fontSize: 11, color: "var(--amber)", letterSpacing: 1.5 }}>{stars(rv.starsNum)}</div>
                <div style={{ flex: 1 }} />
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{dateOf(rv)}</div>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--muted-2)", lineHeight: 1.6, marginTop: 5 }}>{rv.txt}</div>
            </div>
          ))}
        </div>
        </>
      )}
    </div>
  )
}

function Tab({ id, active, onClick, children }) {
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={active}
      aria-controls={`panel-${id}`}
      onClick={onClick}
      style={{
        background: "transparent",
        border: "none",
        borderBottom: `2px solid ${active ? "var(--ink)" : "transparent"}`,
        padding: "0 0 9px",
        marginBottom: -1,
        fontWeight: active ? 800 : 600,
        fontSize: 13,
        color: active ? "var(--ink)" : "var(--muted)",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}

function Empty({ children }) {
  return (
    <div
      style={{
        background: "var(--line-2)",
        borderRadius: 12,
        padding: "34px 16px",
        textAlign: "center",
        fontSize: 13,
        color: "var(--muted)",
      }}
    >
      {children}
    </div>
  )
}
