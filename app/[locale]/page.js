import Link from "@/components/Link"
import Photo from "@/components/Photo"
import SearchBar from "@/components/SearchBar"
import SalonCard from "@/components/SalonCard"
import PartnersCarousel from "@/components/PartnersCarousel"
import FaqAccordion from "@/components/FaqAccordion"
import ContactCard from "@/components/ContactCard"
import JsonLd from "@/components/JsonLd"
import { faqLd } from "@/lib/jsonld"
import { getFeaturedSalons, getPartnerSalons, getCategories, getCatalog, categoryCities, getPlatformReviews, getCoverage } from "@/lib/data"
import { getSiteContent } from "@/lib/site-content"
import { getPlans, fromLabel } from "@/lib/plans"
import { getPosts, catLabel, formatDate } from "@/lib/blog"
import PostCover from "@/components/blog/PostCover"
import Image from "@/components/Image"
import NewsletterModal from "@/components/newsletter/NewsletterModal"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { serverT, getLocale } from "@/lib/i18n-server"
import home from "@/messages/home"
import appPage from "@/messages/appPage"
import AppDownloadCard from "@/components/AppDownloadCard"
import { getClientApp } from "@/lib/app-download"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(home, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDescription"),
    path: "/",
    keywords: t("metaKeywords"),
    locale,
  })
}

/** The three how-it-works steps (pictures /main/how-1…3.webp). */
const HOW_STEPS = [
  { i: 1, t: "how1T", d: "how1D" },
  { i: 2, t: "how2T", d: "how2D" },
  { i: 3, t: "how3T", d: "how3D" },
]

const H2 = ({ children, sub }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
    <h2 className="serif" style={{ fontSize: 22 }}>{children}</h2>
    {sub && <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{sub}</div>}
  </div>
)

export default async function Home() {
  // Everything independent is fetched at once — these used to be awaited one
  // after another, each round-trip adding to every regeneration.
  // Platform reviews = salons' testimonials about Rezervy, published by our
  // team; the section disappears when there are none.
  const [partners, nearby, categories, catalog, posts, content, reviews, plans, coverage, t, locale, app, ta] = await Promise.all([
    getPartnerSalons(),
    getFeaturedSalons(4),
    getCategories(),
    getCatalog(),
    getPosts(),
    getSiteContent(),
    getPlatformReviews(3),
    getPlans(),
    getCoverage(),
    serverT(home),
    getLocale(),
    getClientApp(),
    serverT(appPage),
  ])
  const rtl = locale === "ar"
  const topCats = categories.slice(0, 4)
  // Cities that actually have a salon offering each category (max 10 each).
  const catCities = await Promise.all(topCats.map((c) => categoryCities(c.slug)))
  const latestPosts = posts.slice(0, 3)
  const { hero, stats: STATS, faqs: ALL_FAQS, homeFaqs: FAQS } = content
  // Popular prestations: real sub-categories (2 per top category) that some
  // salon actually offers — never a link to an empty page.
  const offered = new Set(coverage.pairs.map((p) => p.category))
  const popular = categories
    .flatMap((c) => (catalog.nodeBySlug[c.slug]?.childrenSlugs || []).filter((s) => offered.has(s)).slice(0, 2).map((s) => catalog.nodeBySlug[s]))
    .filter(Boolean)
    .slice(0, 8)
  return (
    <>
      {FAQS.length > 0 && <JsonLd data={faqLd(FAQS)} />}

      {/* HERO */}
      <section style={{ position: "relative", borderBottom: "1px solid var(--line-soft)" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,#1a1a1a 100%,#000000)" }}>
          <Photo label={t("heroAlt")} >
            <Image src="/main/hero.webp" alt={t("heroAlt")} fill sizes="100vw" loading="eager" fetchPriority="high" className="hero-img" style={{ objectFit: "cover" }} />
          </Photo>
        </div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${rtl ? 260 : 100}deg,rgba(0,0,0,0.92) 0%,rgba(0,0,0,0.72) 46%,rgba(0,0,0,0.28) 78%,rgba(0,0,0,0.08) 100%)`, pointerEvents: "none" }} />
        <div className="wrap" style={{ position: "relative", padding: "76px 24px 64px", pointerEvents: "none" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.14)", backdropFilter: "blur(6px)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.04em" }}>
            {hero.badge}
          </div>
          <h1 className="serif" style={{ fontSize: 46, lineHeight: 1.12, maxWidth: 580, color: "#FFFFFF", marginTop: 16, marginBottom: 0, textShadow: "0 2px 24px rgba(0,0,0,0.4)" }}>
            {hero.title}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 15, marginTop: 12, maxWidth: 460, lineHeight: 1.6, textShadow: "0 1px 12px rgba(0,0,0,0.55)" }}>
            {hero.subtitle}
          </p>
          <SearchBar />
          <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap", pointerEvents: "auto" }}>
            {categories.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="hero-pill" style={{ fontSize: 12.5, fontWeight: 700, borderRadius: 999, padding: "7px 15px", whiteSpace: "nowrap" }}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NOS PARTENAIRES — salons our team put forward (admin "Mettre en avant").
          Until there are any, the latest salons on Rezervy hold the spot. */}
      <section className="wrap" style={{ padding: "34px 24px 60px" }}>
        {partners.length > 0 ? (
          <>
            <H2 sub={t("partnersSub")}>{t("partnersTitle")}</H2>
            <PartnersCarousel salons={partners} />
          </>
        ) : (
          <>
            <H2 sub={t("latestSub")}>{t("latestTitle")}</H2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 18, marginTop: 18 }}>
              {nearby.map((s) => <SalonCard key={s.slug} salon={s} />)}
            </div>
          </>
        )}
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section style={{ background: "var(--card)", borderTop: "1px solid var(--line-soft)", borderBottom: "1px solid var(--line-soft)" }}>
        <div className="wrap" style={{ padding: "48px 24px" }}>
          <H2 className="serif">{t("howTitle")}</H2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18, marginTop: 24 }}>
            {HOW_STEPS.map((s, i) => (
              <div key={s.i} style={{ textAlign: "center", padding: "0 12px" }}>
                <div style={{ height: 170, borderRadius: 16, overflow: "hidden", marginBottom: 12 }}>
                  <Photo label={t(s.t)}>
                    <Image src={`/main/how-${i + 1}.webp`} alt={t(s.t)} title={t(s.t)} fill sizes="(max-width: 780px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                  </Photo>
                </div>
                <div style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--accent-soft)", color: "var(--gold-dark)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, margin: "0 auto" }}>{s.i}</div>
                <div style={{ fontWeight: 800, fontSize: 14.5, marginTop: 12 }}>{t(s.t)}</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.65, marginTop: 6 }}>{t(s.d)}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 36, justifyContent: "center", marginTop: 38, flexWrap: "wrap", borderTop: "1px solid var(--line-soft)", paddingTop: 28 }}>
            {STATS.map((s) => (
              <div key={s.l} style={{ textAlign: "center" }}>
                <div className="serif" style={{ fontSize: 28, color: "var(--gold-dark)" }}>{s.v}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* L'APPLICATION — the customer app (Android), its page is /application */}
      <section className="wrap" style={{ padding: "44px 24px 0" }}>
        <div className="app-promo" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 20, padding: "26px 28px", display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto", gap: 24, alignItems: "center" }}>
          <Image src="/app/rezervy-app-icon.png" alt={ta("iconAlt")} title={ta("homeTitle")} width={84} height={84} style={{ borderRadius: 20 }} />
          <div style={{ minWidth: 0 }}>
            <H2 sub={ta("homeSub")}>{ta("homeTitle")}</H2>
            <p style={{ fontSize: 13.5, color: "var(--muted-2)", lineHeight: 1.7, margin: "8px 0 0", maxWidth: 560 }}>{ta("homeText")}</p>
            <ul style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", listStyle: "none", padding: 0, margin: "12px 0 0", fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>
              {ta("homePoints").map((x) => (
                <li key={x} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  <span aria-hidden="true" style={{ color: "var(--gold)" }}>✓</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
            <AppDownloadCard app={app} t={ta} locale={locale} compact />
            <Link href="/application" className="link-soft" style={{ fontSize: 13, fontWeight: 700, color: "var(--gold-dark)" }}>
              {ta("homeMore")} <span className="flip-rtl">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* PRESTATIONS POPULAIRES */}
      <section className="wrap" style={{ padding: "44px 24px 8px" }}>
        <H2 sub={t("popularSub")}>{t("popularTitle")}</H2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 12, marginTop: 16 }}>
          {popular.map((s) => (
            <Link key={s.slug} href={`/${s.slug}`} prefetch={false} className="lift" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: "15px 17px", display: "flex", alignItems: "center", gap: 12, color: "var(--ink)" }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5 }}>{s.name}</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{catalog.nodeBySlug[s.top]?.name}</div>
              </div>
              <div className="flip-rtl" style={{ color: "var(--gold)", fontWeight: 800 }}>→</div>
            </Link>
          ))}
        </div>
      </section>

      {/* REZERVY DANS VOTRE VILLE */}
      <section className="wrap" style={{ padding: "40px 24px 8px" }}>
        <H2 sub={t("citySub")}>{t("cityTitle")}</H2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: "24px 20px", marginTop: 18 }}>
          {topCats.map((cat, i) => {
            const cityList = catCities[i].slice(0, 10)
            if (!cityList.length) return null
            return (
              <div key={cat.slug}>
                <Link href={`/${cat.slug}`} prefetch={false} style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 800, fontSize: 14, color: "var(--ink)" }}>
                  <span style={{ width: 26, height: 26, borderRadius: 8, background: "var(--accent-soft)", color: "var(--gold-dark)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flex: "none" }}>{cat.name[0]}</span>
                  {cat.name}
                </Link>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 11 }}>
                  {cityList.map((c) => (
                    <Link key={c.slug} href={`/${cat.slug}/${c.slug}`} prefetch={false} className="link-soft" style={{ fontSize: 12.5, color: "var(--muted)", padding: "3px 0" }}>
                      {t("catInCity", { cat: cat.name, city: c.name })}
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* TESTIMONIALS — salon owners on Rezervy, reviewed before publication (never invented) */}
      {reviews.length > 0 && (
        <section className="wrap" style={{ padding: "40px 24px 8px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <H2 className="serif" sub={t("reviewsSub")} style={{ fontSize: 22 }}>{t("reviewsTitle")}</H2>
            <div style={{ flex: 1 }} />
            <Link href="/devenir-partenaire" className="link-soft" style={{ fontSize: 13, fontWeight: 700, color: "var(--gold-dark)" }}>{t("joinPro")} <span className="flip-rtl">→</span></Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14, marginTop: 16 }}>
            {reviews.map((r) => (
              <figure key={r.id} style={{ margin: 0, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 20, display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 13, color: "var(--ink)", letterSpacing: 2 }} role="img" aria-label={t("starsOf", { n: r.stars })}>
                  {"★".repeat(r.stars)}<span style={{ color: "var(--faint)" }}>{"★".repeat(5 - r.stars)}</span>
                </div>
                <blockquote style={{ margin: "10px 0 0", fontSize: 13, color: "var(--muted-2)", lineHeight: 1.7, flex: 1 }}>{t("quote", { text: r.text })}</blockquote>
                <figcaption style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14 }}>
                  <div aria-hidden="true" style={{ width: 32, height: 32, flex: "none", borderRadius: "50%", background: "var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 11, color: "var(--ink)" }}>
                    {String(r.author || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 12.5 }}>{r.author}{r.role ? <span style={{ fontWeight: 600, color: "var(--muted)" }}> · {r.role}</span> : null}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>
                      {r.slug ? <Link href={`/salon/${r.slug}`} prefetch={false} style={{ color: "var(--muted-2)", fontWeight: 700 }}>{r.salon}</Link> : <span style={{ color: "var(--muted-2)", fontWeight: 700 }}>{r.salon}</span>}
                      {r.city ? `${rtl ? "،" : ","} ${r.city}` : ""}
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* DERNIERS ARTICLES */}
      <section className="wrap" style={{ padding: "40px 24px 8px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <H2 className="serif" sub={t("blogSub")} style={{ fontSize: 22 }}>{t("blogTitle")}</H2>
          <div style={{ flex: 1 }} />
          <Link href="/blog" className="link-soft" style={{ fontSize: 13, fontWeight: 700, color: "var(--gold-dark)" }}>{t("allBlog")} <span className="flip-rtl">→</span></Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 18, marginTop: 16 }}>
          {latestPosts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} prefetch={false} className="card-hover" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, overflow: "hidden", display: "block", color: "var(--ink)" }}>
              <div style={{ height: 150, position: "relative" }}><PostCover post={p} locale={locale} sizes="(max-width: 780px) 100vw, 300px" /></div>
              <div style={{ padding: "14px 16px" }}>
                <span style={{ fontSize: 10.5, fontWeight: 800, color: "var(--gold-dark)", textTransform: "uppercase", letterSpacing: "0.03em" }}>{catLabel(p, locale)}</span>
                {/* An article not yet translated is shown in French — and says so to screen readers. */}
                <div className="serif" lang={p.translated === false ? "fr" : undefined} style={{ fontSize: 16.5, marginTop: 7, lineHeight: 1.3 }}>{p.title}</div>
                <p lang={p.translated === false ? "fr" : undefined} style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6, marginTop: 7 }}>{p.excerpt}</p>
                <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 10 }}>{formatDate(p.date, locale)} · {t("readMins", { n: p.readMins })}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ + CONTACT */}
      <section className="wrap" style={{ padding: "40px 24px" }}>
        <H2 className="serif" style={{ fontSize: 22 }}>{t("faqTitle")}</H2>
        <div className="faq-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.55fr) minmax(0,1fr)", gap: 28, marginTop: 16, alignItems: "start" }}>
          <div>
            <FaqAccordion faqs={FAQS} />
            {ALL_FAQS.length > FAQS.length && (
              <Link href="/faqs" style={{ display: "inline-block", marginTop: 14, fontSize: 13.5, fontWeight: 800, color: "var(--gold-dark)" }}>
                {t("allQuestions")} <span className="flip-rtl">→</span>
              </Link>
            )}
          </div>
          <ContactCard />
        </div>
      </section>

      {/* PRO CTA */}
      <section className="wrap" style={{ padding: "0 24px 56px" }}>
        <div style={{ background: "linear-gradient(140deg,#1a1a1a,#000000)", borderRadius: 22, padding: "36px 32px", display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ width: 220, height: 150, flex: "none", borderRadius: 16, overflow: "hidden" }}><Photo label={t("proAlt")} ><Image src="/main/pro-manage.webp" alt={t("proAlt")} width={220} height={150} /></Photo></div>
          <div style={{ minWidth: 260, flex: 1 }}>
            <h2 className="serif" style={{ fontSize: 24, color: "#FFFFFF" }}>{t("proTitle")}</h2>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.9)", lineHeight: 1.7, marginTop: 8, maxWidth: 520 }}>
              {t("proText", { offers: plans ? t("proOffers", { from: fromLabel(plans, locale) }) : "" })}
            </div>
          </div>
          <Link href="/devenir-partenaire" style={{ background: "#FFFFFF", color: "#111111", border: "none", borderRadius: 12, padding: "14px 26px", fontWeight: 800, fontSize: 13.5, whiteSpace: "nowrap", flex: "none" }}>
            {t("proCta")}
          </Link>
        </div>
      </section>
      {/* Browser-only invitation, shown after engagement: never in the server HTML. */}
      <NewsletterModal />
    </>
  )
}
