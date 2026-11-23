import { NextResponse } from "next/server"
import { suggestSearch, getCatalog } from "@/lib/data"
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n"

/** BFF: search autocomplete (same-origin, no CORS). Proxies the API's indexed
 *  suggest — categories / sub-categories / establishments, 4/8/5 budget (17 max).
 *  s-maxage lets a CDN/proxy absorb repeated keystrokes across users. */
export async function GET(request) {
  const q = request.nextUrl.searchParams.get("q") || ""
  // The visitor's language (?lang=en|ar): category names are re-said from the
  // catalogue in that language. Salon names and descriptions stay as written.
  const lang = request.nextUrl.searchParams.get("lang")
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  let data
  try {
    data = await suggestSearch(q)
    if (locale !== DEFAULT_LOCALE) {
      const { nodeBySlug } = await getCatalog(locale)
      const name = (slug, fallback) => nodeBySlug[slug]?.name || fallback
      data = {
        ...data,
        cats: (data.cats || []).map((c) => ({ ...c, name: name(c.slug, c.name) })),
        subs: (data.subs || []).map((c) => ({ ...c, name: name(c.slug, c.name), topName: name(c.top, c.topName) })),
      }
    }
  } catch {
    return NextResponse.json({ cats: [], subs: [], estabs: [] }, { status: 503 })
  }
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  })
}
