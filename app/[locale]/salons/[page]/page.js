import { notFound } from "next/navigation"
import VilleResults from "@/components/recherche/VilleResults"
import { getCity, querySalons, getCoverage, getCategories } from "@/lib/data"
import { SITE } from "@/lib/site"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import listing from "@/messages/listing"

/**
 * The SEO city page /salons/<ville> (indexable, SSG/ISR). The free search's
 * old /salons/page-N links are redirected to /salons?page=N by proxy.js
 * before they get here.
 */
const parsePage = (seg) => {
  const m = /^page-([1-9]\d*)$/.exec(seg || "")
  return m ? parseInt(m[1], 10) : null
}

// Pre-render the city pages that actually have salons; others render on demand.
export async function generateStaticParams() {
  const { cities } = await getCoverage()
  return Object.keys(cities).map((slug) => ({ page: slug }))
}

export async function generateMetadata({ params }) {
  const { page: seg, locale } = await params
  const t = getT(listing, locale)
  if (parsePage(seg)) return { title: t("findSalon"), robots: { index: false, follow: true } }
  const city = await getCity(seg)
  if (!city) return {}
  const q = await querySalons({ city: city.slug })
  if (!q.total) return { title: t("salonsIn", { city: city.name }), robots: { index: false, follow: true } }
  // Only the categories this city really has (coverage), never the full list.
  const [{ pairs }, cats] = await Promise.all([getCoverage(), getCategories()])
  const here = new Set(pairs.filter((p) => p.city === city.slug).map((p) => p.category))
  const names = cats.filter((c) => here.has(c.slug)).map((c) => c.name.toLowerCase())
  const what = names.length ? names.join(t("listSep")).replace(/^./, (ch) => ch.toUpperCase()) : t("beautySalons")
  const title = t("villeMetaTitle", { city: city.name, n: q.total })
  const description = t("villeMetaDesc", { what, city: city.name, n: q.total })
  return pageMeta({ title, description, path: `/salons/${city.slug}`, locale })
}

export default async function RechercheSegPage({ params }) {
  const { page: seg } = await params
  if (parsePage(seg)) notFound()
  const city = await getCity(seg)
  if (!city) notFound()
  return <VilleResults city={city} page={1} />
}
