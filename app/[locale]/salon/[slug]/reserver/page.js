import { notFound, permanentRedirect, redirect } from "next/navigation"
import BookingFlow from "@/components/BookingFlow"
import { getCatalog, getSalon, getSalonRedirect } from "@/lib/data"
import { DEFAULT_LOCALE, getT, localePath } from "@/lib/i18n"
import { localizeGroups } from "@/lib/salon-utils"
import booking from "@/messages/booking"

export async function generateMetadata({ params }) {
  const { slug, locale } = await params
  const t = getT(booking, locale)
  const s = await getSalon(slug)
  return { title: s ? t("metaTitle", { name: s.name }) : t("metaTitleBare"), robots: { index: false, follow: true } }
}

export default async function ReserverPage({ params, searchParams }) {
  const { slug, locale } = await params
  const sp = (await searchParams) || {}
  const raw = await getSalon(slug)
  if (!raw) {
    // A former address: same booking page under the current one, query kept (?svc=…).
    const to = await getSalonRedirect(slug)
    if (to) {
      const q = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x]) : v == null ? [] : [[k, v]]))).toString()
      permanentRedirect(localePath(locale, `/salon/${to}/reserver${q ? `?${q}` : ""}`))
    }
    notFound()
  }
  // A vitrine salon takes no booking: its page says why.
  if (raw.preview) redirect(localePath(locale, `/salon/${raw.slug}`))
  // Group headings are French catalogue names from the API: re-said in the
  // page's language (service names are the salon's and stay as written).
  const s =
    locale === DEFAULT_LOCALE
      ? raw
      : { ...raw, serviceGroups: localizeGroups(raw.serviceGroups, (await getCatalog(DEFAULT_LOCALE)).nodeBySlug, (await getCatalog()).nodeBySlug) }
  // The salon page links `?svc=<service id>`. This used to read it as a
  // Number — an index into the flattened service list — so a real id parsed to
  // NaN and nothing was ever preselected.
  const svc = sp.svc != null ? String(sp.svc) : null
  // A forfait link (?pack=<id>) preselects the forfait — it sits in the same
  // list as the services under a "pack:" id. It used to be ignored entirely,
  // so "Réserver" on a forfait opened an empty form.
  const pack = sp.pack != null ? `pack:${String(sp.pack)}` : null
  return (
    <div className="booking-page">
      <BookingFlow
        salon={s}
        preselect={svc || pack || null}
        confirmOnArrival={sp.confirm === "1" || sp.paycancel === "1"}
        paidSessionId={sp.paid === "1" && sp.session_id ? String(sp.session_id) : null}
        cancelSessionId={sp.paycancel === "1" && sp.session_id ? String(sp.session_id) : null}
        reschedId={sp.resched ? String(sp.resched) : null}
        aboId={sp.abo ? String(sp.abo) : null}
      />
    </div>
  )
}
