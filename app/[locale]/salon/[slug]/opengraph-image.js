import { ImageResponse } from "next/og"
import { salonSlugs, getSalon } from "@/lib/data"
import { getT } from "@/lib/i18n"
import { reviewsLabel } from "@/lib/salon-i18n"
import salonMsgs from "@/messages/salon"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
// A static export (Next reads it without params): the French words stay.
export const alt = "Salon sur Rezervy"

export async function generateStaticParams() {
  return (await salonSlugs()).map((slug) => ({ slug }))
}

export default async function OpengraphImage({ params }) {
  const { slug, locale } = await params
  // The card is drawn by ImageResponse, whose built-in font has no Arabic
  // letters (and no right-to-left layout): the Arabic page's card is English.
  const lang = locale === "ar" ? "en" : locale
  const t = getT(salonMsgs, lang)
  const s = await getSalon(slug)
  const name = s?.name || "Rezervy"
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "84px", background: "linear-gradient(135deg,#1a1a1a,#000000 55%,#333333)", color: "#FFFFFF",
        }}
      >
        <div style={{ fontSize: 26, color: "#e0e0e0", letterSpacing: 6, fontWeight: 700 }}>REZERVY</div>
        <div style={{ fontSize: 62, fontWeight: 700, marginTop: 24, maxWidth: 960, lineHeight: 1.08 }}>{name}</div>
        {s && (
          <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: "#e0e0e0" }}>
            {t("ogRating", { rate: `${s.rate}`, reviews: reviewsLabel(lang, s.rev), city: `${s.city}` })}{s.from > 0 ? t("ogFrom", { price: s.from }) : ""}
          </div>
        )}
        <div style={{ display: "flex", marginTop: 40, fontSize: 24, color: "#E5E5E5" }}>{t("ogTagline")}</div>
      </div>
    ),
    { ...size },
  )
}
