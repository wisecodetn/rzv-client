/**
 * The price list page (/tarifs, components/TarifsTabs), plus the two plan
 * price phrasings the partner pages need on top of lib/plans.js
 * (`fromCap`: the "from" label opening a sentence; `orYearly`: the yearly
 * alternative). `{price}` is lib/plans.js priceLabel(plan, locale).
 */
const pricing = {
  fr: {
    metaTitle: "Tarifs | Rezervy",
    metaDesc: "Les tarifs de Rezervy : réservation gratuite pour les clientes, abonnements Rezervy Pro pour les salons de beauté en Tunisie.",
    crumb: "Tarifs",
    title: "Tarifs",
    unavailable: "Les tarifs sont momentanément indisponibles. Réessayez dans quelques instants.",
    tabsLabel: "Catégories de tarifs",
    colItem: "Désignation",
    colPrice: "Prix",
    fromCap: "Dès {price}",
    orYearly: "ou {price}",
  },

  en: {
    metaTitle: "Pricing | Rezervy",
    metaDesc: "Rezervy pricing: free booking for customers, Rezervy Pro subscriptions for beauty salons in Tunisia.",
    crumb: "Pricing",
    title: "Pricing",
    unavailable: "Prices are temporarily unavailable. Please try again in a moment.",
    tabsLabel: "Price categories",
    colItem: "Item",
    colPrice: "Price",
    fromCap: "From {price}",
    orYearly: "or {price}",
  },

  ar: {
    metaTitle: "الأسعار | Rezervy",
    metaDesc: "أسعار Rezervy: الحجز مجاني للزبونات، واشتراكات Rezervy Pro لصالونات التجميل في تونس.",
    crumb: "الأسعار",
    title: "الأسعار",
    unavailable: "الأسعار غير متاحة مؤقتًا. أعد المحاولة بعد لحظات.",
    tabsLabel: "فئات الأسعار",
    colItem: "الخدمة",
    colPrice: "السعر",
    fromCap: "ابتداءً من {price}",
    orYearly: "أو {price}",
  },
}

export default pricing
