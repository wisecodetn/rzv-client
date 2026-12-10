import { NextResponse } from "next/server"
import { DEFAULT_LOCALE, PREFIXED } from "./lib/i18n.js"

/**
 * Unknown catalogue URLs are refused here, before anything renders.
 *
 * The salon, category, city and paginated pages are ISR: whatever is rendered
 * is written to the cache on disk — a 404 included. So /salon/<anything>,
 * /coiffure/<anything> or /coiffure/tunis/page-99999 each cost a full render
 * (with its API calls) and left a file behind, and a script walking random
 * URLs could fill the disk. Every valid URL is known in advance: the catalogue
 * (categories, cities), the published salons, the blog and, for page-N, the
 * number of pages. Anything else is a 404 from this table, without rendering.
 *
 * The table is a snapshot of the API, kept a minute. A slug missing from it is
 * re-checked against a fresh snapshot (at most every 10 s) before being
 * refused, so a salon published a moment ago is not turned away. If the API
 * cannot be reached, nothing is refused — the pages handle that themselves.
 *
 * Languages. Every page lives under app/[locale]. French has no prefix: a bare
 * address (/salons) is served from /fr/salons internally (a rewrite — the
 * browser keeps /salons), /en/… and /ar/… go straight through, and a typed
 * /fr/… is sent to its bare address so French has one URL per page.
 */

const BASE = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/$/, "")
const TTL_MS = 60_000
const RECHECK_MS = 10_000

/** First path segments owned by a static route — everything else is /[category]. */
export const STATIC_ROOTS = new Set([
  "a-propos", "api", "application", "assistant", "blog", "cagnotte", "carte-cadeau", "cgv", "collaboration-marques", "compte",
  "compte-supprime", "confidentialite", "connexion", "contact", "devenir-partenaire", "faqs", "fidelite",
  "gerer-rendez-vous", "glossaire", "inscription", "liste-attente", "mentions-legales", "mot-de-passe-oublie",
  "parrainage", "rdv", "referentiel-candidature", "reinitialiser-mot-de-passe", "salon", "salons",
  "solutions-entreprises", "tarifs", "telephone", "verifier-email", "zones-activites",
])

/** Routes made by FILES at the root of app/ (metadata routes), with or without
 *  the hash suffix Next may add. Checked by tests/proxy.test.mjs against app/. */
export const ROOT_FILE_ROUTES = /^(opengraph-image|twitter-image|icon|apple-icon|sitemap|robots|manifest)(-[\w-]+)?(\.\w+)?$/

let table = null
let loadedAt = 0
let loading = null

async function load() {
  const get = (p) =>
    fetch(BASE + p, { cache: "no-store", signal: AbortSignal.timeout(5000) }).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${p}`)
      return r.json()
    })
  const [cats, villes, salons, coverage, posts, moved] = await Promise.all([
    get("/public/categories"),
    get("/public/villes"),
    get("/public/salons/slugs"),
    get("/public/salons/coverage"),
    get("/public/blog/slugs"),
    // Former salon addresses: the page answers them with a permanent redirect.
    // Optional, so an API without the route does not take the table down.
    get("/public/salons/redirects").catch(() => []),
  ])
  const categories = new Set()
  const walk = (n) => {
    categories.add(n.slug)
    for (const k of n.children || []) walk(k)
  }
  cats.forEach(walk)
  const pageSize = coverage.pageSize || 12
  const pages = (count) => Math.max(1, Math.ceil((count || 0) / pageSize))
  return {
    categories,
    cities: new Set(villes.map((v) => v.slug)),
    salons: new Set(salons),
    moved: new Set(Array.isArray(moved) ? moved : []),
    posts: new Set(posts),
    pairPages: new Map((coverage.pairs || []).map((p) => [`${p.category}|${p.city}`, pages(p.count)])),
    cityPages: new Map((coverage.cities || []).map((c) => [c.city, pages(c.count)])),
  }
}

/** The table, refreshed when older than `maxAge`; null when the API is unreachable. */
async function known(maxAge = TTL_MS) {
  if (table && Date.now() - loadedAt < maxAge) return table
  loading ??= load()
    .then((t) => {
      table = t
      loadedAt = Date.now()
      return t
    })
    .catch(() => table) // keep serving the last good snapshot, or fail open
    .finally(() => {
      loading = null
    })
  return loading
}

const pageNumber = (seg) => {
  const m = /^page-([1-9]\d*)$/.exec(seg || "")
  return m ? Number(m[1]) : null
}
const decode = (s) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s // malformed escape: compared as typed, so it matches nothing
  }
}
const isOgImage = (seg) => (seg || "").startsWith("opengraph-image")

/** True when the path names something that does not exist. */
export function isUnknown(t, segs) {
  const [first, second, third] = segs
  // Route FILES at the root of app/ (opengraph-image.js → /opengraph-image,
  // robots, sitemap, icons). Not directories, so not in STATIC_ROOTS — and
  // without this line /opengraph-image was refused as an unknown category:
  // every page sharing the default image had a broken preview.
  if (segs.length === 1 && ROOT_FILE_ROUTES.test(first)) return false
  if (first === "salon") return !!second && !t.salons.has(second) && !t.moved?.has(second)
  if (first === "blog") return !!second && !t.posts.has(second)
  if (first === "salons") {
    if (!second) return false
    if (!t.cities.has(second)) return true
    if (third === undefined || isOgImage(third)) return false
    const n = pageNumber(third)
    return !n || n < 2 || n > (t.cityPages.get(second) || 1)
  }
  if (STATIC_ROOTS.has(first)) return false
  // /[category]/[city]/[page]
  if (!t.categories.has(first)) return true
  if (second === undefined || isOgImage(second)) return false
  if (!t.cities.has(second)) return true
  if (third === undefined || isOgImage(third)) return false
  const n = pageNumber(third)
  return !n || n < 2 || n > (t.pairPages.get(`${first}|${second}`) || 1)
}

/** Slug behind a short-link code, or null (unknown code, unpublished salon, API down). */
async function shortLink(code, ua) {
  if (!/^[a-z0-9]{5}$/i.test(code)) return null
  try {
    const r = await fetch(`${BASE}/public/s/${encodeURIComponent(code)}`, {
      cache: "no-store",
      headers: ua ? { "x-visitor-ua": ua.slice(0, 400) } : {},
      signal: AbortSignal.timeout(5000),
    })
    if (!r.ok) return null
    const { slug } = await r.json()
    return typeof slug === "string" && slug ? slug : null
  } catch {
    return null
  }
}

export async function proxy(req) {
  const raw = req.nextUrl.pathname.split("/").filter(Boolean)
  // /fr/… → the bare address: French pages have one URL.
  if (raw[0] === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone()
    url.pathname = "/" + raw.slice(1).join("/")
    return NextResponse.redirect(url, 308)
  }
  const prefix = PREFIXED.includes(raw[0]) ? raw[0] : null
  const segs = (prefix ? raw.slice(1) : raw).map(decode)
  // French pages are served from app/[locale] with locale "fr". Root files
  // (/opengraph-image, /icon…) sit outside it and are left alone.
  const pass = () => {
    if (prefix || (segs.length === 1 && ROOT_FILE_ROUTES.test(segs[0]))) return NextResponse.next()
    const url = req.nextUrl.clone()
    url.pathname = `/${DEFAULT_LOCALE}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`
    return NextResponse.rewrite(url)
  }
  if (!segs.length) return pass()
  // Old free-search pagination links (/salons/page-N?q=…) → /salons?…&page=N.
  if (segs[0] === "salons" && segs.length === 2 && pageNumber(segs[1])) {
    const url = req.nextUrl.clone()
    url.pathname = prefix ? `/${prefix}/salons` : "/salons"
    if (pageNumber(segs[1]) > 1) url.searchParams.set("page", String(pageNumber(segs[1])))
    return NextResponse.redirect(url, 308)
  }
  // Short share link /s/K7M2P → the salon page. Temporary (302, never cached):
  // the code is fixed but the salon's address can change, and each hop counts
  // a visit — the API skips crawlers and link previews by their user agent.
  if (segs[0] === "s" && segs.length === 2) {
    const slug = await shortLink(segs[1], req.headers.get("user-agent"))
    if (slug) {
      const url = req.nextUrl.clone()
      url.pathname = `${prefix ? `/${prefix}` : ""}/salon/${encodeURIComponent(slug)}`
      url.search = ""
      const res = NextResponse.redirect(url, 302)
      res.headers.set("Cache-Control", "no-store")
      return res
    }
    return new NextResponse(null, { status: 404, headers: { "x-rzv-unknown": "1" } })
  }
  let t = await known()
  if (!t || !isUnknown(t, segs)) return pass()
  // A miss may only be news (a salon published seconds ago): ask again first.
  t = await known(RECHECK_MS)
  if (!t || !isUnknown(t, segs)) return pass()
  return new NextResponse(null, { status: 404, headers: { "x-rzv-unknown": "1" } })
}

export const config = {
  // Pages only: not the framework's files, the API relays, media or anything
  // with an extension (icons, robots.txt, sitemap.xml…).
  matcher: ["/((?!_next/|api/|media/|.*\\.[a-zA-Z0-9]+$).*)"],
}
