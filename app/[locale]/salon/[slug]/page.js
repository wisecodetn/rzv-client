import Link from "@/components/Link"
import Image from "@/components/Image"
import { notFound, permanentRedirect } from "next/navigation"
import FavButton from "@/components/FavButton"
import JsonLd from "@/components/JsonLd"
import SalonMedia from "@/components/salon/SalonMedia"
import ServiceGroups from "@/components/salon/ServiceGroups"
import SalonMap from "@/components/salon/SalonMap"
import { socialLinks, socialHandle } from "@/lib/social"
import SalonContent from "@/components/salon/SalonContent"
import SalonReviews from "@/components/salon/SalonReviews"
import { salonPageLd } from "@/lib/jsonld"
import FaqAccordion from "@/components/FaqAccordion"
import { salonSlugs, getSalon, getCategory, getCatalog, pairOf, getSalonRedirect } from "@/lib/data"
import { pageMeta } from "@/lib/meta"
import { DEFAULT_LOCALE, getT, localePath } from "@/lib/i18n"
import { duration, hoursRow, reviewsLabel } from "@/lib/salon-i18n"
import { localizeGroups } from "@/lib/salon-utils"
import common from "@/messages/common"
import salonMsgs from "@/messages/salon"
import { VerifiedMark, VerifiedPill } from "@/components/VerifiedBadge"
import PreviewNotice from "@/components/salon/PreviewNotice"
import Phone from "@/components/Phone"
import { jobsUrl, salonOpenJobs } from "@/lib/jobs"
import jobsMsgs from "@/messages/jobs"

export async function generateStaticParams() {
  return (await salonSlugs()).map((slug) => ({ slug }))
}

/** The salon's city in the page's language (the catalogue's name), else as the API wrote it. */
const cityName = (s, catalog) => (s.citySlug && catalog?.cities?.find((c) => c.slug === s.citySlug)?.name) || s.city

export async function generateMetadata({ params }) {
  const { slug, locale } = await params
  const s = await getSalon(slug)
  if (!s) return {}
  const t = getT(salonMsgs, locale)
  const city = cityName(s, await getCatalog())
  const title = city ? t("metaTitleCity", { name: s.name, city }) : t("metaTitle", { name: s.name })
  // Each part only when the salon has it: a new salon used to read
  // "★ null (0 avis)… dès null TND" in search results.
  const count = s.ratings?.count ?? s.rev ?? 0
  const rating = s.ratings?.overall ?? s.rateNum
  const ratingText = rating ? (locale === DEFAULT_LOCALE ? rating.toFixed(1).replace(".", ",") : rating.toFixed(1)) : ""
  const description = [
    count > 0 && rating ? t("metaRated", { name: s.name, rating: ratingText, reviews: reviewsLabel(locale, count) }) : t("metaName", { name: s.name }),
    // The salon's own "kind" line is French salon copy: only the French page uses it.
    t("metaBook", { kind: s.kind ? s.kind.toLowerCase() : "", from: s.from != null ? t("metaFrom", { price: s.from }) : "" }),
    city ? `${city}.` : "",
  ].filter(Boolean).join(" ")
  return pageMeta({ title, description, path: `/salon/${s.slug}`, ownImage: true, locale })
}

const SideCard = ({ children }) => (
  <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 18 }}>{children}</div>
)

/** Three glyphs, inline — a brand icon pack for this is not worth a dependency. */
function SocialIcon({ name }) {
  const svg = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", style: { flex: "none", color: "var(--gold-dark)" } }
  if (name === "instagram") {
    return (
      <svg {...svg} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </svg>
    )
  }
  if (name === "facebook") {
    return (
      <svg {...svg} aria-hidden="true">
        <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v4H8v7h4v-7h3l.5-4H12V7.5A.5.5 0 0 1 12.5 7H15z" />
      </svg>
    )
  }
  return (
    <svg {...svg} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.8 9h18.4 M2.8 15h18.4 M12 2.6c2.4 2.6 3.6 5.8 3.6 9.4S14.4 18.8 12 21.4c-2.4-2.6-3.6-5.8-3.6-9.4S9.6 5.2 12 2.6z" />
    </svg>
  )
}

export default async function SalonPage({ params }) {
  const { slug, locale } = await params
  const raw = await getSalon(slug)
  if (!raw) {
    // A former address (the salon was renamed or moved to name-city): 308 to
    // the current one, so old links and search results carry over.
    const to = await getSalonRedirect(slug)
    if (to) permanentRedirect(localePath(locale, `/salon/${to}`))
    notFound()
  }
  const t = getT(salonMsgs, locale)
  const tc = getT(common, locale)
  const catalog = await getCatalog()
  // The API's group headings and city are French catalogue names: re-said in
  // the page's language (salon-written content is left as written).
  const s =
    locale === DEFAULT_LOCALE
      ? raw
      : {
          ...raw,
          city: cityName(raw, catalog),
          serviceGroups: localizeGroups(raw.serviceGroups, (await getCatalog(DEFAULT_LOCALE)).nodeBySlug, catalog.nodeBySlug),
        }
  const [cat, openJobs] = await Promise.all([getCategory(s.primary), salonOpenJobs(s.slug)])
  const tj = getT(jobsMsgs, locale)
  // The city crumb leads to a listing that really shows salons: the salon's
  // filed category in its city when that pair has salons, else the city page.
  const pair = cat && s.citySlug ? await pairOf(cat.slug, s.citySlug) : null
  const packages = s.packages ?? []
  const reviews = s.reviews ?? []
  const gallery = s.gallery ?? []
  /** "Sousse Jaouhara, Sousse" — omitting whichever part the salon left blank. */
  const where = [s.address, s.city].filter(Boolean).join(", ")
  const social = socialLinks(s)
  // One trail for the visible breadcrumb and the JSON-LD — they can't disagree.
  // A salon can be published before it is filed under a category: the trail
  // just skips those crumbs rather than breaking the page.
  const crumbs = [
    { name: t("crumbHome"), url: "/" },
    ...(cat ? [{ name: cat.name, url: `/${cat.slug}` }] : []),
    ...(s.citySlug ? [{ name: s.city, url: pair ? `/${cat.slug}/${s.citySlug}` : `/salons/${s.citySlug}` }] : []),
    { name: s.name, url: `/salon/${s.slug}` },
  ]

  // Questions fréquentes the salon wrote in Rezervy Pro (plain text).
  const faqs = (s.faq ?? []).map((f) => [f.q, f.a])

  return (
    <>
      {/* One document: the salon, its FAQ (linked to it) and the breadcrumb. */}
      <JsonLd data={salonPageLd(s, cat, crumbs, locale)} />

      <div className="wrap" style={{ margin: "0 auto", padding: "22px 24px 60px" }}>
        {/* Visible trail back to the category and city listings — real links
            for visitors and crawlers, not only JSON-LD. */}
        <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
          {crumbs.map((c, i) =>
            i < crumbs.length - 1 ? (
              <span key={c.url} style={{ display: "inline-flex", gap: 6 }}>
                <Link href={c.url} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{c.name}</Link>
                <span aria-hidden="true">/</span>
              </span>
            ) : (
              <span key={c.url} aria-current="page" style={{ fontWeight: 700, color: "var(--ink)" }}>{c.name}</span>
            ),
          )}
        </nav>
        {/* Photos, full width. No cover? the gallery carries the block alone. */}
        <SalonMedia name={s.name} cover={s.cover} gallery={gallery} />

        {/* Header */}
        <div
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: 20,
            padding: "22px 24px",
            display: "flex",
            gap: 18,
            alignItems: "center",
            flexWrap: "wrap",
            boxShadow: "0 18px 44px var(--line-2)",
            marginTop: 18,
          }}
          className="salon-head"
        >
          {/* Only a real logo earns a place; an initials tile fills the gap
              without telling the visitor anything. */}
          {s.logo && (
            <div style={{ position: "relative", width: 72, height: 72, borderRadius: 20, overflow: "hidden", flex: "none", background: "var(--line-2)" }}>
              <Image src={s.logo} alt={t("logoAlt", { name: s.name })} fill sizes="72px" style={{ objectFit: "cover" }} />
            </div>
          )}

          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 className="serif" style={{ fontSize: 26, margin: 0, fontWeight: 400 }}>
              {s.name}
              {s.verified && <VerifiedMark size={20} style={{ marginInlineStart: 8, verticalAlign: "-0.12em" }} />}
            </h1>
            {s.verified && <VerifiedPill style={{ marginTop: 8 }} />}
            {/* Address and phone, each only when the salon has given it — a
                slogan here told the visitor nothing they could act on. */}
            {(where || s.phone) && (
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12.5, color: "var(--muted)", marginTop: 5 }}>
                {/* dir="auto": a French address ("8, rue …") keeps its order on /ar. */}
                {where && <bdi dir="auto">{where}</bdi>}
                {s.phone && (
                  <Phone value={s.phone} link title={t("callName", { name: s.name })} style={{ color: "var(--gold-dark)", fontWeight: 700 }} />
                )}
              </div>
            )}
            {/* Rezervy Jobs: the salon has an offer taking applications → its page on jobs.rezervy.io. */}
            {openJobs > 0 && (
              <a
                href={jobsUrl(locale, `/salons/${s.slug}`)}
                title={tj("hiringTitle", { name: s.name })}
                data-hiring={openJobs}
                style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 10, padding: "5px 11px 5px 9px", borderRadius: 999, background: "var(--green-soft)", border: "1px solid var(--green-line)", color: "var(--ink)", fontSize: 12.5, fontWeight: 700 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2 M3 13h18" /></svg>
                <span>{tj("hiring")}</span>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>· {tj("hiringCount", { n: openJobs })}</span>
              </a>
            )}
          </div>

          <div className="salon-head-actions" style={{ display: "flex", gap: 10, flex: "none", flexWrap: "wrap", alignItems: "center" }}>
            <FavButton slug={s.slug} variant="button" />
            {s.preview ? (
              <PreviewNotice name={s.name} compact />
            ) : (
              <Link
                href={`/salon/${s.slug}/reserver`}
                className="btn-gold"
                style={{ background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 12, padding: "13px 26px", fontWeight: 800, fontSize: 14, whiteSpace: "nowrap", flex: "none" }}
              >
                {t("book")}
              </Link>
            )}
          </div>
        </div>

        {/* How booking works here, before the "Réserver" click — or, for a vitrine
            salon, why there is no booking and how the salon gets its page. */}
        {s.preview ? (
          <PreviewNotice name={s.name} style={{ marginTop: 14 }} />
        ) : (
          <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "10px 4px 0", lineHeight: 1.6 }}>
            {tc("payRule")} {tc("cancelRule")}
          </p>
        )}

        {s.desc && (
          <div
            style={{
              marginTop: 18,
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: 16,
              padding: "20px 22px",
            }}
          >
            <h2 className="serif" style={{ fontSize: 18, margin: "0 0 10px", fontWeight: 400 }}>
              {t("about")}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {s.desc
                .split(/\n\s*\n/) // split on blank lines → paragraphs
                .map((p) => p.trim())
                .filter(Boolean)
                .map((para, i) => (
                  // The salon writes its description in its own language: its direction follows the text.
                  <p key={i} dir="auto" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "var(--muted-2)", textAlign: "start" }}>
                    {para.split("\n").map((line, j, arr) => (
                      <span key={j}>
                        {line}
                        {j < arr.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                ))}
            </div>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 22, marginTop: 22, alignItems: "start" }}>
          {/* Left */}
          <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 22 }}>
            <div>
              <h2 className="serif" style={{ fontSize: 20, margin: "0 0 12px", fontWeight: 400 }}>{t("services")}</h2>
              <ServiceGroups slug={s.slug} groups={s.serviceGroups} bookable={!s.preview} />
            </div>

            {/* The salon's packages, presented exactly like its services and
                straight after them — a package is just another prestation. */}
            {packages.length > 0 && (
              <div>
                <h2 className="serif" style={{ fontSize: 20, margin: "0 0 12px", fontWeight: 400 }}>{t("packages")}</h2>
                <ServiceGroups
                  slug={s.slug}
                  bookable={!s.preview}
                  groups={[
                    {
                      cat: null,
                      rows: packages.map((pk) => ({
                        id: pk.id,
                        n: pk.n,
                        // Same subline as a service — its duration — plus what it
                        // actually contains, which is the point of a forfait.
                        d: [duration(locale, pk.d), (pk.services ?? []).map((x) => x.n).join(" + ")].filter(Boolean).join(" · "),
                        desc: pk.desc,
                        p: pk.p,
                        was: pk.was,
                        featured: pk.featured,
                        img: pk.img,
                        href: `/salon/${s.slug}/reserver?pack=${encodeURIComponent(pk.id)}`,
                      })),
                    },
                  ]}
                />
              </div>
            )}

            {s.team?.length > 0 && (
              <div>
                <h2 className="serif" style={{ fontSize: 20, margin: "0 0 12px", fontWeight: 400 }}>{t("team")}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10 }}>
                  {s.team.map((tm) => (
                    <div key={tm.id} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: "12px 14px", display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
                      <div style={{ width: 38, height: 38, flex: "none", borderRadius: "50%", background: tm.c, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, color: "#111111" }}>{tm.ini}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{tm.n}</div>
                        <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{tm.r}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SalonReviews ratings={s.ratings} reviews={reviews} />

            <SideCard>
              <h2 style={{ fontWeight: 800, fontSize: 13.5, margin: "0 0 10px" }}>{t("hours")}</h2>
              {s.hours.map((row) => hoursRow(locale, row)).map((ho) => (
                <div key={ho.d} style={{ display: "flex", fontSize: 12.5, padding: "5px 0" }}>
                  <div style={{ color: "var(--muted)", width: 90 }}>{ho.d}</div>
                  {/* "09:00 – 19:00" must not turn into "19:00 – 09:00" on the right-to-left page. */}
                  <div style={{ fontWeight: 600, color: ho.c }}><bdi dir="ltr">{ho.h}</bdi></div>
                </div>
              ))}
            </SideCard>

            {/* A vitrine salon has no contact to show (the API sends none). */}
            {!s.preview && (s.phone || s.email || social.length > 0) && <SideCard>
              <h2 style={{ fontWeight: 800, fontSize: 13.5, margin: "0 0 12px" }}>{t("contact")}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {s.phone && (
                  <a
                    href={`tel:${s.phone.replace(/\s/g, "")}`}
                    title={t("callName", { name: s.name })}
                    style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "11px 16px", fontWeight: 800, fontSize: 13 }}
                  >
                    <span aria-hidden="true">✆</span>
                    <span>{t("call")}</span>
                    <span style={{ flex: 1 }} />
                    <Phone value={s.phone} style={{ fontWeight: 600, fontSize: 12.5, opacity: 0.9 }} />
                  </a>
                )}
                {s.email && (
                  <a
                    href={`mailto:${s.email}`}
                    title={t("writeTo", { name: s.name })}
                    style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 12, padding: "11px 16px", fontWeight: 800, fontSize: 13 }}
                  >
                    <span aria-hidden="true">✉</span>
                    <span>{t("sendEmail")}</span>
                    <span style={{ flex: 1 }} />
                    <span style={{ fontWeight: 600, fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>{s.email}</span>
                  </a>
                )}
                {/* Instagram, Facebook and the website — each a real external
                    link, labelled, with the handle shown so it is obvious where
                    it goes. Facebook used not to be rendered at all. */}
                {social.length > 0 && (
                  <div style={{ display: "grid", gap: 7, marginTop: 2 }}>
                    {social.map((l) => ({ ...l, label: l.key === "website" ? t("website") : l.label })).map((link) => (
                      <a
                        key={link.key}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t("newTab", { label: link.label })}
                        style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid var(--line-2)", borderRadius: 12, padding: "10px 14px", color: "var(--ink)", fontWeight: 700, fontSize: 12.5 }}
                      >
                        <SocialIcon name={link.key} />
                        <span>{link.label}</span>
                        <span style={{ flex: 1 }} />
                        <span style={{ fontWeight: 600, fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 140 }}>
                          {socialHandle(link)}
                        </span>
                        <span aria-hidden="true" className="flip-rtl" style={{ color: "var(--muted)", fontSize: 12 }}>↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </SideCard>}

            {s.geo && (
              <SideCard>
                <h2 style={{ fontWeight: 800, fontSize: 13.5, margin: "0 0 10px" }}>{t("findUs")}</h2>
                <SalonMap lat={s.geo.lat} lng={s.geo.lng} name={s.name} address={[s.address, s.city].filter(Boolean).join(", ")} />
              </SideCard>
            )}
          </div>
        </div>

        {/* The salon's own answers to what clients ask — written in Rezervy Pro. */}
        {faqs.length > 0 && (
          <section style={{ marginTop: 34 }} aria-labelledby="salon-faq">
            <h2 id="salon-faq" className="serif" style={{ fontSize: 20, margin: "0 0 12px", fontWeight: 400 }}>
              {t("faq")}
            </h2>
            <FaqAccordion faqs={faqs} />
          </section>
        )}

        {/* Long-form copy, last: it serves search more than the visitor, so it
            sits below everything that leads to a booking. */}
        <SalonContent html={s.content} name={s.name} />

        {/* Phones & tablets: the booking action stays in reach while scrolling. */}
        <div className="salon-bar">
          <div style={{ display: "flex", alignItems: "center", gap: 14, maxWidth: 640, margin: "0 auto" }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
              {s.from != null && <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{t("fromWord")} <b style={{ color: "var(--ink)" }}>{t("price", { n: s.from })}</b></div>}
            </div>
            {s.preview ? (
              <PreviewNotice name={s.name} compact style={{ flex: "none" }} />
            ) : (
              <Link
                href={`/salon/${s.slug}/reserver`}
                className="btn-gold"
                style={{ background: "var(--gold)", color: "var(--on-gold)", borderRadius: 12, padding: "13px 28px", fontWeight: 800, fontSize: 14, whiteSpace: "nowrap", flex: "none" }}
              >
                {t("book")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
