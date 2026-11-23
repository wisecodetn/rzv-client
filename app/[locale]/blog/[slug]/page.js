import Link from "@/components/Link"
import { liftHeadings, titleLinks } from "@/lib/rich-html"
import { notFound } from "next/navigation"
import JsonLd from "@/components/JsonLd"
import { breadcrumbLd } from "@/lib/jsonld"
import { abs } from "@/lib/site"
import { getPosts, getPost, getPostSlugs, catLabel, catHref, formatDate } from "@/lib/blog"
import { getCatalog } from "@/lib/data"
import PostCover from "@/components/blog/PostCover"
import { pageMeta } from "@/lib/meta"
import { DEFAULT_LOCALE, getT, localePath } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import blog from "@/messages/blog"

export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }))
}

/** The language the article's text is really in: the page's when it was
 *  translated, French otherwise (the fallback posts carry no `locales`). */
const textLocale = (p, locale) => (p.translated === true || (p.translated === undefined && p.locales?.includes(locale)) || locale === DEFAULT_LOCALE ? locale : DEFAULT_LOCALE)

/** schema.org `inLanguage` (the codes lib/jsonld.js uses). */
const LD_LANG = { fr: "fr-TN", en: "en", ar: "ar-TN" }

/** French text on an English or Arabic page: marked as French, and left-to-right on Arabic pages. */
const frenchAttrs = (p, locale) => (textLocale(p, locale) !== locale ? { lang: "fr", ...(locale === "ar" ? { dir: "ltr" } : {}) } : {})

export async function generateMetadata({ params }) {
  const { slug, locale } = await params
  const p = await getPost(slug, locale)
  if (!p) return {}
  const t = getT(blog, locale)
  const author = p.author?.name || t("defaultAuthor")
  return {
    ...pageMeta({
      // "<titre> | Blog Rezervy" — the form rezervy.io's articles have always had.
      absoluteTitle: t("articleTitle", { title: p.metaTitle || p.title }),
      description: p.metaDescription || p.excerpt,
      clamp: false,
      path: `/blog/${p.slug}`,
      type: "article",
      locale,
      // Only the languages the article is really written in: an untranslated
      // English page names the French one as canonical.
      ...(p.locales?.length ? { locales: p.locales } : {}),
      ...(p.keywords?.length ? { keywords: p.keywords } : {}),
      // The article's own cover when it has one (the site card otherwise).
      og: {
        publishedTime: p.date,
        authors: [author],
        ...(p.keywords?.length ? { tags: p.keywords } : {}),
        ...(p.cover ? { images: [{ url: p.cover, alt: p.title }] } : {}),
      },
    }),
    authors: [{ name: author }],
  }
}

const chip = { fontSize: 11, fontWeight: 800, color: "var(--gold-dark)", background: "var(--accent-soft)", borderRadius: 999, padding: "4px 10px", letterSpacing: "0.03em", textTransform: "uppercase" }

export default async function BlogPost({ params }) {
  const { slug } = await params
  const [raw, locale, catalog] = await Promise.all([getPost(slug), getLocale(), getCatalog()])
  if (!raw) notFound()
  const t = getT(blog, locale)
  // Category names in the page's language (the API sends them in French).
  const withCats = (x) => ({ ...x, categories: (x.categories ?? []).map((c) => ({ ...c, name: catalog.nodeBySlug?.[c.slug]?.name ?? c.name })) })
  const p = withCats(raw)
  const all = (await getPosts()).map(withCats)
  // Prefer articles sharing a category; fall back to anything else recent.
  const mine = new Set((p.categories ?? []).map((c) => c.slug))
  const related = all.filter((x) => x.slug !== p.slug && (x.categories ?? []).some((c) => mine.has(c.slug)))
  const more = (related.length ? related : all.filter((x) => x.slug !== p.slug)).slice(0, 3)
  const textLang = textLocale(p, locale)
  const untranslated = textLang !== locale
  const fr = frenchAttrs(p, locale)
  // The address search engines are told is the article's (its canonical).
  const canonicalLocale = p.locales?.length && !p.locales.includes(locale) ? p.locales[0] : locale
  const pageUrl = abs(localePath(canonicalLocale, `/blog/${p.slug}`))

  return (
    <article className="wrap" style={{ padding: "30px 24px 60px", maxWidth: 820 }}>
      <JsonLd
        data={[
          breadcrumbLd(
            [
              { name: t("home"), url: "/" },
              { name: t("blog"), url: "/blog" },
              { name: p.title, url: `/blog/${p.slug}` },
            ],
            locale,
          ),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": abs(`/blog/${p.slug}#post`),
            headline: p.title,
            description: p.excerpt,
            inLanguage: LD_LANG[textLang] || LD_LANG.fr,
            datePublished: p.date,
            dateModified: p.updatedAt ? p.updatedAt.slice(0, 10) : p.date,
            // A team byline ("Equipe Rezervy") is the organisation, not a person.
            author: /rezervy/i.test(p.author.name)
              ? { "@type": "Organization", name: p.author.name, url: abs(localePath(locale, "/")) }
              : { "@type": "Person", name: p.author.name },
            ...(p.keywords?.length ? { keywords: p.keywords.join(", ") } : {}),
            publisher: { "@id": abs("/#organization") },
            mainEntityOfPage: pageUrl,
            // Required for article rich results; only a real cover is used.
            ...(p.cover ? { image: abs(p.cover) } : {}),
            articleSection: catLabel(p, locale),
          },
        ]}
      />

      <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("home")}</Link>
        <span>/</span>
        <Link href="/blog" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("blog")}</Link>
        <span>/</span>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{catLabel(p, locale)}</span>
      </nav>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        {(p.categories ?? []).map((c) => (
          <Link key={c.slug} href={`/${c.slug}`} style={{ ...chip, display: "inline-block" }}>{c.name}</Link>
        ))}
      </div>
      {untranslated && (
        <p role="note" style={{ margin: "14px 0 0", padding: "10px 14px", borderRadius: 12, background: "var(--accent-soft)", border: "1px solid var(--accent-line)", color: "var(--ink)", fontSize: 13, fontWeight: 600 }}>
          {t("onlyFrench")}
        </p>
      )}
      <h1 className="serif" style={{ fontSize: 34, marginTop: 12, marginBottom: 0, fontWeight: 400, lineHeight: 1.2 }} {...fr}>{p.title}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, fontSize: 12.5, color: "var(--muted)" }}>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{p.author.name}</span>
        {p.author?.role && <span>· {p.author.role}</span>}
        <span style={{ flex: 1 }} />
        <span>{formatDate(p.date, locale)} · {t("readShort", { n: p.readMins })}</span>
      </div>

      <div style={{ height: 300, borderRadius: 18, overflow: "hidden", marginTop: 20, position: "relative" }}>
        <PostCover post={p} locale={locale} sizes="(max-width: 860px) 100vw, 820px" eager />
      </div>

      <div
        className="post-body"
        {...fr}
        style={{ marginTop: 26, fontSize: 15.5, lineHeight: 1.8, color: "var(--ink-2, var(--ink))" }}
        // Cleaned by the API (sanitize-html, on write and on read); headings lifted
        // so the article's top level sits right under the page's h1.
        dangerouslySetInnerHTML={{ __html: titleLinks(liftHeadings(p.content)) }}
      />

      {/* Book CTA */}
      <div style={{ background: "var(--inverse-bg)", border: "1px solid var(--inverse-line)", borderRadius: 18, padding: "24px 26px", marginTop: 32, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ minWidth: 220, flex: 1 }}>
          <div className="serif" style={{ fontSize: 20, color: "#FFFFFF" }}>{t("ctaTitle")}</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.9)", marginTop: 6 }}>{t("ctaText", { cat: catLabel(p, locale).toLowerCase() })}</div>
        </div>
        <Link href={catHref(p)} className="btn-on-dark" style={{ borderRadius: 12, padding: "13px 22px", fontWeight: 800, fontSize: 13.5, whiteSpace: "nowrap" }}>{t("ctaButton")}</Link>
      </div>

      {/* More posts */}
      {more.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <div className="serif" style={{ fontSize: 20 }}>{t("readAlso")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16, marginTop: 14 }}>
            {more.map((m) => (
              <Link key={m.slug} href={`/blog/${m.slug}`} className="card-hover" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, overflow: "hidden", display: "block", color: "var(--ink)" }}>
                <div style={{ height: 120, position: "relative" }}><PostCover post={m} locale={locale} sizes="220px" /></div>
                <div style={{ padding: "12px 14px" }}>
                  <div className="serif" style={{ fontSize: 15, lineHeight: 1.3 }} {...frenchAttrs(m, locale)}>{m.title}</div>
                  <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 8 }}>{formatDate(m.date, locale)} · {t("readShort", { n: m.readMins })}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
