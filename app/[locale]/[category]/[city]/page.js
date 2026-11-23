import { notFound } from "next/navigation"
import CityScreen from "@/components/CityScreen"
import { getIndexedCategories, getCategory, getCity, getCoverage, pairOf, isIndexable } from "@/lib/data"
import { SITE } from "@/lib/site"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import listing, { num } from "@/messages/listing"

// Only (category, city) pairs that have salons are built ahead. Any other valid
// pair still renders on demand (and says so), but is kept out of the index.
export async function generateStaticParams() {
  const [cats, { pairs }] = await Promise.all([getIndexedCategories(), getCoverage()])
  const indexed = new Set(cats.map((c) => c.slug))
  return pairs.filter((p) => indexed.has(p.category)).map((p) => ({ category: p.category, city: p.city }))
}

export async function generateMetadata({ params }) {
  const { category, city, locale } = await params
  const t = getT(listing, locale)
  const [cat, ct] = await Promise.all([getCategory(category), getCity(city)])
  if (!cat || !ct) return {}
  const pair = await pairOf(cat.slug, ct.slug)
  const n = pair?.count ?? 0
  const words = { cat: cat.name, lower: cat.lower, city: ct.name, n }
  const canonical = `/${cat.slug}/${ct.slug}`

  // No salon here (yet): a real page for the visitor, but nothing to rank.
  if (!n) {
    return pageMeta({
      ownImage: true, // this route has its own opengraph-image
      title: t("catInCity", words),
      description: t("cityMetaEmpty", words),
      path: canonical,
      robots: { index: false, follow: true },
      locale,
    })
  }

  const title = t("cityMetaTitle", words)
  const description = t("cityMetaDesc", {
    ...words,
    from: pair.from != null ? num(locale, pair.from) : null,
    rate: pair.rating != null && pair.reviews ? num(locale, pair.rating.toFixed(1), { minimumFractionDigits: 1 }) : null,
  })
  return pageMeta({
    ownImage: true, // this route has its own opengraph-image
    title,
    description,
    path: canonical,
    // Same rule as /[category] (isIndexable).
    ...(!isIndexable(cat, n) ? { robots: { index: false, follow: true } } : {}),
    keywords: t("cityKeywords", words),
    locale,
  })
}

export default async function CityPage({ params }) {
  const { category, city } = await params
  const [cat, ct] = await Promise.all([getCategory(category), getCity(city)])
  if (!cat || !ct) notFound()
  return <CityScreen cat={cat} ct={ct} page={1} />
}
