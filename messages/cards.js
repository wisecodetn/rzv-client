/**
 * Small shared components: SalonCard, PartnersCarousel, FavButton,
 * VerifiedBadge, ContactCard, NewsletterModal, NavigationLoader — and the
 * Rezervy Pro plan price labels of lib/plans.js.
 */
const cards = {
  fr: {
    // SalonCard
    cardTitle: "{name} — {kind}, {city}",
    cardPhoto: "Photo — {name}",
    cardPhotoAlt: "{name} — photo du salon",
    cardLogoAlt: "{name} — logo",

    // PartnersCarousel
    partnersList: "Salons partenaires de Rezervy",
    partnersPrev: "Salons précédents",
    partnersNext: "Salons suivants",

    // FavButton
    favIn: "Dans vos favoris",
    favAdd: "Ajouter aux favoris",
    favRemove: "Retirer des favoris",
    favAddNamed: "Ajouter {name} aux favoris",
    favRemoveNamed: "Retirer {name} des favoris",

    // VerifiedBadge
    verified: "Vérifié par Rezervy",
    verifiedTitle: "Ce salon a été vérifié par l’équipe Rezervy",

    // ContactCard
    ccTitle: "Une autre question ?",
    ccSub: "Notre équipe vous répond au plus vite.",
    ccSent: "Message envoyé !",
    ccThanks: "Merci, nous vous recontactons très vite.",
    ccThanksNamed: "Merci {name}, nous vous recontactons très vite.",
    ccRef: "Votre référence :",
    ccName: "Votre nom",
    ccEmail: "Votre e-mail",
    ccMessage: "Votre message",
    ccMessagePh: "Votre message…",
    ccFailed: "Envoi impossible — réessayez dans un instant.",
    ccSending: "Envoi…",
    ccSend: "Envoyer le message",
    ccPrivacy: "Votre message et votre adresse servent uniquement à vous répondre.",
    ccYourData: "Vos données",
    ccWriteTo: "Écrire à {email}",
    ccCall: "Appeler le {phone}",

    // NewsletterModal
    nlClose: "Fermer",
    nlArtLine: "La beauté en Tunisie, dans votre boîte mail.",
    nlKicker: "Newsletter Rezervy",
    nlWelcome: "Bienvenue parmi nous !",
    nlStay: "Restez au courant",
    nlDoneText: "Votre inscription est enregistrée. À très vite dans votre boîte mail.",
    nlIntro: "Recevez de temps en temps le meilleur de Rezervy :",
    nlPerk1: "Les nouveaux salons près de chez vous",
    nlPerk2: "Nos conseils et tendances beauté",
    nlPerk3: "Les nouveautés de Rezervy",
    nlContinue: "Continuer la visite",
    nlFineBefore: "Pas de spam, désinscription en un clic. Voir notre",
    nlPolicy: "politique de confidentialité",
    nlFineAfter: ".",
    nlNoThanks: "Non merci",

    // NavigationLoader
    loading: "Chargement…",

    // lib/plans.js
    planPrice: "{price} {currency}/{period}",
    planFrom: "dès {price}",
    periodMonth: "mois",
    periodYear: "an",
    currencyTnd: "TND",
  },

  en: {
    cardTitle: "{name} — {kind}, {city}",
    cardPhoto: "Photo — {name}",
    cardPhotoAlt: "{name} — salon photo",
    cardLogoAlt: "{name} — logo",

    partnersList: "Rezervy partner salons",
    partnersPrev: "Previous salons",
    partnersNext: "Next salons",

    favIn: "In your favourites",
    favAdd: "Add to favourites",
    favRemove: "Remove from favourites",
    favAddNamed: "Add {name} to favourites",
    favRemoveNamed: "Remove {name} from favourites",

    verified: "Verified by Rezervy",
    verifiedTitle: "This salon has been verified by the Rezervy team",

    ccTitle: "Another question?",
    ccSub: "Our team will get back to you as soon as possible.",
    ccSent: "Message sent!",
    ccThanks: "Thank you, we will be in touch very soon.",
    ccThanksNamed: "Thank you {name}, we will be in touch very soon.",
    ccRef: "Your reference:",
    ccName: "Your name",
    ccEmail: "Your e-mail",
    ccMessage: "Your message",
    ccMessagePh: "Your message…",
    ccFailed: "Could not send — please try again in a moment.",
    ccSending: "Sending…",
    ccSend: "Send message",
    ccPrivacy: "Your message and address are used only to reply to you.",
    ccYourData: "Your data",
    ccWriteTo: "Write to {email}",
    ccCall: "Call {phone}",

    nlClose: "Close",
    nlArtLine: "Beauty in Tunisia, straight to your inbox.",
    nlKicker: "Rezervy newsletter",
    nlWelcome: "Welcome aboard!",
    nlStay: "Stay in the loop",
    nlDoneText: "You are signed up. See you soon in your inbox.",
    nlIntro: "Get the best of Rezervy now and then:",
    nlPerk1: "New salons near you",
    nlPerk2: "Our beauty tips and trends",
    nlPerk3: "What's new at Rezervy",
    nlContinue: "Continue browsing",
    nlFineBefore: "No spam, unsubscribe in one click. See our",
    nlPolicy: "privacy policy",
    nlFineAfter: ".",
    nlNoThanks: "No thanks",

    loading: "Loading…",

    planPrice: "{price} {currency}/{period}",
    planFrom: "from {price}",
    periodMonth: "month",
    periodYear: "year",
    currencyTnd: "TND",
  },

  ar: {
    cardTitle: "{name} — {kind}، {city}",
    cardPhoto: "صورة — {name}",
    cardPhotoAlt: "{name} — صورة الصالون",
    cardLogoAlt: "{name} — الشعار",

    partnersList: "الصالونات الشريكة لـ Rezervy",
    partnersPrev: "الصالونات السابقة",
    partnersNext: "الصالونات التالية",

    favIn: "ضمن مفضلتك",
    favAdd: "أضف إلى المفضلة",
    favRemove: "إزالة من المفضلة",
    favAddNamed: "أضف {name} إلى المفضلة",
    favRemoveNamed: "إزالة {name} من المفضلة",

    verified: "موثّق من Rezervy",
    verifiedTitle: "تحقّق فريق Rezervy من هذا الصالون",

    ccTitle: "لديك سؤال آخر؟",
    ccSub: "سيردّ عليك فريقنا في أقرب وقت.",
    ccSent: "تم إرسال رسالتك!",
    ccThanks: "شكرًا لك، سنتواصل معك قريبًا جدًا.",
    ccThanksNamed: "شكرًا {name}، سنتواصل معك قريبًا جدًا.",
    ccRef: "رقمك المرجعي:",
    ccName: "اسمك",
    ccEmail: "بريدك الإلكتروني",
    ccMessage: "رسالتك",
    ccMessagePh: "رسالتك…",
    ccFailed: "تعذّر الإرسال — حاول مرة أخرى بعد قليل.",
    ccSending: "جارٍ الإرسال…",
    ccSend: "إرسال الرسالة",
    ccPrivacy: "نستخدم رسالتك وعنوانك فقط للرد عليك.",
    ccYourData: "بياناتك",
    ccWriteTo: "راسلنا على {email}",
    ccCall: "اتصل بالرقم {phone}",

    nlClose: "إغلاق",
    nlArtLine: "الجمال في تونس، في بريدك الإلكتروني.",
    nlKicker: "نشرة Rezervy",
    nlWelcome: "أهلًا بك معنا!",
    nlStay: "ابقَ على اطّلاع",
    nlDoneText: "تم تسجيل اشتراكك. نلقاك قريبًا في بريدك الإلكتروني.",
    nlIntro: "تصلك من حين لآخر أفضل ما في Rezervy:",
    nlPerk1: "الصالونات الجديدة بالقرب منك",
    nlPerk2: "نصائحنا وأحدث صيحات الجمال",
    nlPerk3: "مستجدات Rezervy",
    nlContinue: "متابعة التصفح",
    nlFineBefore: "دون إزعاج، وإلغاء الاشتراك بنقرة واحدة. اطّلع على",
    nlPolicy: "سياسة الخصوصية",
    nlFineAfter: ".",
    nlNoThanks: "لا، شكرًا",

    loading: "جارٍ التحميل…",

    planPrice: "{price} {currency}/{period}",
    planFrom: "ابتداءً من {price}",
    periodMonth: "شهر",
    periodYear: "سنة",
    currencyTnd: "د.ت",
  },
}

export default cards
