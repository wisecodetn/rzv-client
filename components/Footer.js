import Link from "@/components/Link"
import { SITE, OPERATOR } from "@/lib/site"
import { getSiteContent } from "@/lib/site-content"
import { getCategories, getCities, getCoverage } from "@/lib/data"
import Logo from "./brand/Logo"
import NewsletterForm from "./newsletter/NewsletterForm"
import LanguageSwitcher from "./LanguageSwitcher"
import { serverT, getLocale } from "@/lib/i18n-server"
import { jobsUrl } from "@/lib/jobs"
import common from "@/messages/common"

const Social = ({ href, d, label, t }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t("socialNewTab", { label })} title={t("socialOn", { label })} className="pill" style={{ width: 34, height: 34, borderRadius: "50%", border: "1px solid var(--line-2)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--muted-2)" }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
  </a>
)

const Col = ({ title, children }) => (
  <div>
    <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--muted-2)", marginBottom: 14 }}>{title}</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{children}</div>
  </div>
)
const textOf = (ch) => (Array.isArray(ch) ? ch.map(textOf).join("") : typeof ch === "string" || typeof ch === "number" ? String(ch) : "")
/* prefetch={false}: the footer sits on every page and its ~25 links would each
   be fully prefetched on scroll — ~100 RSC requests per page load for pages
   visitors rarely open. Navigation still works, it just fetches on click. */
const F = ({ href, children }) => (
  <Link href={href} prefetch={false} title={textOf(children).trim() || "Rezervy"} className="link-soft" style={{ fontSize: 13, color: "var(--muted)" }}>{children}</Link>
)

export default async function Footer() {
  const [categories, cities, { social }, coverage, t] = await Promise.all([getCategories(), getCities(), getSiteContent(), getCoverage(), serverT(common)])
  const locale = await getLocale()
  // Cities that have salons, busiest first — the first six of the catalogue
  // linked to empty pages.
  const footCities = cities
    .filter((c) => coverage.cities[c.slug] > 0)
    .sort((a, b) => coverage.cities[b.slug] - coverage.cities[a.slug])
    .slice(0, 6)
  return (
    <footer style={{ borderTop: "1px solid var(--line)", background: "var(--footer-bg)", marginTop: 8 }}>
      <div className="wrap" style={{ padding: "40px 24px 20px" }}>
        {/* Newsletter */}
        <section className="nl-band" aria-labelledby="nl-band-title">
          <div className="nl-band-text">
            <h2 id="nl-band-title" className="nl-band-title">{t("nlTitle")}</h2>
            <p className="nl-band-sub">{t("nlSub")}</p>
          </div>
          <div className="nl-band-form">
            <NewsletterForm source="footer" />
            <p className="nl-fine">
              {t("nlFine")} <Link href="/confidentialite" prefetch={false}>{t("lPrivacy")}</Link>
            </p>
          </div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "30px 24px" }} className="footer-grid">
          {/* Brand */}
          <div>
            <Logo size={28} wordSize={24} />
            <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: 10, maxWidth: 260 }}>
              {t("footAbout")}
            </p>
            {/* Only the profiles an admin entered (Site client → Réseaux sociaux) — never a "#" link. */}
            {Object.values(social).some(Boolean) && (
              <div style={{ display: "flex", gap: 9, marginTop: 16 }}>
                {social.instagram && <Social t={t} href={social.instagram} label="Instagram" d={<><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></>} />}
                {social.facebook && <Social t={t} href={social.facebook} label="Facebook" d={<path d="M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />} />}
                {social.tiktok && <Social t={t} href={social.tiktok} label="TikTok" d={<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />} />}
                {social.x && <Social t={t} href={social.x} label="X" d={<path d="M4 4l16 16 M20 4L4 20" />} />}
              </div>
            )}
          </div>

          <Col title={t("colDiscover")}>
            {categories.map((c) => <F key={c.slug} href={`/${c.slug}`}>{c.name}</F>)}
          </Col>
          {footCities.length > 0 && (
            <Col title={t("colCities")}>
              {footCities.map((c) => <F key={c.slug} href={`/salons/${c.slug}`}>{t("salonsIn", { city: c.name })}</F>)}
            </Col>
          )}
          <Col title={t("colRezervy")}>
            <F href="/a-propos">{t("lAbout")}</F>
            <F href="/tarifs">{t("lPricing")}</F>
            <F href="/zones-activites">{t("lZones")}</F>
            <F href="/blog">{t("lBlog")}</F>
            <F href="/emplois">{t("lJobs")}</F>
            <F href="/liste-attente">{t("lWaitlist")}</F>
            <F href="/contact">{t("lContact")}</F>
          </Col>
          <Col title={t("colPartners")}>
            <F href="/devenir-partenaire">{t("lPartner")}</F>
            <F href="/referentiel-candidature">{t("lReferential")}</F>
            <F href="/solutions-entreprises">{t("lBusiness")}</F>
            <F href="/collaboration-marques">{t("lBrands")}</F>
          </Col>
          <Col title={t("colGifts")}>
            <F href="/carte-cadeau">{t("lGiftCard")}</F>
            <F href="/cagnotte">{t("lPot")}</F>
            <F href="/fidelite">{t("lLoyalty")}</F>
            <F href="/parrainage">{t("lReferral")}</F>
          </Col>
          <Col title={t("colHelp")}>
            <F href="/faqs">{t("lFaq")}</F>
            <F href="/glossaire">{t("lGlossary")}</F>
            <F href="/assistant">{t("lAssistant")}</F>
            <F href="/application">{t("lApp")}</F>
            <F href={jobsUrl(locale, "/a-propos")}>{t("lJobsAbout")}</F>
            <F href="/cgv">{t("lTerms")}</F>
            <F href="/confidentialite">{t("lPrivacy")}</F>
            <F href="/mentions-legales">{t("lLegal")}</F>
          </Col>
        </div>

        {/* Bottom bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 36, paddingTop: 18, borderTop: "1px solid var(--line)", fontSize: 12, color: "var(--muted)" }}>
          <span>{t("copyright")}</span>
          <div style={{ flex: 1 }} />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>{t("countryLang")} <LanguageSwitcher compact up /></span>
          <a href={SITE.proUrl} title={t("proSpaceTitle")} target="_blank" rel="noopener noreferrer" className="link-soft" style={{ color: "var(--muted)" }}>{t("proSpace")}</a>
          <span>
            {t("publishedBy")}{" "}
            <a href="https://wisecode.tn" title={t("publisherTitle")} target="_blank" rel="noopener" className="link-soft" style={{ color: "var(--ink)", fontWeight: 700 }}>{OPERATOR.name}</a>
            {/* The publisher's city in the page's language (the catalogue's name for it), not the Latin "Sousse" on /ar. */}
            {" "}· {cities.find((c) => c.slug === OPERATOR.city.toLowerCase())?.name || OPERATOR.city}
          </span>
        </div>
      </div>
    </footer>
  )
}
