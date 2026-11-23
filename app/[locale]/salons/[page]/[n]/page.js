import { notFound, redirect } from "next/navigation"
import VilleResults from "@/components/recherche/VilleResults"
import { getCity, querySalons, getCoverage } from "@/lib/data"
import { SITE } from "@/lib/site"
import { pageMeta } from "@/lib/meta"
import { getT, localePath } from "@/lib/i18n"
import listing from "@/messages/listing"

/** /salons/[ville]/page-N — crawlable pagination of the city search page. */
const parsePage = (seg) => {
  const m = /^page-([1-9]\d*)$/.exec(seg || "")
  return m ? parseInt(m[1], 10) : null
}

// Pre-render pages 2..N for each city that has salons.
export async function generateStaticParams() {
  const { cities, pageSize } = await getCoverage()
  const out = []
  for (const [slug, count] of Object.entries(cities)) {
    const totalPages = Math.max(1, Math.ceil(count / pageSize))
    for (let p = 2; p <= totalPages; p++) out.push({ page: slug, n: `page-${p}` })
  }
  return out
}

export async function generateMetadata({ params }) {
  const { page: citySlug, n: seg, locale } = await params
  const t = getT(listing, locale)
  const num = parsePage(seg)
  const city = await getCity(citySlug)
  if (!city || !num || num < 2) return {}
  return pageMeta({
    title: t("villePagedTitle", { city: city.name, n: num }),
    description: t("villePagedDesc", { city: city.name, n: num }),
    path: `/salons/${city.slug}/page-${num}`,
    locale,
  })
}

export default async function VillePagedPage({ params }) {
  const { page: citySlug, n: seg, locale } = await params
  if (parsePage(citySlug) != null) notFound() // /salons/page-2/page-3 is not a thing
  const num = parsePage(seg)
  if (!num) notFound()
  const city = await getCity(citySlug)
  if (!city) notFound()
  if (num === 1) redirect(localePath(locale, `/salons/${city.slug}`))
  const { totalPages } = await querySalons({ city: city.slug })
  if (num > totalPages) notFound()
  return <VilleResults city={city} page={num} />
}
