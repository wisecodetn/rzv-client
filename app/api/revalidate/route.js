import { revalidatePath, revalidateTag } from "next/cache"

/**
 * On-demand refresh, called by the API after an admin changes a salon's state
 * (vitrine, hidden from the site, verified, featured, handed to an owner): the
 * site shows it at once instead of after its caches expire (up to ~10 min).
 *
 * Server to server only: the shared REVALIDATE_SECRET must match (no secret
 * configured = the route refuses everything). Expires the salon lists and that
 * salon's own data, so the next visit is rendered fresh rather than served stale.
 */
export async function POST(req) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 })
  }
  const body = await req.json().catch(() => ({}))
  const slug = typeof body?.slug === "string" && /^[a-z0-9-]{1,160}$/.test(body.slug) ? body.slug : null
  revalidateTag("salons", { expire: 0 })
  if (slug) revalidateTag(`salon:${slug}`, { expire: 0 })
  // The salon page and its booking page, in every language (the [locale] route).
  revalidatePath("/[locale]/salon/[slug]", "page")
  revalidatePath("/[locale]/salon/[slug]/reserver", "page")
  return Response.json({ ok: true, slug, at: Date.now() })
}
