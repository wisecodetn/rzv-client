import { redirect } from "next/navigation"
import { pageMeta } from "@/lib/meta"
import { getT, localePath } from "@/lib/i18n"
import listing from "@/messages/listing"
import RechercheResults, { parsePageParam, parseSearch } from "@/components/recherche/RechercheResults"

export async function generateMetadata({ params, searchParams }) {
  const { locale } = await params
  const t = getT(listing, locale)
  const sp = (await searchParams) || {}
  const filtered = Object.keys(sp).length > 0
  return {
    ...pageMeta({
      absoluteTitle: t("salonsAbsTitle"),
      description: t("salonsDesc"),
      path: "/salons",
      locale,
    }),
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function RecherchePage({ params: routeParams, searchParams }) {
  const { locale } = await routeParams
  const sp = (await searchParams) || {}
  const params = parseSearch(sp)
  const page = parsePageParam(sp)
  // City-only search has a canonical, indexable home at /salons/<ville>.
  if (page === 1 && params.city && !params.q && !params.category && !params.rate && !params.dispo && params.sort === "note") {
    redirect(localePath(locale, `/salons/${params.city}`))
  }
  return <RechercheResults params={params} page={page} />
}
