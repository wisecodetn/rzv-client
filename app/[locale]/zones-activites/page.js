import Link from "@/components/Link"
import InfoPage from "@/components/pages/InfoPage"
import { pageMeta } from "@/lib/meta"
import { getCities, getCoverage } from "@/lib/data"
import { getT } from "@/lib/i18n"
import { serverT } from "@/lib/i18n-server"
import zones from "@/messages/zones"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(zones, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/zones-activites",
    locale,
  })
}

/** The 24 governorates by region — the way people describe where they live.
 *  `name` is a key of messages/zones.js. */
const REGIONS = [
  { name: "regionGrandTunis", cities: ["tunis", "ariana", "ben-arous", "manouba"] },
  { name: "regionNordEst", cities: ["nabeul", "bizerte", "zaghouan"] },
  { name: "regionNordOuest", cities: ["beja", "jendouba", "le-kef", "siliana"] },
  { name: "regionSahel", cities: ["sousse", "monastir", "mahdia", "sfax"] },
  { name: "regionCentreOuest", cities: ["kairouan", "kasserine", "sidi-bouzid"] },
  { name: "regionSud", cities: ["gabes", "medenine", "tataouine", "gafsa", "tozeur", "kebili"] },
]

export const revalidate = 300

export default async function ZonesActivites() {
  const t = await serverT(zones)
  const [cities, coverage] = await Promise.all([getCities(), getCoverage()])
  const bySlug = Object.fromEntries(cities.map((c) => [c.slug, c]))
  const count = (slug) => coverage.cities?.[slug] ?? 0
  const placed = new Set(REGIONS.flatMap((r) => r.cities))
  // A ville added in the back-office that no region lists yet still appears.
  const others = cities.filter((c) => !placed.has(c.slug)).map((c) => c.slug)
  const regions = others.length ? [...REGIONS, { name: "regionOthers", cities: others }] : REGIONS
  const open = cities.filter((c) => count(c.slug) > 0)

  const grid = (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 14 }}>
      {regions.map((r) => (
        <div key={r.name} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: "16px 18px" }}>
          <div style={{ fontWeight: 800, fontSize: 14 }}>{t(r.name)}</div>
          <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {r.cities.filter((s) => bySlug[s]).map((s) => {
              const n = count(s)
              return (
                <li key={s} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13.5 }}>
                  <Link href={`/salons/${s}`} style={{ color: "var(--ink)", fontWeight: 700 }}>
                    {t("salonsIn", { city: bySlug[s].name })}
                  </Link>
                  <span style={{ color: "var(--muted)", fontSize: 12.5, whiteSpace: "nowrap" }}>
                    {n > 0 ? t("salons", { n }) : t("soon")}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )

  return (
    <InfoPage
      title={t("title")}
      crumb={t("crumb")}
      path="/zones-activites"
      subtitle={t("subtitle")}
      sections={[
        {
          h: t("h1"),
          p: [
            t("p1a"),
            open.length
              ? t("p1Open", { cities: open.map((c) => c.name).join(t("listSep")) })
              : t("p1None"),
          ],
        },
        { h: t("h2"), node: grid },
        {
          h: t("h3"),
          p: [
            t("p3a"),
            t("p3b"),
          ],
        },
        {
          h: t("h4"),
          ordered: true,
          list: [
            t("s1"),
            t("s2"),
            t("s3"),
            t("s4"),
            t("s5"),
          ],
        },
        {
          h: t("h5"),
          p: [
            t("p5"),
          ],
        },
      ]}
      faq={[
        [t("q1"), t("a1")],
        [t("q2"), t("a2")],
        [t("q3"), t("a3")],
        [t("q4"), t("a4")],
      ]}
      ctas={[
        { href: "/salons", label: t("ctaFind") },
        { href: "/devenir-partenaire", label: t("ctaJoin") },
      ]}
    />
  )
}
