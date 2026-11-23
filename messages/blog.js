/**
 * The blog: list page and article page (app/[locale]/blog). The articles
 * themselves come from lib/blog.js, already in the page's language when they
 * were translated (French otherwise). See lib/i18n.js for the format.
 */

const arMinutes = (n) => {
  if (n === 1) return "دقيقة واحدة"
  if (n === 2) return "دقيقتان"
  if (n >= 3 && n <= 10) return `${n} دقائق`
  return `${n} دقيقة`
}

const blog = {
  fr: {
    metaTitle: "Le Blog Rezervy : Conseils Beauté, Coiffure et Bien-être en Tunisie",
    metaDescription: "Découvrez les meilleurs conseils beauté, guides coiffure et tendances bien-être sur le blog Rezervy. Votre source d'inspiration en Tunisie.",
    breadcrumb: "Fil d’Ariane",
    home: "Accueil",
    blog: "Blog",
    title: "Le blog beauté",
    intro: "Conseils, tendances et guides pratiques autour de la coiffure, du barbier, de l'onglerie et du spa — par nos expert·e·s partenaires.",
    empty: "Aucun article pour le moment — revenez bientôt.",
    readLong: "{n} min de lecture",
    readShort: "{n} min",
    articleTitle: "{title} | Blog Rezervy",
    defaultAuthor: "Equipe Rezervy",
    onlyFrench: "Cet article n’est disponible qu’en français pour le moment.",
    ctaTitle: "Envie de passer à l'action ?",
    ctaText: "Réservez un salon de {cat} près de chez vous, en ligne, en quelques clics.",
    ctaButton: "Voir les salons",
    readAlso: "À lire aussi",
  },

  en: {
    metaTitle: "The Rezervy Blog: Beauty, Hair and Wellbeing Tips in Tunisia",
    metaDescription: "The best beauty tips, hair guides and wellbeing trends on the Rezervy blog. Your source of inspiration in Tunisia.",
    breadcrumb: "Breadcrumb",
    home: "Home",
    blog: "Blog",
    title: "The beauty blog",
    intro: "Tips, trends and practical guides on hairdressing, barbering, nails and spa — from our partner experts.",
    empty: "No articles yet — come back soon.",
    readLong: "{n} min read",
    readShort: "{n} min",
    articleTitle: "{title} | Rezervy Blog",
    defaultAuthor: "Rezervy Team",
    onlyFrench: "This article is only available in French for now.",
    ctaTitle: "Ready to take the plunge?",
    ctaText: "Book a {cat} salon near you, online, in just a few clicks.",
    ctaButton: "See the salons",
    readAlso: "You might also like",
  },

  ar: {
    metaTitle: "مدوّنة Rezervy: نصائح التجميل وتصفيف الشعر والعناية في تونس",
    metaDescription: "أفضل نصائح التجميل وأدلّة تصفيف الشعر وأحدث صيحات العناية على مدوّنة Rezervy. مصدر إلهامك في تونس.",
    breadcrumb: "مسار التنقّل",
    home: "الرئيسية",
    blog: "المدوّنة",
    title: "مدوّنة الجمال",
    intro: "نصائح وصيحات وأدلّة عملية حول تصفيف الشعر والحلاقة والأظافر والسبا — يكتبها خبراؤنا من الصالونات الشريكة.",
    empty: "لا توجد مقالات حاليًا — عودوا قريبًا.",
    readLong: ({ n }) => `قراءة في ${arMinutes(Number(n))}`,
    readShort: ({ n }) => arMinutes(Number(n)),
    articleTitle: "{title} | مدوّنة Rezervy",
    defaultAuthor: "فريق Rezervy",
    onlyFrench: "هذا المقال متوفّر بالفرنسية فقط حاليًا.",
    ctaTitle: "هل أنت مستعدّ للخطوة التالية؟",
    ctaText: "احجز في صالون {cat} قريب منك، عبر الإنترنت وببضع نقرات.",
    ctaButton: "عرض الصالونات",
    readAlso: "اقرأ أيضًا",
  },
}

export default blog
