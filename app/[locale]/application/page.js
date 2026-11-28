import InfoPage from "@/components/pages/InfoPage"
import AppDownloadCard from "@/components/AppDownloadCard"
import JsonLd from "@/components/JsonLd"
import { pageMeta } from "@/lib/meta"
import { getT, localePath } from "@/lib/i18n"
import { serverT, getLocale } from "@/lib/i18n-server"
import { SITE } from "@/lib/site"
import { getClientApp, APP_PACKAGE } from "@/lib/app-download"
import appPage from "@/messages/appPage"

/** Same refresh as the APK lookup: a new upload shows within ten minutes. */
export const revalidate = 600

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(appPage, locale)
  return pageMeta({
    absoluteTitle: t("metaTitle"),
    description: t("metaDesc"),
    path: "/application",
    keywords: t("metaKeywords"),
    locale,
  })
}

/** What search engines read about the app (no rating: none is collected yet). */
function appLd(app, t, locale) {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: "Rezervy",
    description: t("metaDesc"),
    url: `${SITE.url}${localePath(locale, "/application")}`,
    image: `${SITE.url}/app/rezervy-app-icon.png`,
    operatingSystem: "Android",
    applicationCategory: "LifestyleApplication",
    inLanguage: ["fr", "en", "ar"],
    identifier: APP_PACKAGE,
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    offers: { "@type": "Offer", price: "0", priceCurrency: "TND" },
    ...(app
      ? {
          softwareVersion: app.version,
          downloadUrl: app.published && app.storeUrl ? app.storeUrl : app.url,
          ...(app.size ? { fileSize: `${Math.round(app.size / 1_000_000)}MB` } : {}),
          ...(app.updatedAt ? { dateModified: app.updatedAt } : {}),
        }
      : {}),
  }
}

export default async function ApplicationPage() {
  const [t, locale, app] = await Promise.all([serverT(appPage), getLocale(), getClientApp()])
  const [features, ...rest] = t("sections")
  return (
    <>
      <JsonLd data={appLd(app, t, locale)} />
      <InfoPage
        title={t("title")}
        crumb={t("crumb")}
        path="/application"
        subtitle={t("subtitle")}
        sections={[
          {
            node: (
              <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 18, padding: "22px 24px" }}>
                <AppDownloadCard app={app} t={t} locale={locale} />
              </div>
            ),
          },
          features,
          ...rest,
        ]}
        faq={t("faq")}
        ctas={[
          { href: "/salons", label: t("ctaSalons") },
          { href: "/faqs", label: t("ctaFaq") },
        ]}
      />
    </>
  )
}
