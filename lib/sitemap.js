import { SITE } from "@/lib/site"
import { getAllCategories, getCoverage, salonSlugs, isIndexable } from "@/lib/data"
import { getPosts } from "@/lib/blog"
import { DEFAULT_LOCALE, LOCALES, localePath } from "@/lib/i18n"

/**
 * One sitemap per language — /sitemap-fr.xml, /sitemap-en.xml, /sitemap-ar.xml
 * (app/sitemap-<lang>.xml/route.js) — listed by the index at /sitemap.xml
 * (app/sitemap.xml/route.js), which is what robots.txt points to. Each page already names its other-language
 * versions in its own <head> (hreflang, lib/meta.js), so the files stay a
 * plain list of addresses.
 *
 * Only pages that exist and have something on them. Category and city listings
 * come from the API's coverage (the same matching as the listings themselves):
 * the sitemap used to guess from the top category and list empty pages, and to
 * count from a list capped at 80 salons.
 */
/** Every indexable address of one language, as { url, lastModified, changeFrequency, priority }. */
export async function sitemapEntries(lang = DEFAULT_LOCALE) {
  const now = new Date()
  const url = (p) => `${SITE.url}${p}`

  const [cats, { pairs, cities, pageSize }, slugs, posts] = await Promise.all([getAllCategories(DEFAULT_LOCALE), getCoverage(), salonSlugs(), getPosts(DEFAULT_LOCALE)])

  const entries = [{ url: url("/"), lastModified: now, changeFrequency: "daily", priority: 1 }]
  // The indexable static pages (the noindex ones — sign-in, account — stay
  // out). Their addresses are the ones rezervy.io has always used.
  const STATIC = {
    "/salons": 0.7,
    "/devenir-partenaire": 0.6,
    "/emplois": 0.6,
    "/liste-attente": 0.6,
    "/zones-activites": 0.5,
    "/a-propos": 0.5,
    "/tarifs": 0.6,
    "/faqs": 0.5,
    "/contact": 0.5,
    "/carte-cadeau": 0.5,
    "/cagnotte": 0.5,
    "/fidelite": 0.5,
    "/application": 0.6,
    "/parrainage": 0.5,
    "/referentiel-candidature": 0.5,
    "/solutions-entreprises": 0.5,
    "/collaboration-marques": 0.5,
    "/glossaire": 0.5,
    "/assistant": 0.3,
    "/mentions-legales": 0.3,
    "/cgv": 0.3,
    "/confidentialite": 0.3,
  }
  for (const [p, priority] of Object.entries(STATIC)) {
    entries.push({ url: url(p), lastModified: now, changeFrequency: "monthly", priority })
  }

  // Every level of the taxonomy, filtered by the same rule as the pages' robots
  // tag (isIndexable): only an empty page stays out.
  for (const c of cats) {
    const mine = pairs.filter((p) => p.category === c.slug && isIndexable(c, p.count))
    const total = pairs.filter((p) => p.category === c.slug).reduce((t, p) => t + p.count, 0)
    if (isIndexable(c, total)) {
      entries.push({ url: url(`/${c.slug}`), lastModified: now, changeFrequency: "weekly", priority: c.isTop ? 0.8 : c.depth > 1 ? 0.5 : 0.6 })
    }
    for (const p of mine) {
      entries.push({ url: url(`/${c.slug}/${p.city}`), lastModified: now, changeFrequency: "weekly", priority: c.isTop ? 0.7 : 0.6 })
      for (let n = 2; n <= Math.ceil(p.count / pageSize); n++) {
        entries.push({ url: url(`/${c.slug}/${p.city}/page-${n}`), lastModified: now, changeFrequency: "weekly", priority: 0.5 })
      }
    }
  }

  for (const slug of slugs) {
    entries.push({ url: url(`/salon/${slug}`), lastModified: now, changeFrequency: "weekly", priority: 0.9 })
  }

  entries.push({ url: url("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.6 })
  for (const p of posts) {
    entries.push({ url: url(`/blog/${p.slug}`), lastModified: new Date(p.date), changeFrequency: "monthly", priority: 0.5 })
  }

  // City search pages (/salons/<ville>) for cities that have salons.
  for (const [slug, count] of Object.entries(cities)) {
    entries.push({ url: url(`/salons/${slug}`), lastModified: now, changeFrequency: "weekly", priority: 0.7 })
    for (let n = 2; n <= Math.ceil(count / pageSize); n++) {
      entries.push({ url: url(`/salons/${slug}/page-${n}`), lastModified: now, changeFrequency: "weekly", priority: 0.5 })
    }
  }

  // This language's addresses. A blog article is listed only in the
  // languages it is written in (an untranslated one points to the French).
  const localesOf = new Map(posts.map((p) => [`/blog/${p.slug}`, p.locales?.length ? p.locales : [DEFAULT_LOCALE]]))
  return entries
    .filter((e) => (localesOf.get(e.url.slice(SITE.url.length) || "/") || LOCALES).includes(lang))
    .map((e) => ({ ...e, url: url(localePath(lang, e.url.slice(SITE.url.length) || "/")) }))
}

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** One language's sitemap, as an XML response. */
export async function sitemapResponse(lang) {
  const rows = (await sitemapEntries(lang)).map(
    (e) =>
      `  <url>
    <loc>${esc(e.url)}</loc>
    <lastmod>${new Date(e.lastModified).toISOString()}</lastmod>
    <changefreq>${e.changeFrequency}</changefreq>
    <priority>${e.priority}</priority>
  </url>`,
  )
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.join("\n")}
</urlset>
`
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } })
}
