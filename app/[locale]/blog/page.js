import Link from "@/components/Link"
import { getPosts, catLabel, formatDate } from "@/lib/blog"
import { getCatalog } from "@/lib/data"
import PostCover from "@/components/blog/PostCover"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import blog from "@/messages/blog"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(blog, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDescription"),
    path: "/blog",
    locale,
  })
}

const chip = { fontSize: 11, fontWeight: 800, color: "var(--gold-dark)", background: "var(--accent-soft)", borderRadius: 999, padding: "4px 10px", letterSpacing: "0.03em", textTransform: "uppercase" }

/** An article not written in the page's language shows its French text:
 *  marked as French (and left-to-right on Arabic pages) for screen readers and layout. */
const frenchText = (p, locale) =>
  locale !== "fr" && (p.translated === false || !p.locales) ? { lang: "fr", ...(locale === "ar" ? { dir: "ltr" } : {}) } : {}

export default async function BlogPage() {
  const [rawPosts, catalog, locale] = await Promise.all([getPosts(), getCatalog(), getLocale()])
  const t = getT(blog, locale)
  // Category names in the page's language (the API sends them in French).
  const posts = rawPosts.map((p) => ({ ...p, categories: (p.categories ?? []).map((c) => ({ ...c, name: catalog.nodeBySlug?.[c.slug]?.name ?? c.name })) }))
  const [lead, ...rest] = posts

  return (
    <div className="wrap" style={{ padding: "30px 24px 60px" }}>
      <nav aria-label={t("breadcrumb")} style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center" }}>
        <Link href="/" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>{t("home")}</Link>
        <span>/</span>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{t("blog")}</span>
      </nav>
      <h1 className="serif" style={{ fontSize: 32, marginTop: 12, marginBottom: 0, fontWeight: 400 }}>{t("title")}</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 8, maxWidth: 620, lineHeight: 1.65 }}>
        {t("intro")}
      </p>

      {!posts.length && (
        <div style={{ marginTop: 26, padding: "40px 24px", textAlign: "center", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, color: "var(--muted)", fontSize: 14 }}>
          {t("empty")}
        </div>
      )}

      {/* Featured post */}
      {lead && (
      <Link href={`/blog/${lead.slug}`} className="card-hover blog-lead" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)", gap: 0, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 20, overflow: "hidden", marginTop: 22, color: "var(--ink)" }}>
        <div style={{ position: "relative", minHeight: 240 }}><PostCover post={lead} locale={locale} eager sizes="(max-width: 780px) 100vw, 55vw" /></div>
        <div style={{ padding: "26px 28px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <span style={{ ...chip, alignSelf: "flex-start" }}>{catLabel(lead, locale)}</span>
          <div className="serif" style={{ fontSize: 24, marginTop: 12, lineHeight: 1.25 }} {...frenchText(lead, locale)}>{lead.title}</div>
          <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.7, marginTop: 10 }} {...frenchText(lead, locale)}>{lead.excerpt}</p>
          <div style={{ fontSize: 12, color: "var(--faint)", marginTop: 14 }}>{formatDate(lead.date, locale)} · {t("readLong", { n: lead.readMins })}</div>
        </div>
      </Link>
      )}

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20, marginTop: 22 }}>
        {rest.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card-hover" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, overflow: "hidden", display: "block", color: "var(--ink)" }}>
            <div style={{ height: 160, position: "relative" }}><PostCover post={p} locale={locale} sizes="(max-width: 780px) 100vw, 300px" /></div>
            <div style={{ padding: "16px 18px" }}>
              <span style={chip}>{catLabel(p, locale)}</span>
              <div className="serif" style={{ fontSize: 17.5, marginTop: 10, lineHeight: 1.3 }} {...frenchText(p, locale)}>{p.title}</div>
              <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.65, marginTop: 8 }} {...frenchText(p, locale)}>{p.excerpt}</p>
              <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 12 }}>{formatDate(p.date, locale)} · {t("readShort", { n: p.readMins })}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
