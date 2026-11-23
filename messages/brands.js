/** The brand partnerships page (/collaboration-marques) — InfoPage. `sections` takes { email, phone }. */
const brands = {
  fr: {
    metaTitle: "Partenariats marques beauté | Rezervy",
    metaDesc: "Marques de cosmétiques et de beauté, collaborez avec Rezervy pour gagner en visibilité auprès d'une audience tunisienne engagée. Nos formats de partenariat.",
    title: "Collaboration avec les marques beauté en Tunisie",
    crumb: "Collaboration marques",
    subtitle: "Marques de cosmétiques, de soins et d’équipement : rencontrez les salons et les clientes là où se décident les soins beauté.",
    sections: ({ email, phone }) => [
      {
        h: "Pourquoi collaborer avec Rezervy",
        p: [
          "Rezervy relie les clientes aux salons de coiffure, barbiers, instituts, ongleries, spas et hammams de Tunisie. Pour une marque, c’est une présence au moment précis où l’on choisit un soin — et auprès des professionnels qui utilisent et recommandent les produits au quotidien.",
          "Marque locale en croissance ou acteur international qui s’implante en Tunisie, nous construisons avec vous un partenariat adapté à vos objectifs et à votre budget.",
        ],
      },
      {
        h: "Les opportunités",
        list: [
          "Visibilité auprès d’une audience intéressée par la beauté et le bien-être, sur le site et dans nos communications.",
          "Présence de vos produits dans les salons partenaires : recommandation, échantillons, mise en situation.",
          "Contenus éditoriaux et conseils sur le blog Rezervy, associant votre expertise produit à nos guides beauté.",
          "Opérations saisonnières : fête des mères, Aïd, été, mariages.",
        ],
      },
      {
        h: "Les formats de partenariat",
        p: ["Plusieurs formats se combinent ; nous vous aidons à choisir les plus pertinents :"],
        list: [
          "Partenariat de contenu : articles, tutoriels et conseils d’experts",
          "Présence en salon : kits de découverte et supports de présentation chez nos partenaires",
          "Campagne co-marketing autour d’un lancement ou d’une gamme",
          "Sponsoring d’événements beauté et bien-être",
        ],
      },
      {
        h: "Comment se déroule un partenariat",
        ordered: true,
        list: [
          "Un premier échange sur vos objectifs : notoriété, lancement, essai produit.",
          "Une proposition de formats, de calendrier et de budget.",
          "La mise en œuvre avec notre équipe et les salons concernés.",
          "Un bilan partagé : ce qui a été diffusé, auprès de qui, avec quels retours.",
        ],
      },
      {
        h: "Contact",
        p: [`Présentez-nous votre marque à ${email} ou au ${phone} : nous revenons vers vous rapidement.`],
      },
    ],
    cta1: "Nous contacter",
    cta2: "Voir le blog",
  },
  en: {
    metaTitle: "Beauty Brand Partnerships | Rezervy",
    metaDesc: "Cosmetics and beauty brands: partner with Rezervy to gain visibility with an engaged Tunisian audience. Discover our partnership formats.",
    title: "Partnering with beauty brands in Tunisia",
    crumb: "Brand partnerships",
    subtitle: "Cosmetics, skincare and equipment brands: meet salons and customers where beauty decisions are made.",
    sections: ({ email, phone }) => [
      {
        h: "Why partner with Rezervy",
        p: [
          "Rezervy connects customers with Tunisia’s hair salons, barbers, beauty institutes, nail bars, spas and hammams. For a brand, that means being present at the very moment someone chooses a treatment — and alongside the professionals who use and recommend products every day.",
          "Whether you are a growing local brand or an international player setting up in Tunisia, we build a partnership with you that fits your goals and your budget.",
        ],
      },
      {
        h: "The opportunities",
        list: [
          "Visibility with an audience interested in beauty and wellbeing, on the site and in our communications.",
          "Your products in our partner salons: recommendations, samples, live demonstrations.",
          "Editorial content and tips on the Rezervy blog, pairing your product expertise with our beauty guides.",
          "Seasonal campaigns: Mother’s Day, Eid, summer, weddings.",
        ],
      },
      {
        h: "Partnership formats",
        p: ["Several formats can be combined; we help you choose the most relevant:"],
        list: [
          "Content partnership: articles, tutorials and expert advice",
          "In-salon presence: discovery kits and display material at our partners",
          "Co-marketing campaign around a launch or a product range",
          "Sponsorship of beauty and wellbeing events",
        ],
      },
      {
        h: "How a partnership unfolds",
        ordered: true,
        list: [
          "A first conversation about your goals: awareness, a launch, product trials.",
          "A proposal of formats, timeline and budget.",
          "Delivery with our team and the salons involved.",
          "A shared review: what was published, to whom, and with what response.",
        ],
      },
      {
        h: "Contact",
        p: [`Tell us about your brand at ${email} or on ${phone}: we will get back to you quickly.`],
      },
    ],
    cta1: "Contact us",
    cta2: "Visit the blog",
  },
  ar: {
    metaTitle: "شراكات مع علامات التجميل | Rezervy",
    metaDesc: "علامات مستحضرات التجميل والعناية: تعاونوا مع Rezervy لتعزيز حضوركم لدى جمهور تونسي مهتم. اكتشفوا صيغ الشراكة لدينا.",
    title: "التعاون مع علامات التجميل في تونس",
    crumb: "التعاون مع العلامات التجارية",
    subtitle: "علامات مستحضرات التجميل والعناية والمعدات: التقوا بالصالونات والزبائن حيث تُتخذ قرارات العناية بالجمال.",
    sections: ({ email, phone }) => [
      {
        h: "لماذا التعاون مع Rezervy",
        p: [
          "تربط Rezervy الزبائن بصالونات الحلاقة والتجميل ومعاهد العناية ومحلات الأظافر والسبا والحمّامات في تونس. بالنسبة لعلامة تجارية، يعني ذلك الحضور في اللحظة التي يُختار فيها العلاج — وإلى جانب المحترفين الذين يستعملون المنتجات ويوصون بها كل يوم.",
          "سواء كنتم علامة محلية في طور النمو أو فاعلًا دوليًا يستقر في تونس، نبني معكم شراكة تناسب أهدافكم وميزانيتكم.",
        ],
      },
      {
        h: "الفرص",
        list: [
          "حضور لدى جمهور مهتم بالجمال والعافية، على الموقع وفي اتصالاتنا.",
          "حضور منتجاتكم في الصالونات الشريكة: توصيات وعيّنات وتجارب مباشرة.",
          "محتوى تحريري ونصائح على مدونة Rezervy، يجمع بين خبرتكم في المنتج وأدلّتنا للجمال.",
          "حملات موسمية: عيد الأم، العيد، الصيف، الأعراس.",
        ],
      },
      {
        h: "صيغ الشراكة",
        p: ["يمكن الجمع بين عدة صيغ، ونساعدكم على اختيار الأنسب منها:"],
        list: [
          "شراكة في المحتوى: مقالات ودروس ونصائح الخبراء",
          "حضور في الصالونات: مجموعات تعريفية ووسائل عرض لدى شركائنا",
          "حملة تسويق مشترك حول إطلاق منتج أو مجموعة",
          "رعاية فعاليات الجمال والعافية",
        ],
      },
      {
        h: "كيف تسير الشراكة",
        ordered: true,
        list: [
          "لقاء أول حول أهدافكم: التعريف بالعلامة، إطلاق منتج، تجربة منتج.",
          "مقترح للصيغ والجدول الزمني والميزانية.",
          "التنفيذ مع فريقنا والصالونات المعنية.",
          "تقييم مشترك: ما تمّ نشره، ولمن، وما كانت النتائج.",
        ],
      },
      {
        h: "التواصل",
        p: [`عرّفونا بعلامتكم عبر ${email} أو على الرقم ⁦${phone}⁩: سنعود إليكم بسرعة.`],
      },
    ],
    cta1: "اتصل بنا",
    cta2: "تصفّح المدونة",
  },
}

export default brands
