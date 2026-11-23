import { sitemapResponse } from "@/lib/sitemap"

/** The ar pages of rezervy.io (listed by the index at /sitemap.xml). */
export const revalidate = 3600

export function GET() {
  return sitemapResponse("ar")
}
