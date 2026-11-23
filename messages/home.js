/**
 * The home page (app/[locale]/page.js): metadata, section titles, the three
 * how-it-works steps and the Rezervy Pro banner. The hero, stats and FAQ come
 * from lib/site-content.js, already in the page's language.
 */

// Arabic minutes: 1 دقيقة واحدة · 2 دقيقتان · 3–10 دقائق · 11+ دقيقة
const arMins = (n) => (n === 1 ? "دقيقة واحدة" : n === 2 ? "دقيقتان" : n >= 3 && n <= 10 ? `${n} دقائق` : `${n} دقيقة`)

const home = {
  fr: {
    metaTitle: "Rezervy - Réservation Salon Coiffure & Beauté en Ligne | Tunisie",
    metaDescription:
      "Réservez votre rendez-vous coiffure, manucure, massage ou barbier en ligne en Tunisie. Trouvez les meilleurs salons beauté près de chez vous, 24h/24.",
    metaKeywords: () => ["réservation coiffeur Tunisie", "salon beauté Tunis", "barbier", "onglerie", "spa", "rendez-vous en ligne"],

    heroAlt: "Ambiance salon de beauté",
    partnersTitle: "Nos salons partenaires",
    partnersSub: "Des salons sélectionnés par l’équipe Rezervy",
    latestTitle: "Salons sur Rezervy",
    latestSub: "Une sélection de salons à réserver en ligne",

    howTitle: "Comment ça marche",
    how1T: "Trouvez votre salon",
    how1D: "Prestations, prix et avis clients, près de chez vous.",
    how2T: "Réservez en quelques clics",
    how2D: "Votre prestation, votre praticien(ne), votre créneau — 24h/24.",
    how3T: "Profitez de votre moment",
    how3D: "Déplacez ou annulez en un clic depuis votre compte.",

    popularTitle: "Prestations populaires",
    popularSub: "réservez directement la prestation qu'il vous faut",
    cityTitle: "Rezervy dans votre ville",
    citySub: "coiffure, barbier, onglerie & spa près de chez vous",
    catInCity: "{cat} à {city}",

    reviewsTitle: "Les salons parlent de Rezervy",
    reviewsSub: "l’avis des salons partenaires",
    joinPro: "Rejoindre Rezervy Pro",
    starsOf: "{n} sur 5",
    quote: "« {text} »",

    blogTitle: "Nos derniers articles",
    blogSub: "conseils beauté & bien-être",
    allBlog: "Voir tout le blog",
    readMins: ({ n }) => `${n} min`,

    faqTitle: "Questions fréquentes",
    allQuestions: "Toutes les questions",

    proAlt: "Gérante devant son salon",
    proTitle: "Vous gérez un salon, un barbershop ou un spa ?",
    proText: "Rejoignez Rezervy Pro : votre salon visible sur Rezervy, réservation en ligne 24h/24, agenda et fiches clients{offers}.",
    proOffers: " — offres {from}",
    proCta: "Découvrir Rezervy Pro",
  },

  en: {
    metaTitle: "Rezervy - Book Hair & Beauty Salons Online | Tunisia",
    metaDescription:
      "Book your hairdresser, manicure, massage or barber appointment online in Tunisia. Find the best beauty salons near you, 24/7.",
    metaKeywords: () => ["hairdresser booking Tunisia", "beauty salon Tunis", "barber", "nail salon", "spa", "online appointment"],

    heroAlt: "Inside a beauty salon",
    partnersTitle: "Our partner salons",
    partnersSub: "Salons hand-picked by the Rezervy team",
    latestTitle: "Salons on Rezervy",
    latestSub: "A selection of salons to book online",

    howTitle: "How it works",
    how1T: "Find your salon",
    how1D: "Services, prices and customer reviews, close to home.",
    how2T: "Book in a few clicks",
    how2D: "Your service, your stylist, your time slot — 24/7.",
    how3T: "Enjoy your moment",
    how3D: "Reschedule or cancel in one click from your account.",

    popularTitle: "Popular services",
    popularSub: "book exactly the service you need",
    cityTitle: "Rezervy in your city",
    citySub: "hairdressers, barbers, nail salons & spas near you",
    catInCity: "{cat} in {city}",

    reviewsTitle: "Salons talk about Rezervy",
    reviewsSub: "what our partner salons say",
    joinPro: "Join Rezervy Pro",
    starsOf: "{n} out of 5",
    quote: "“{text}”",

    blogTitle: "Our latest articles",
    blogSub: "beauty & wellbeing tips",
    allBlog: "See the whole blog",
    readMins: ({ n }) => `${n} min read`,

    faqTitle: "Frequently asked questions",
    allQuestions: "All questions",

    proAlt: "A salon manager outside her salon",
    proTitle: "Do you run a salon, barbershop or spa?",
    proText: "Join Rezervy Pro: your salon on Rezervy, online booking 24/7, a diary and client records{offers}.",
    proOffers: " — plans {from}",
    proCta: "Discover Rezervy Pro",
  },

  ar: {
    metaTitle: "Rezervy - حجز صالونات تصفيف الشعر والتجميل عبر الإنترنت | تونس",
    metaDescription:
      "احجز موعدك لتصفيف الشعر أو العناية بالأظافر أو التدليك أو الحلاقة عبر الإنترنت في تونس. اعثر على أفضل صالونات التجميل بالقرب منك، على مدار الساعة.",
    metaKeywords: () => ["حجز حلاق تونس", "صالون تجميل تونس", "حلاق", "صالون أظافر", "سبا", "حجز موعد عبر الإنترنت"],

    heroAlt: "أجواء صالون تجميل",
    partnersTitle: "صالوناتنا الشريكة",
    partnersSub: "صالونات اختارها فريق Rezervy بعناية",
    latestTitle: "صالونات على Rezervy",
    latestSub: "مجموعة مختارة من الصالونات للحجز عبر الإنترنت",

    howTitle: "كيف يعمل Rezervy",
    how1T: "اعثر على صالونك",
    how1D: "الخدمات والأسعار وآراء العملاء، بالقرب منك.",
    how2T: "احجز بنقرات قليلة",
    how2D: "خدمتك، والمختص الذي تفضّله، والموعد الذي يناسبك — على مدار الساعة.",
    how3T: "استمتع بلحظتك",
    how3D: "غيّر موعدك أو ألغِه بنقرة واحدة من حسابك.",

    popularTitle: "الخدمات الأكثر طلبًا",
    popularSub: "احجز مباشرة الخدمة التي تحتاجها",
    cityTitle: "Rezervy في مدينتك",
    citySub: "تصفيف الشعر والحلاقة والأظافر والسبا بالقرب منك",
    catInCity: "{cat} في {city}",

    reviewsTitle: "الصالونات تتحدث عن Rezervy",
    reviewsSub: "آراء الصالونات الشريكة",
    joinPro: "انضم إلى Rezervy Pro",
    starsOf: "{n} من 5",
    quote: "«{text}»",

    blogTitle: "أحدث مقالاتنا",
    blogSub: "نصائح للجمال والعافية",
    allBlog: "تصفّح المدونة كاملة",
    readMins: ({ n }) => `${arMins(Number(n) || 0)} قراءة`,

    faqTitle: "الأسئلة الشائعة",
    allQuestions: "كل الأسئلة",

    proAlt: "مديرة صالون أمام صالونها",
    proTitle: "هل تدير صالونًا أو محل حلاقة أو سبا؟",
    proText: "انضم إلى Rezervy Pro: صالونك ظاهر على Rezervy، وحجز عبر الإنترنت على مدار الساعة، وأجندة وبطاقات للعملاء{offers}.",
    proOffers: " — باقات {from}",
    proCta: "اكتشف Rezervy Pro",
  },
}

export default home
