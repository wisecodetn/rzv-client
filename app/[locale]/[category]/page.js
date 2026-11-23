import Link from "@/components/Link"
import Image from "@/components/Image"
import { notFound } from "next/navigation"
import Photo from "@/components/Photo"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { getIndexedCategories, getCategory, categoryParent, categoryCities, isIndexable } from "@/lib/data"
import { mediaPath } from "@/lib/api"
import { SITE } from "@/lib/site"
import { pageMeta } from "@/lib/meta"
import { getT, localePath } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import listing, { num } from "@/messages/listing"

export async function generateStaticParams() {
  return (await getIndexedCategories()).map((c) => ({ category: c.slug }))
}

export async function generateMetadata({ params }) {
  const { category, locale } = await params
  const t = getT(listing, locale)
  const cat = await getCategory(category)
  if (!cat) return {}
  const words = { cat: cat.name, lower: cat.lower }
  const cities = await categoryCities(cat.slug)
  const total = cities.reduce((t, c) => t + c.count, 0)
  // No salon sells this yet: a real page for the visitor, nothing to rank.
  if (!total) {
    return pageMeta({
      ownImage: true, // this route has its own opengraph-image
      title: t("catInTunisia", words),
      description: t("catMetaEmpty", words),
      path: `/${cat.slug}`,
      robots: { index: false, follow: true },
      locale,
    })
  }
  const title = t("catMetaTitle", { ...words, n: total })
  const description = t("catMetaDesc", { ...words, n: total, c: cities.length })
  return pageMeta({
    ownImage: true, // this route has its own opengraph-image
    title,
    description,
    path: `/${cat.slug}`,
    // Same rule at every depth (isIndexable): indexed as soon as a salon sells it.
    ...(!isIndexable(cat, total) ? { robots: { index: false, follow: true } } : {}),
    keywords: t("catKeywords", { ...words, cities: cities.slice(0, 4).map((c) => c.name) }),
    locale,
  })
}

export default async function CategoryPage({ params }) {
  const { category } = await params
  const cat = await getCategory(category)
  if (!cat) notFound()
  const locale = await getLocale()
  const t = getT(listing, locale)
  const lp = (p) => localePath(locale, p)
  const words = { cat: cat.name, lower: cat.lower }
  const [parent, cities] = await Promise.all([categoryParent(cat.slug), categoryCities(cat.slug)])
  const total = cities.reduce((sum, c) => sum + c.count, 0)

  return (
    <div className="wrap" style={{ padding: "30px 24px 60px" }}>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: t("home"), url: "/" },
            ...(parent ? [{ name: parent.name, url: `/${parent.slug}` }] : []),
            { name: cat.name, url: `/${cat.slug}` },
          ], locale),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: t("catInTunisia", words),
            url: `${SITE.url}${lp(`/${cat.slug}`)}`,
            description: t("catLdDesc", { ...words, n: total, c: cities.length }),
            about: { "@type": "Service", name: cat.name },
            ...(cities.find((c) => c.image) ? { image: cities.find((c) => c.image).image, primaryImageOfPage: { "@type": "ImageObject", contentUrl: cities.find((c) => c.image).image } } : {}),
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: cities.length,
              itemListElement: cities.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: t("catInCity", { cat: cat.name, city: c.name }),
                url: `${SITE.url}${lp(`/${cat.slug}/${c.slug}`)}`,
              })),
            },
          },
        ]}
      />

      <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("home")}</Link>
        <span>/</span>
        {parent && (<><Link href={`/${parent.slug}`} style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{parent.name}</Link><span>/</span></>)}
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{cat.name}</span>
      </nav>

      <h1 className="serif" style={{ fontSize: 30, marginTop: 12, marginBottom: 0, fontWeight: 400 }}>{t("catInTunisia", words)}</h1>
      <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 6, maxWidth: 640, lineHeight: 1.65 }}>
        {total > 0 ? t("catIntro", { ...words, n: total, c: cities.length }) : t("catEmpty", words)}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 16, marginTop: 24 }}>
        {cities.map((c) => (
          <Link key={c.slug} href={`/${cat.slug}/${c.slug}`} title={t("catCardTitle", { cat: cat.name, city: c.name, n: c.count })} className="card-hover" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, overflow: "hidden", display: "block", color: "var(--ink)" }}>
            <div style={{ height: 130, position: "relative", overflow: "hidden" }}>
              {c.image ? (
                <Image
                  src={mediaPath(c.image)}
                  alt={t("catInCity", { cat: cat.name, city: c.name })}
                  title={t("catInCity", { cat: cat.name, city: c.name })}
                  fill
                  // Cards are a 240px-min grid; phones show one per row.
                  sizes="(max-width: 560px) 100vw, 320px"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <Photo label={t("catInCity", { cat: cat.name, city: c.name })} />
              )}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 56, background: "linear-gradient(transparent,rgba(0,0,0,0.55))", pointerEvents: "none" }} />
              <div className="serif" style={{ position: "absolute", insetInlineStart: 14, bottom: 10, fontSize: 19, color: "#FFFFFF", textShadow: "0 1px 10px rgba(0,0,0,0.6)" }}>{c.name}</div>
            </div>
            <div style={{ padding: "13px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t("catCardCount", { ...words, n: c.count })}</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                  {[c.from != null ? t("fromPrice", { price: t("price", { n: num(locale, c.from) }) }) : null, c.rate ? t("avgRating", { r: num(locale, c.rate, { minimumFractionDigits: 1 }) }) : null].filter(Boolean).join(" · ")}
                </div>
              </div>
              <div className="flip-rtl" style={{ color: "var(--gold)", fontWeight: 800 }}>→</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
