import Link from "@/components/Link"
import JsonLd from "@/components/JsonLd"
import FaqAccordion from "@/components/FaqAccordion"
import JobOfferCard from "@/components/jobs/JobOfferCard"
import { abs, SITE } from "@/lib/site"
import { breadcrumbLd, faqLd } from "@/lib/jsonld"
import { getT, localePath } from "@/lib/i18n"
import { pageMeta } from "@/lib/meta"
import { getPlans, priceLabel } from "@/lib/plans"
import { TRADES, getLatestJobs, jobLabel, jobsUrl } from "@/lib/jobs"
import jobsNs from "@/messages/jobs"
import jobsArticle from "@/messages/jobsArticle"
import pages from "@/messages/pages"

/**
 * /emplois — Rezervy Jobs presented on rezervy.io (decided 2026-12-19): hero, the newest
 * offers, the trades (no counts or figures: user, same day), candidates, salons,
 * the recruiting limits of each plan from billing, FAQ. The long text (« À propos »,
 * for SEO) lives on the jobs site, jobs.rezervy.io/a-propos (user, same day); this
 * page links to each of its sections there. Nothing is applied for here: candidates go to jobs.rezervy.io,
 * salons to Rezervy Pro.
 */
export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(jobsNs, locale)
  return pageMeta({ absoluteTitle: t("metaTitle"), description: t("metaDesc"), path: "/emplois", locale })
}

const Svg = ({ d, size = 20, color = "currentColor", sw = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const TRADE_ICON = {
  coiffure: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M20 4 8.1 15.9 M14.5 14.5 20 20 M8.1 8.1 12 12",
  barbier: "M4 5h16v5H4z M6 10v9 M9 10v9 M12 10v9 M15 10v9 M18 10v9",
  esthetique: "M12 3l1.9 5.8L20 10.5l-5 3.6L16.9 20 12 16.6 7.1 20 9 14.1l-5-3.6 6.1-1.7z",
  ongles: "M7 21V9a5 5 0 0 1 10 0v12 M7 13h10 M10 6.5c.6-.9 1.3-1.3 2-1.3s1.4.4 2 1.3",
  maquillage: "M18 2l4 4-9 9-4-4z M9 11l-4 4c-1 1-1 3-3 4 3 1 5 0 6-1l4-4",
  massage: "M2 22c8 0 14-6 14-14V2C8 2 2 8 2 16z M2 22 16 8",
  reception: "M3 18h18 M5 18a7 7 0 0 1 14 0 M12 11V8 M10 8h4",
  gerance: "M3 7h18v13H3z M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2 M3 13h18",
}
const CHECK = "M20 6 9 17l-5-5"

const H2 = ({ children, sub, center, inverse, id }) => (
  <div style={{ textAlign: center ? "center" : undefined, maxWidth: center ? 640 : undefined, marginInline: center ? "auto" : undefined }}>
    <h2 id={id} className="serif" style={{ fontSize: 30, fontWeight: 400, margin: 0, lineHeight: 1.2 }}>{children}</h2>
    {sub && <p style={{ fontSize: 14.5, color: inverse ? "rgba(255,255,255,0.75)" : "var(--muted)", margin: "10px 0 0", lineHeight: 1.65 }}>{sub}</p>}
  </div>
)

const btn = (kind) => ({
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, padding: "13px 22px", fontWeight: 800, fontSize: 14, whiteSpace: "nowrap",
  ...(kind === "white" ? { background: "#ffffff", color: "#000000" }
    : kind === "ghost-white" ? { background: "rgba(255,255,255,0.08)", color: "#ffffff", border: "1px solid rgba(255,255,255,0.3)" }
    : kind === "primary" ? { background: "var(--gold)", color: "var(--on-gold)" }
    : { background: "transparent", color: "var(--ink)", border: "1px solid var(--line-2)" }),
})

/** Hero illustration: an offer as it looks on Rezervy Jobs, and an answer arriving. */
function HeroMock({ t }) {
  return (
    <div className="jobs-mock-stack" role="img" aria-label={t("mockAria")}>
      <div className="jobs-mock" aria-hidden="true" style={{ paddingBottom: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="jobs-kicker" style={{ fontSize: 10.5 }}>{t("mockKicker")}</span>
          <span className="jobs-pill is-ok">● {t("mockOpen")}</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12 }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: "linear-gradient(135deg,#2b2b2b,#555)", flex: "none" }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16.5 }}>{t("mockTitle")}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{t("mockSalon")}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
          {t("mockTags").map((x) => <span key={x} className="jobs-mock-tag">{x}</span>)}
          <span className="jobs-mock-tag">{t("mockSalary")}</span>
        </div>
        <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
          {[92, 100, 74].map((w, i) => <div key={i} style={{ height: 7, width: `${w}%`, borderRadius: 4, background: "var(--accent-soft)" }} />)}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <span style={{ ...btn("primary"), flex: 1, padding: "10px 14px", fontSize: 13 }}>{t("mockApply")}</span>
          <span style={{ ...btn("outline"), padding: "10px 14px", fontSize: 13 }}>{t("mockSaved")}</span>
        </div>
        <div className="jobs-track" style={{ marginTop: 18 }}>
          <i className="is-on" /><span className="is-on" /><i className="is-on" /><span className="is-on" /><i className="is-on" />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, fontWeight: 700, color: "var(--muted)", marginTop: 6 }}>
          {t("mockTrack").map((x) => <span key={x}>{x}</span>)}
        </div>
      </div>
      <div className="jobs-mock-notif" aria-hidden="true">
        <div style={{ width: 30, height: 30, borderRadius: 9, background: "var(--green-soft)", color: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Svg d={CHECK} size={16} sw={2.6} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)" }}>{t("mockNotifTitle")}</div>
          <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.4, marginTop: 2 }}>{t("mockNotif")}</div>
        </div>
      </div>
    </div>
  )
}

/** Candidate side illustration: a complete profile and its applications. */
function ProfileMock({ t }) {
  const shades = ["#d9d9d9", "#bdbdbd", "#9e9e9e", "#cfcfcf", "#e3e3e3", "#a8a8a8", "#c4c4c4", "#8f8f8f"]
  const tone = (i) => (i === 0 ? "is-ok" : "")
  return (
    <div className="jobs-mock" role="img" aria-label={t("mockProfile")} style={{ maxWidth: 440, marginInline: "auto" }}>
      <div aria-hidden="true">
        <span className="jobs-kicker" style={{ fontSize: 10.5 }}>{t("mockProfile")}</span>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 10 }}>
          <div className="jobs-avatar" style={{ width: 44, height: 44, fontSize: 14 }}>{t("mockProfileName").slice(0, 1)}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{t("mockProfileName")}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{t("mockProfileMeta")}</div>
          </div>
          <span className="jobs-pill is-ok">{t("mockReady")}</span>
        </div>
        <div style={{ height: 6, borderRadius: 4, background: "var(--green)", marginTop: 12 }} />
        <div className="jobs-photos">{shades.map((c, i) => <div key={i} style={{ background: `linear-gradient(135deg, ${c}, rgba(0,0,0,0.25))` }} />)}</div>
        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          <span className="jobs-mock-tag">{t("mockPhotos")}</span>
          <span className="jobs-mock-tag">{t("mockCv")}</span>
        </div>
        <div style={{ fontSize: 12, fontWeight: 800, marginTop: 16 }}>{t("mockApps")}</div>
        <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
          {t("mockAppRows").map(([title, st], i) => (
            <div key={title} className="jobs-row">
              <div style={{ minWidth: 0, flex: 1, fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
              <span className={`jobs-pill ${tone(i)}`}>{st}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Salon side illustration: the « Candidatures » inbox in Rezervy Pro. */
function InboxMock({ t }) {
  const st = t("mockSt")
  return (
    <div className="jobs-mock" role="img" aria-label={t("mockInbox")} style={{ maxWidth: 440, marginInline: "auto" }}>
      <div aria-hidden="true">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontWeight: 800, fontSize: 15 }}>{t("mockInbox")}</span>
          <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{t("mockInboxOffer")}</span>
        </div>
        <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
          {t("mockInboxRows").map(([name, meta, k]) => (
            <div key={name} className="jobs-row" style={{ padding: "11px 12px" }}>
              <div className="jobs-avatar">{name.slice(0, 1)}</div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 800 }}>{name}</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{meta}</div>
              </div>
              <span className={`jobs-pill ${k === "new" ? "is-new" : k === "short" ? "is-ok" : ""}`}>{st[k]}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 6, marginTop: 12 }}>
          {["#cfcfcf", "#a8a8a8", "#e0e0e0", "#bababa"].map((c, i) => <div key={i} style={{ aspectRatio: "1", borderRadius: 9, background: `linear-gradient(135deg, ${c}, rgba(0,0,0,0.25))` }} />)}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <span style={{ ...btn("primary"), flex: 1, padding: "10px 14px", fontSize: 13 }}>{t("mockInboxCta")}</span>
          <span className="jobs-pill is-ok" style={{ height: 40, padding: "0 14px", fontSize: 12.5 }}>{st.short}</span>
          <span className="jobs-pill" style={{ height: 40, padding: "0 14px", fontSize: 12.5 }}>{st.hired}</span>
        </div>
      </div>
    </div>
  )
}

function Steps({ items, inverse }) {
  return (
    <ol className="jobs-steps">
      {items.map(([title, text], i) => (
        <li key={title}>
          <span className="jobs-step-n">{i + 1}</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15.5 }}>{title}</div>
            <div style={{ fontSize: 13.5, lineHeight: 1.65, marginTop: 4, color: inverse ? "rgba(255,255,255,0.75)" : "var(--muted)" }}>{text}</div>
          </div>
        </li>
      ))}
    </ol>
  )
}

export default async function Emplois({ params }) {
  const { locale } = await params
  const t = getT(jobsNs, locale)
  const ta = getT(jobsArticle, locale)
  const tp = getT(pages, locale)
  const [{ total, items }, pl] = await Promise.all([getLatestJobs(6), getPlans(locale)])
  const faq = t("faq")

  // No live counts or figures on this page (user, 2026-12-19: "they will be poor" while
  // the service is young) — the trades and the offers themselves, nothing counted.
  // The recruiting limits of each plan on sale, from billing (absent from an older API).
  const plans = (pl?.plans || []).filter((p) => p.limits && "jobPostsPerMonth" in p.limits)

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: t("metaTitle"),
            description: t("metaDesc"),
            url: abs(localePath(locale, "/emplois")),
            inLanguage: locale,
            isPartOf: { "@id": abs("/#website") },
            about: { "@type": "Service", name: "Rezervy Jobs", url: SITE.jobsUrl, provider: { "@id": abs("/#organization") }, areaServed: "TN" },
          },
          breadcrumbLd([{ name: tp("home"), url: "/" }, { name: t("crumb"), url: "/emplois" }], locale),
          faqLd(faq, locale),
        ]}
      />

      {/* HERO */}
      <section className="jobs-hero">
        <div className="wrap jobs-hero-grid" style={{ padding: "64px 24px 70px" }}>
          <div>
            <nav aria-label={tp("home")} style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginBottom: 18 }}>
              <Link href="/" style={{ color: "rgba(255,255,255,0.85)", fontWeight: 700 }}>{tp("home")}</Link>
              <span aria-hidden="true" style={{ margin: "0 7px" }}>/</span>
              <span aria-current="page">{t("crumb")}</span>
            </nav>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.22)", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 800, letterSpacing: "0.04em" }}>
              <Svg d={TRADE_ICON.gerance} size={14} />
              {t("heroBadge")}
            </div>
            <h1 className="serif" style={{ fontSize: 46, lineHeight: 1.1, fontWeight: 400, margin: "16px 0 0", maxWidth: 560 }}>{t("heroTitle")}</h1>
            <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,255,255,0.85)", margin: "16px 0 0", maxWidth: 540 }}>{t("heroText")}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
              <a href={jobsUrl(locale, "/")} style={btn("white")} data-cta="offers">{t("heroCta")} <span className="flip-rtl" aria-hidden="true">→</span></a>
              <a href="#salons" style={btn("ghost-white")} data-cta="hiring">{t("heroCta2")}</a>
            </div>
            <a href={jobsUrl(locale, "/a-propos")} style={{ display: "inline-block", marginTop: 16, fontSize: 13.5, fontWeight: 700, color: "rgba(255,255,255,0.85)", textDecoration: "underline", textUnderlineOffset: 3 }} data-about-link>{t("aboutLink")}</a>
          </div>
          <HeroMock t={t} />
        </div>
      </section>

      {/* LATEST OFFERS */}
      <section className="wrap" style={{ padding: "56px 24px 10px" }} data-latest data-total={total}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <H2>{t("latestTitle")}</H2>
          {total > 0 && <a href={jobsUrl(locale, "/")} className="link-soft" style={{ color: "var(--gold-dark)", fontWeight: 800, fontSize: 14 }}>{t("latestAll")} <span className="flip-rtl">→</span></a>}
        </div>
        {items.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
            {items.map((o) => <JobOfferCard key={o.id} o={o} locale={locale} />)}
          </div>
        ) : (
          <div className="partner-card" style={{ color: "var(--muted-2)", fontSize: 14, lineHeight: 1.6 }} data-latest-empty>
            {t("latestEmpty")}
            <div style={{ marginTop: 14 }}>
              <a href={jobsUrl(locale, "/inscription")} style={btn("primary")}>{t("candCta2")}</a>
            </div>
          </div>
        )}
      </section>

      {/* TRADES */}
      <section className="wrap" style={{ padding: "60px 24px 10px" }} aria-labelledby="jobs-trades-title">
        <H2 id="jobs-trades-title" sub={t("tradesSub")}>{t("tradesTitle")}</H2>
        <div className="jobs-trades" style={{ marginTop: 24 }} data-trades>
          {Object.keys(TRADES).map((key) => (
            <a key={key} href={jobsUrl(locale, `/?trade=${key}`)} className="jobs-trade" data-trade={key}>
              <span className="partner-ico" style={{ color: "var(--ink)" }}><Svg d={TRADE_ICON[key]} /></span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 800, fontSize: 14 }}>{jobLabel(TRADES, key, locale)}</span>
                <span style={{ display: "block", fontSize: 12, color: "var(--muted)", fontWeight: 700, marginTop: 2 }}>{t("heroCta")} <span className="flip-rtl" aria-hidden="true">→</span></span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* FOR CANDIDATES */}
      <section id="candidats" className="wrap" style={{ padding: "64px 24px 20px", scrollMarginTop: 80 }} data-for="candidates">
        <div className="jobs-split">
          <div>
            <span className="jobs-kicker">{t("candKicker")}</span>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: "8px 0 0", lineHeight: 1.15 }}>{t("candTitle")}</h2>
            <p style={{ fontSize: 15, color: "var(--muted-2)", lineHeight: 1.7, margin: "12px 0 0" }}>{t("candIntro")}</p>
            <Steps items={t("candSteps")} />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
              <a href={jobsUrl(locale, "/inscription")} style={btn("primary")} data-cta="signup">{t("candCta2")}</a>
              <a href={jobsUrl(locale, "/")} style={btn("outline")}>{t("candCta")}</a>
            </div>
          </div>
          <div className="jobs-split-visual"><ProfileMock t={t} /></div>
        </div>
      </section>

      {/* FOR SALONS */}
      <section id="salons" className="jobs-inverse" style={{ background: "var(--inverse-bg)", color: "#ffffff", marginTop: 54, scrollMarginTop: 64 }} data-for="salons">
        <div className="wrap jobs-split" style={{ padding: "64px 24px" }}>
          <div className="jobs-split-visual"><InboxMock t={t} /></div>
          <div>
            <span className="jobs-kicker">{t("salonKicker")}</span>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: "8px 0 0", lineHeight: 1.15 }}>{t("salonTitle")}</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.8)", lineHeight: 1.7, margin: "12px 0 0" }}>{t("salonIntro")}</p>
            <Steps items={t("salonSteps")} inverse />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
              <a href={`${SITE.proUrl}/recrutement`} style={btn("white")} data-cta="post">{t("salonCta")}</a>
              <Link href="/devenir-partenaire" style={btn("ghost-white")}>{t("salonCta2")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* RECRUITING IN EACH PLAN (from billing) */}
      {plans.length > 0 && (
        <section className="wrap" style={{ padding: "60px 24px 10px" }} data-plans>
          <H2 center sub={t("plansSub")}>{t("plansTitle")}</H2>
          <div className="jobs-grid3" style={{ marginTop: 26 }}>
            {plans.map((p) => (
              <div key={p.tier} className="partner-card" data-plan={p.tier} style={p.featured ? { borderColor: "var(--ink)" } : undefined}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>{p.name}</span>
                  <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{priceLabel(p, locale)}</span>
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: "14px 0 0", display: "grid", gap: 10 }}>
                  {[
                    p.limits.jobPostsPerMonth == null ? t("planOffersAny") : t("planOffers", { n: p.limits.jobPostsPerMonth }),
                    p.limits.applicationsPerJob == null ? t("planAppsAny") : t("planApps", { n: p.limits.applicationsPerJob }),
                  ].map((line) => (
                    <li key={line} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, fontWeight: 700 }}>
                      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--green-soft)", color: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Svg d={CHECK} size={13} sw={2.8} /></span>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, textAlign: "center", maxWidth: 640, margin: "18px auto 0" }}>{t("plansNote")}</p>
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <Link href="/devenir-partenaire" className="link-soft" style={{ fontSize: 13.5, fontWeight: 800, color: "var(--gold-dark)" }}>{t("plansCta")} <span className="flip-rtl">→</span></Link>
          </div>
        </section>
      )}

      {/* ABOUT — the long text lives on its own page (user, 2026-12-19) */}
      <section className="wrap" style={{ padding: "60px 24px 0" }} aria-labelledby="jobs-about-title" data-about>
        <div className="jobs-about">
          <div style={{ minWidth: 0 }}>
            <div className="jobs-kicker">{t("aboutKicker")}</div>
            <h2 id="jobs-about-title" className="serif" style={{ fontSize: 30, fontWeight: 400, margin: "8px 0 0", lineHeight: 1.2 }}>{t("aboutTitle")}</h2>
            <p style={{ fontSize: 14.5, color: "var(--muted)", lineHeight: 1.7, margin: "10px 0 0" }}>{t("aboutText")}</p>
            <a href={jobsUrl(locale, "/a-propos")} style={{ ...btn("primary"), marginTop: 20 }} data-cta="about">{t("aboutCta")} <span className="flip-rtl" aria-hidden="true">→</span></a>
          </div>
          <ol className="jobs-about-list">
            {ta("sections").map((sec) => <li key={sec.id}><a href={jobsUrl(locale, `/a-propos#${sec.id}`)}>{sec.title}</a></li>)}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap" style={{ padding: "60px 24px 10px" }}>
        <H2 center>{t("faqTitle")}</H2>
        <div style={{ maxWidth: 800, marginInline: "auto", marginTop: 22 }}>
          <FaqAccordion faqs={faq} />
        </div>
      </section>

      {/* CLOSING */}
      <section className="wrap" style={{ padding: "50px 24px 64px" }}>
        <div className="jobs-hero" style={{ borderRadius: 24, padding: "44px 34px", textAlign: "center" }}>
          <h2 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: "0 auto", maxWidth: 620, lineHeight: 1.25 }}>{t("finalTitle")}</h2>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 24 }}>
            <a href={jobsUrl(locale, "/inscription")} style={btn("white")}>{t("finalCand")}</a>
            <a href={`${SITE.proUrl}/recrutement`} style={btn("ghost-white")}>{t("finalSalon")}</a>
          </div>
        </div>
      </section>
    </>
  )
}
