import "../globals.css"
import { Barlow, IBM_Plex_Sans_Arabic } from "next/font/google"
import { notFound } from "next/navigation"
import { locale as rootLocale } from "next/root-params"
import { LOCALES, isLocale, dirOf, getT, OG_LOCALE } from "@/lib/i18n"
import common from "@/messages/common"
import { LocaleProvider } from "@/components/LocaleProvider"
import { SITE } from "@/lib/site"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import JsonLd from "@/components/JsonLd"
import { AuthProvider } from "@/components/AuthProvider"
import { FavoritesProvider } from "@/components/FavoritesProvider"
import { CatalogProvider } from "@/components/CatalogProvider"
import NavigationLoader from "@/components/NavigationLoader"
import AssistantLauncher from "@/components/assistant/AssistantLauncher"
import Analytics from "@/components/Analytics"
import { getCatalog, getCoverage } from "@/lib/data"
import { getSiteContent, socialUrls } from "@/lib/site-content"
import { organizationLd, websiteLd } from "@/lib/jsonld"

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`

// One Barlow instance for everything (the "serif" class is the same family —
// two identical instances doubled the @font-face rules on every page).
const sans = Barlow({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-sans", display: "swap" })
// Arabic pages: Barlow has no Arabic letters. Not preloaded — French and
// English pages never use it; on /ar the stylesheet asks for it at once.
const arabic = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600", "700"], subsets: ["arabic", "latin"], variable: "--font-ar", display: "swap", preload: false })

/** One static copy of every page per language (fr, en, ar). */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(common, locale)
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${SITE.name} — ${t("siteTagline")}`, template: `%s · ${SITE.name}` },
    description: t("siteDescription"),
    applicationName: SITE.name,
    // Only what every page shares. Titles, URLs, canonicals and robots are per
    // page (lib/meta.js pageMeta): set here, they were inherited by any page that
    // set none — so pages were shared with the home title and a "/" canonical.
    openGraph: { type: "website", locale: OG_LOCALE[locale], siteName: SITE.name },
    twitter: { card: "summary_large_image" },
  }
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#000000" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
}

export default async function RootLayout({ children }) {
  const locale = await rootLocale()
  if (!isLocale(locale)) notFound()
  const t = getT(common, locale)
  const [catalog, { social }, coverage] = await Promise.all([getCatalog(), getSiteContent(), getCoverage()])
  // What client components read, nothing more — this is serialised into every
  // page. Cities carry their real salon count (the dropdowns showed
  // "{total} salons" with no total at all).
  const catalogValue = {
    nodeBySlug: Object.fromEntries(
      Object.entries(catalog.nodeBySlug).map(([k, n]) => [k, { slug: n.slug, name: n.name, lower: n.lower, top: n.top, isTop: n.isTop, parentSlug: n.parentSlug, childrenSlugs: n.childrenSlugs }]),
    ),
    categories: catalog.categories.map((c) => ({ slug: c.slug, name: c.name, subs: c.subs })),
    cities: catalog.cities.map((c) => ({ slug: c.slug, name: c.name, total: coverage.cities[c.slug] || 0 })),
  }
  return (
    <html lang={locale} dir={dirOf(locale)} data-theme="light" suppressHydrationWarning className={`${sans.variable} ${arabic.variable}`}>
      <body>
        {/* Pre-paint script. A plain inline <script>, first in <body>: the
            browser runs it before painting anything below — so the right
            palette is decided before the first frame. (next/script
            "beforeInteractive" only queues it for Next's bootstrap, which runs
            after the page has already painted.) Client navigations keep the
            attribute it sets. No first-visit splash: it hid the page from real
            visitors for up to ~1.4 s while lab tools never saw it. */}
        <script id="rzv-theme" dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* First Tab on any page: jump past the navbar and its mega-menu. */}
        <a href="#contenu" title={t("skip")} className="skip-link">{t("skip")}</a>
        <JsonLd data={[organizationLd(socialUrls(social), locale), websiteLd(locale)]} />
        {/* Browser-only page-to-page loader — renders nothing on the server. */}
        <NavigationLoader />
        <LocaleProvider locale={locale}>
        <CatalogProvider value={catalogValue}>
          <AuthProvider>
            <FavoritesProvider>
              <Navbar />
              <main id="contenu" tabIndex={-1} style={{ flex: 1, width: "100%", outline: "none" }}>{children}</main>
              <Footer />
              {/* Browser-only, mounted once the page is idle: absent from the server HTML. */}
              <AssistantLauncher />
              {/* Anonymous audience measurement, no cookie (lib/track.js). */}
              <Analytics />
            </FavoritesProvider>
          </AuthProvider>
        </CatalogProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
