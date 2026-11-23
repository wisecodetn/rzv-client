import { ImageResponse } from "next/og"
import { getCatalog, getIndexedCategories, getCoverage, pairOf } from "@/lib/data"
import { getT } from "@/lib/i18n"
import listing from "@/messages/listing"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
// Static by Next's contract (no params here): the French alt serves every language.
export const alt = listing.fr.ogCityAlt

// Same set as the page: only pairs that have salons are built ahead.
export async function generateStaticParams() {
  const [cats, { pairs }] = await Promise.all([getIndexedCategories(), getCoverage()])
  const indexed = new Set(cats.map((c) => c.slug))
  return pairs.filter((p) => indexed.has(p.category)).map((p) => ({ category: p.category, city: p.city }))
}

/** OG image for /[category]/[city] — branded card with the real salon count. */
export default async function OpengraphImage({ params }) {
  const { category, city, locale } = await params
  // ImageResponse's built-in font has no Arabic letters (and no right-to-left
  // layout): the Arabic page's card is drawn in English.
  const lang = locale === "ar" ? "en" : locale
  const t = getT(listing, lang)
  // The catalogue in the image's language (passed explicitly: an image route
  // is not a page).
  const catalog = await getCatalog(lang)
  const cat = catalog.nodeBySlug[category] || null
  const ct = catalog.cities.find((c) => c.slug === city) || null
  const n = cat && ct ? (await pairOf(cat.slug, ct.slug))?.count ?? 0 : 0
  const title = cat && ct ? t("catInCity", { cat: cat.name, city: ct.name }) : "Rezervy"
  // No photo backdrop: a full-bleed city photo made this PNG 1.1–1.4 MB, too
  // heavy for WhatsApp previews (~300 KB). Branded gradient only, like the
  // salon cards (~60 KB).

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "linear-gradient(135deg,#1a1a1a,#000000 55%,#333333)" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", background: "linear-gradient(100deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.72) 45%, rgba(0,0,0,0.3) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px 84px" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#e0e0e0", letterSpacing: 6, fontWeight: 700 }}>REZERVY</div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, color: "#FFFFFF", marginTop: 22, maxWidth: 940, lineHeight: 1.08 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#e0e0e0", marginTop: 24 }}>
            {n > 0 ? t("ogCitySub", { n }) : t("ogBookOnline")}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#E5E5E5", marginTop: 38 }}>{t("ogFooter")}</div>
        </div>
      </div>
    ),
    { ...size },
  )
}
