import { ImageResponse } from "next/og"
import { getCatalog, getIndexedCategories, categoryCities } from "@/lib/data"
import { getT } from "@/lib/i18n"
import listing from "@/messages/listing"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
// Static by Next's contract (no params here): the French alt serves every language.
export const alt = listing.fr.ogCatAlt

export async function generateStaticParams() {
  return (await getIndexedCategories()).map((c) => ({ category: c.slug }))
}

/** OG image for /[category] — branded card with the real salon count (1200×630). */
export default async function OpengraphImage({ params }) {
  const { category, locale } = await params
  // ImageResponse's built-in font has no Arabic letters (and no right-to-left
  // layout): the Arabic page's card is drawn in English.
  const lang = locale === "ar" ? "en" : locale
  const t = getT(listing, lang)
  // The catalogue in the image's language (passed explicitly: an image route
  // is not a page).
  const cat = (await getCatalog(lang)).nodeBySlug[category] || null
  const cities = cat ? await categoryCities(cat.slug) : []
  // No photo backdrop: a full-bleed city photo made this PNG 1.1–1.4 MB, too
  // heavy for WhatsApp previews (~300 KB). Branded gradient only, like the
  // salon cards (~60 KB).
  const total = cities.reduce((sum, c) => sum + c.count, 0)
  const title = cat ? t("catInTunisia", { cat: cat.name }) : "Rezervy"

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "linear-gradient(135deg,#1a1a1a,#000000 55%,#333333)" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", background: "linear-gradient(100deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.35) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px 84px" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#e0e0e0", letterSpacing: 6, fontWeight: 700 }}>REZERVY</div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, color: "#FFFFFF", marginTop: 22, maxWidth: 900, lineHeight: 1.08 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#e0e0e0", marginTop: 24 }}>
            {total > 0 ? t("ogCatSub", { n: total, c: cities.length }) : t("ogBookOnline")}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#E5E5E5", marginTop: 38 }}>{t("ogFooter")}</div>
        </div>
      </div>
    ),
    { ...size },
  )
}
