# Translations (fr · en · ar)

French is the default and keeps the bare addresses (`/salons`). English and Arabic
live under `/en/…` and `/ar/…` — same path after the prefix. Every page is under
`app/[locale]/`; `proxy.js` rewrites bare addresses to `/fr/…` internally.

## Where words live

One module per area of the site, the three languages side by side:

```js
// messages/home.js
const home = {
  fr: { title: "Bonjour {name}", count: ({ n }) => (n > 1 ? `${n} salons` : `${n} salon`) },
  en: { title: "Hello {name}",   count: ({ n }) => (n === 1 ? "1 salon" : `${n} salons`) },
  ar: { title: "مرحبًا {name}",   count: ({ n }) => … },
}
export default home
```

- Keys are flat camelCase strings inside a namespace. Values: string with `{var}`
  placeholders, or a function of `vars` for plurals/agreement (Arabic has
  singular / dual / plural forms: 1 → «صالون واحد», 2 → «صالونان», 3–10 → «… صالونات», 11+ → «… صالونًا»).
- A key missing in en/ar falls back to French — but every key must exist in all
  three languages (tests check it).
- `common.js` holds header/footer/404/error/newsletter words shared everywhere.

## Using them

Server component (page, layout, async component):

```js
import { serverT, getLocale } from "@/lib/i18n-server"
import home from "@/messages/home"
const t = await serverT(home)          // t("title", { name })
const locale = await getLocale()       // "fr" | "en" | "ar"
```

`generateMetadata({ params })`: `const { locale } = await params; const t = getT(ns, locale)`
then `pageMeta({ ..., locale })` (lib/meta.js builds canonical + hreflang).

Client component:

```js
import { useT, useLocale, usePath, useRouter, useLocalePath } from "@/components/LocaleProvider"
const t = useT(home)
```

- Links: `import Link from "@/components/Link"` and write hrefs WITHOUT a prefix
  (`href="/salons"`) — the link adds `/en` or `/ar` itself.
- `useRouter` from `@/components/LocaleProvider` (not next/navigation): push/replace
  add the prefix. For `window.location` or strings handed elsewhere use
  `useLocalePath()` (client) / `localePath(locale, path)` (lib/i18n).
- `usePath()` instead of `usePathname()` when comparing with hrefs (it drops the prefix).
- Server `redirect()`: `redirect(localePath(locale, "/x"))`.
- Dates/numbers: `fmtDate(locale, d, opts)`, `fmtNumber(locale, n)` (lib/i18n), never a
  hard-coded "fr-FR".

## Data

`lib/data.js` (catalogue), `lib/blog.js`, `lib/site-content.js` return names, posts
and editorial blocks already in the page's language (read from the root segment),
falling back to French. Content typed by salons (salon names, services, descriptions,
team, reviews) is never translated — it is shown as written.

## Style

- English: British English, warm and plain, like the French. Arabic: Modern Standard
  Arabic (فصحى), natural and simple — not word-for-word. Keep the brand names
  «Rezervy» and «Rezervy Pro» in Latin letters in every language.
- Prices: `35 TND` in fr/en, `35 د.ت` in ar. Western digits everywhere.
- Arabic pages are right-to-left (`<html dir="rtl">`): use logical CSS
  (`marginInlineStart`, `paddingInlineEnd`, `insetInlineStart`, `textAlign: "start"`,
  `borderInlineStart`) instead of left/right, and flip directional arrows
  (→ ← › ‹) with the `.flip-rtl` class or by choosing the glyph per `dir`.
