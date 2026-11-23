import { SITE } from "@/lib/site"
import { LOCALES } from "@/lib/i18n"

/**
 * The sitemap index robots.txt points to: one sitemap per language, made by
 * app/sitemap-<lang>.xml/route.js (built in lib/sitemap.js).
 */
export const revalidate = 3600

export function GET() {
  const now = new Date().toISOString()
  const items = LOCALES.map((l) => `  <sitemap>\n    <loc>${SITE.url}/sitemap-${l}.xml</loc>\n    <lastmod>${now}</lastmod>\n  </sitemap>`).join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } })
}
