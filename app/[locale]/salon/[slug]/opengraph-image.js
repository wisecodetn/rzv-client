import { ImageResponse } from "next/og"
import { salonSlugs, getSalon } from "@/lib/data"
import { mediaAbsolute } from "@/lib/api"
import { getT } from "@/lib/i18n"
import { reviewsLabel } from "@/lib/salon-i18n"
import salonMsgs from "@/messages/salon"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
// A static export (Next reads it without params): the French words stay.
export const alt = "Salon sur Rezervy"

/** The salon picture on the right: its width on the 1200 × 630 card. */
const PHOTO_W = 680

export async function generateStaticParams() {
  return (await salonSlugs()).map((slug) => ({ slug }))
}

/**
 * The salon's own picture, ready for the card: its cover photo, else its first
 * gallery photo, else its logo. Uploads are WebP, which the card renderer cannot
 * draw, so it is re-encoded as a JPEG data URI. Null when the salon has no image
 * or anything fails: the card then keeps its plain black look.
 */
async function salonPhoto(s) {
  const candidates = [
    { url: s?.cover, logo: false },
    { url: s?.gallery?.[0], logo: false },
    { url: s?.logo, logo: true },
  ]
  const pick = candidates.find((c) => mediaAbsolute(c.url))
  if (!pick) return null
  try {
    const res = await fetch(mediaAbsolute(pick.url), {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return null
    const input = Buffer.from(await res.arrayBuffer())
    if (input.length > 10 * 1024 * 1024) return null
    const { default: sharp } = await import("sharp")
    // Photos sometimes carry a plain frame (letterboxing): cut it off first.
    let src = input
    if (!pick.logo) {
      try {
        src = await sharp(input).trim({ threshold: 18 }).toBuffer()
      } catch {
        src = input
      }
    }
    const out = await sharp(src)
      // A photo fills the panel; a logo is shown whole, on black.
      .resize(PHOTO_W, size.height, pick.logo ? { fit: "contain", background: "#000000" } : { fit: "cover" })
      .flatten({ background: "#000000" })
      .jpeg({ quality: 78 })
      .toBuffer()
    return `data:image/jpeg;base64,${out.toString("base64")}`
  } catch {
    return null
  }
}

export default async function OpengraphImage({ params }) {
  const { slug, locale } = await params
  // The card is drawn by ImageResponse, whose built-in font has no Arabic
  // letters (and no right-to-left layout): the Arabic page's card is English.
  const lang = locale === "ar" ? "en" : locale
  const t = getT(salonMsgs, lang)
  const s = await getSalon(slug)
  const name = s?.name || "Rezervy"
  const photo = s ? await salonPhoto(s) : null
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative", width: "100%", height: "100%", display: "flex",
          background: "linear-gradient(135deg,#1a1a1a,#000000 55%,#333333)", color: "#FFFFFF",
        }}
      >
        {photo && (
          // The salon's picture on the right, shaded under the black: it melts
          // into the background on its left edge and stays dim behind the text.
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            src={photo}
            width={PHOTO_W}
            height={size.height}
            style={{ position: "absolute", top: 0, right: 0, width: PHOTO_W, height: size.height, objectFit: "cover" }}
          />
        )}
        {photo && (
          // The shade starts 160 px before the photo, from clear to black, so the
          // photo's edge never shows as a line against the grey background.
          <div
            style={{
              position: "absolute", top: 0, right: 0, width: PHOTO_W + 160, height: size.height, display: "flex",
              background:
                "linear-gradient(90deg,rgba(0,0,0,0) 0%,#000000 19%,rgba(0,0,0,0.93) 30%,rgba(0,0,0,0.74) 47%,rgba(0,0,0,0.52) 69%,rgba(0,0,0,0.4) 100%)",
            }}
          />
        )}
        <div
          style={{
            position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column",
            justifyContent: "center", padding: "84px",
          }}
        >
          <div style={{ fontSize: 26, color: "#e0e0e0", letterSpacing: 6, fontWeight: 700 }}>REZERVY</div>
          <div style={{ fontSize: 62, fontWeight: 700, marginTop: 24, maxWidth: photo ? 760 : 960, lineHeight: 1.08 }}>
            {name}
          </div>
          {s && (
            <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: "#e0e0e0" }}>
              {/* No reviews yet: no "Note 0/5 · 0 avis" on the shared picture, just the city. */}
              {Number(s.rev) > 0
                ? t("ogRating", { rate: `${s.rate}`, reviews: reviewsLabel(lang, s.rev), city: `${s.city}` })
                : `${s.city}`}
              {s.from > 0 ? t("ogFrom", { price: s.from }) : ""}
            </div>
          )}
          <div style={{ display: "flex", marginTop: 40, fontSize: 24, color: "#E5E5E5" }}>{t("ogTagline")}</div>
        </div>
      </div>
    ),
    { ...size },
  )
}
