import { notFound, redirect } from "next/navigation"
import CityScreen from "@/components/CityScreen"
import { getIndexedCategories, getCategory, getCity, querySalons, getCoverage, pairOf, isIndexable } from "@/lib/data"
import { SITE } from "@/lib/site"
import { pageMeta } from "@/lib/meta"
import { getT, localePath } from "@/lib/i18n"
import listing from "@/messages/listing"

const parsePage = (seg) => {
  const m = /^page-([1-9]\d*)$/.exec(seg || "")
  return m ? parseInt(m[1], 10) : null
}

// Pre-render pages 2..N for each category/city so every salon is on a crawlable
// URL — from one coverage read, not one API call per (category, city) pair.
export async function generateStaticParams() {
  const [cats, { pairs, pageSize }] = await Promise.all([getIndexedCategories(), getCoverage()])
  const indexed = new Set(cats.map((c) => c.slug))
  const out = []
  for (const p of pairs) {
    if (!indexed.has(p.category)) continue
    const totalPages = Math.ceil(p.count / pageSize)
    for (let n = 2; n <= totalPages; n++) out.push({ category: p.category, city: p.city, page: `page-${n}` })
  }
  return out
}

export async function generateMetadata({ params }) {
  const { category, city, page, locale } = await params
  const t = getT(listing, locale)
  const [cat, ct] = await Promise.all([getCategory(category), getCity(city)])
  const n = parsePage(page)
  if (!cat || !ct || !n || n < 2) return {}
  const pair = await pairOf(cat.slug, ct.slug)
  return pageMeta({
    ownImage: true, // this route has its own opengraph-image
    title: t("cityPagedTitle", { cat: cat.name, city: ct.name, n }),
    description: t("cityPagedDesc", { cat: cat.name, city: ct.name, n }),
    path: `/${cat.slug}/${ct.slug}/page-${n}`,
    // Indexed only when page 1 is (same rule).
    ...(!isIndexable(cat, pair?.count ?? 0) ? { robots: { index: false, follow: true } } : {}),
    locale,
  })
}

export default async function CityPagedPage({ params }) {
  const { category, city, page, locale } = await params
  const [cat, ct] = await Promise.all([getCategory(category), getCity(city)])
  const n = parsePage(page)
  if (!cat || !ct || !n) notFound()
  if (n === 1) redirect(localePath(locale, `/${cat.slug}/${ct.slug}`))
  const { totalPages } = await querySalons({ category: cat.slug, city: ct.slug })
  if (n > totalPages) notFound()
  return <CityScreen cat={cat} ct={ct} page={n} />
}
