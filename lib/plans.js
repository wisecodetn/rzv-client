/**
 * Rezervy Pro plans as sold — read from the API (`/public/plans`), the same
 * rows billing charges from. The site used to hard-code "dès 49 TND/mois" on
 * the partner pages and "39" on the home page while the real Starter cost 39.
 *
 * Returns null when the API can't be reached: pages then leave the price out
 * rather than print a figure that may be wrong.
 */
import { apiGet } from "./api"
import { translator } from "./i18n.js"
import cards from "../messages/cards.js"
import { currentLocale } from "./current-locale.js"

/**
 * The preset plans' taglines as billing ships them, in English and Arabic.
 * Translated only while the stored tagline is exactly this French text: one
 * an admin rewrote is shown as written.
 */
const TAGLINES = {
  "L'essentiel pour lancer votre salon en ligne.": { en: "The essentials to get your salon online.", ar: "الأساسيات لإطلاق صالونك على الإنترنت." },
  "Les outils de croissance pour un salon actif.": { en: "Growth tools for a busy salon.", ar: "أدوات النمو لصالون نشيط." },
  "Toutes les fonctionnalités, limites maximales.": { en: "Every feature, with the highest limits.", ar: "كل الميزات، بأقصى الحدود." },
}

export async function getPlans(explicitLocale) {
  try {
    const [r, locale] = await Promise.all([apiGet("/public/plans"), currentLocale(explicitLocale)])
    const plans = (Array.isArray(r?.plans) ? r.plans.filter((p) => Number.isFinite(p.price)) : []).map((p) => ({
      ...p,
      tagline: TAGLINES[p.tagline]?.[locale] ?? p.tagline,
    }))
    if (!plans.length) return null
    const cheapest = plans.reduce((a, b) => (b.price < a.price ? b : a))
    return { plans, trialDays: Number(r.trialDays) || 0, from: cheapest, featureKeys: Array.isArray(r.featureKeys) ? r.featureKeys : [] }
  } catch {
    return null
  }
}

/** "39" / "39,5" — prices are whole dinars today, but never print "39.5"
 *  (French and Arabic write a decimal comma; English a point). */
export const formatPrice = (n, locale = "fr") => (locale === "en" ? String(n) : String(n).replace(".", ","))

// The API's period words ("mois", "an") and currency, re-said per language;
// anything else is shown as stored.
const PERIOD_KEY = { mois: "periodMonth", month: "periodMonth", an: "periodYear", "année": "periodYear", year: "periodYear" }

/** "39 TND/mois" for one plan ("39 TND/month", "39 د.ت/شهر"). */
export const priceLabel = (p, locale = "fr") => {
  const t = translator(cards, locale)
  const cur = p.currency || "TND"
  const per = p.period || "mois"
  const key = PERIOD_KEY[String(per).toLowerCase()]
  return t("planPrice", {
    price: formatPrice(p.price, locale),
    currency: cur === "TND" ? t("currencyTnd") : cur,
    period: key && locale !== "fr" ? t(key) : per,
  })
}

/** "dès 39 TND/mois", or "" when prices are unavailable. */
export const fromLabel = (pl, locale = "fr") => (pl ? translator(cards, locale)("planFrom", { price: priceLabel(pl.from, locale) }) : "")
