/** The business solutions page (/solutions-entreprises) — InfoPage. `sections` takes { email, phone, hours }. */
const business = {
  fr: {
    metaTitle: "Solutions bien-être entreprises | Rezervy",
    metaDesc: "Offrez à vos salariés des avantages beauté et bien-être partout en Tunisie : soins offerts, journées détente, accès aux salons partenaires. Parlons-en.",
    title: "Solutions beauté et bien-être pour les entreprises en Tunisie",
    crumb: "Solutions entreprises",
    subtitle: "Et si prendre soin de vos équipes devenait aussi simple que de réserver un rendez-vous ?",
    sections: ({ email, phone, hours }) => [
      {
        h: "Pourquoi investir dans le bien-être au travail",
        p: [
          "Une équipe qui se sent reconnue est plus motivée, plus fidèle et plus sereine. Un soin capillaire, un massage ou un moment au hammam est une attention concrète, que chacun apprécie — bien plus marquante qu’une prime vite oubliée.",
        ],
        list: [
          "Renforcer la motivation et l’engagement au quotidien",
          "Réduire le stress et prévenir l’épuisement",
          "Fidéliser vos talents et soigner votre marque employeur",
          "Récompenser concrètement les réussites individuelles ou collectives",
        ],
      },
      {
        h: "Ce que nous construisons avec vous",
        p: [
          "Rezervy réunit des salons de coiffure, barbiers, instituts, ongleries, spas et hammams dans toute la Tunisie. Pour une entreprise, nous montons une offre sur mesure avec ces salons partenaires :",
        ],
        list: [
          "Soins offerts : vos collaborateurs réservent un soin dans les salons convenus, aux conditions négociées pour votre entreprise.",
          "Journées et ateliers bien-être : massages, soins ou mises en beauté organisés pour une équipe, dans un salon ou sur site, avec nos partenaires.",
          "Récompenses et événements : fin d’année, fête des mères, départs, réussites d’équipe — une attention bien-être plutôt qu’un objet.",
          "Plusieurs villes : des salons partenaires dans les principales villes du pays, pour que chaque collaborateur en profite près de chez lui.",
        ],
      },
      {
        h: "Comment ça se passe",
        ordered: true,
        list: [
          "Vous nous décrivez votre besoin : effectif, villes, occasion et budget.",
          "Nous vous proposons une formule avec les salons partenaires adaptés.",
          "Vos collaborateurs profitent de leurs soins ; vous gardez un interlocuteur unique chez Rezervy.",
        ],
        p: [
          "La carte cadeau Rezervy, qui permettra d’offrir un montant ou une prestation à dépenser librement dans un salon partenaire, arrive bientôt ; elle complétera ces formules.",
        ],
      },
      {
        h: "Pour toutes les tailles d’entreprise",
        p: [
          "De la petite équipe à la grande entreprise, la formule s’adapte à votre effectif et à votre budget. Les prestations sont réglées selon les conditions convenues ensemble ; rien n’est engagé avant votre accord.",
        ],
      },
      {
        h: "Parlons de votre projet",
        p: [`Écrivez-nous à ${email} ou appelez le ${phone} (${hours}) : nous revenons vers vous avec une proposition.`],
      },
    ],
    faq: [
      ["Faut-il un nombre minimum de collaborateurs ?", "Non : nous construisons l’offre à partir de votre besoin, pour une petite équipe comme pour une grande entreprise."],
      ["Mes collaborateurs choisissent-ils leur salon ?", "Oui, parmi les salons partenaires retenus pour votre formule, dans leur ville."],
      ["Les cartes cadeaux sont-elles disponibles ?", "Pas encore : la carte cadeau Rezervy arrive bientôt. En attendant, nous organisons les soins offerts directement avec nos salons partenaires."],
    ],
    cta1: "Demander une proposition",
    cta2: "Voir les salons",
  },
  en: {
    metaTitle: "Corporate Wellbeing Solutions | Rezervy",
    metaDesc: "Give your employees beauty and wellbeing perks all over Tunisia: treatments on the company, relaxation days, access to partner salons. Let’s talk.",
    title: "Beauty and wellbeing solutions for companies in Tunisia",
    crumb: "Business solutions",
    subtitle: "What if looking after your teams became as simple as booking an appointment?",
    sections: ({ email, phone, hours }) => [
      {
        h: "Why invest in wellbeing at work",
        p: [
          "A team that feels valued is more motivated, more loyal and calmer. A hair treatment, a massage or time at the hammam is a tangible gesture everyone appreciates — far more memorable than a bonus that is soon forgotten.",
        ],
        list: [
          "Boost day-to-day motivation and engagement",
          "Reduce stress and prevent burnout",
          "Retain your talent and strengthen your employer brand",
          "Reward individual and team successes in a tangible way",
        ],
      },
      {
        h: "What we build with you",
        p: [
          "Rezervy brings together hair salons, barbers, beauty institutes, nail bars, spas and hammams all over Tunisia. For a company, we put together a tailor-made offer with these partner salons:",
        ],
        list: [
          "Treatments on the company: your staff book a treatment at the agreed salons, on terms negotiated for your company.",
          "Wellbeing days and workshops: massages, treatments or makeovers organised for a team, at a salon or on site, with our partners.",
          "Rewards and events: year end, Mother’s Day, leaving dos, team successes — a wellbeing treat rather than an object.",
          "Several cities: partner salons in the country’s main cities, so every employee can enjoy it close to home.",
        ],
      },
      {
        h: "How it works",
        ordered: true,
        list: [
          "You tell us what you need: headcount, cities, occasion and budget.",
          "We propose a package with suitable partner salons.",
          "Your staff enjoy their treatments; you keep a single point of contact at Rezervy.",
        ],
        p: [
          "The Rezervy gift card, which will let you give an amount or a treatment to spend freely at a partner salon, is coming soon; it will complement these packages.",
        ],
      },
      {
        h: "For companies of every size",
        p: [
          "From a small team to a large company, the package adapts to your headcount and your budget. Treatments are paid under the terms we agree together; nothing is committed before you say yes.",
        ],
      },
      {
        h: "Let’s talk about your project",
        p: [`Write to us at ${email} or call ${phone} (${hours}): we will come back to you with a proposal.`],
      },
    ],
    faq: [
      ["Is there a minimum number of employees?", "No: we build the offer around your needs, for a small team as well as a large company."],
      ["Do my employees choose their salon?", "Yes, from the partner salons selected for your package, in their city."],
      ["Are gift cards available?", "Not yet: the Rezervy gift card is coming soon. In the meantime, we arrange treatments on the company directly with our partner salons."],
    ],
    cta1: "Request a proposal",
    cta2: "See the salons",
  },
  ar: {
    metaTitle: "حلول العافية للشركات | Rezervy",
    metaDesc: "امنح موظفيك مزايا في الجمال والعافية في كامل أنحاء تونس: خدمات مُهداة، أيام استرخاء، ونفاذ إلى الصالونات الشريكة. لنتحدّث.",
    title: "حلول الجمال والعافية للشركات في تونس",
    crumb: "حلول للشركات",
    subtitle: "ماذا لو أصبح الاهتمام بفريقك بسهولة حجز موعد؟",
    sections: ({ email, phone, hours }) => [
      {
        h: "لماذا تستثمر في العافية في مكان العمل",
        p: [
          "الفريق الذي يشعر بالتقدير أكثر حماسًا ووفاءً وهدوءًا. جلسة عناية بالشعر أو تدليك أو لحظة في الحمّام لفتة ملموسة يقدّرها الجميع — وأبقى أثرًا من منحة سرعان ما تُنسى.",
        ],
        list: [
          "تعزيز الحماس والالتزام في العمل اليومي",
          "التخفيف من الضغط والوقاية من الإرهاق",
          "الحفاظ على الكفاءات وتحسين صورتك كمشغّل",
          "مكافأة النجاحات الفردية والجماعية بشكل ملموس",
        ],
      },
      {
        h: "ما نبنيه معك",
        p: [
          "تجمع Rezervy صالونات الحلاقة والتجميل ومعاهد العناية ومحلات الأظافر والسبا والحمّامات في كامل أنحاء تونس. ونُعدّ للشركات عرضًا مخصّصًا مع هذه الصالونات الشريكة:",
        ],
        list: [
          "خدمات مُهداة: يحجز موظفوك خدمة في الصالونات المتفق عليها، وفق شروط تفاوضنا عليها لشركتك.",
          "أيام وورشات للعافية: تدليك أو علاجات أو تزيين يُنظَّم لفريق، في صالون أو في مقر الشركة، مع شركائنا.",
          "مكافآت ومناسبات: نهاية السنة، عيد الأم، توديع زميل، نجاحات الفريق — لفتة للعافية بدل هدية مادية.",
          "عدة مدن: صالونات شريكة في أهم مدن البلاد، ليستفيد كل موظف بالقرب من مسكنه.",
        ],
      },
      {
        h: "كيف تسير الأمور",
        ordered: true,
        list: [
          "تصف لنا حاجتك: عدد الموظفين، المدن، المناسبة والميزانية.",
          "نقترح عليك صيغة مع الصالونات الشريكة المناسبة.",
          "يستمتع موظفوك بخدماتهم، ويبقى لك محاور واحد في Rezervy.",
        ],
        p: [
          "بطاقة هدية Rezervy، التي ستتيح إهداء مبلغ أو خدمة تُصرف بحرية في صالون شريك، قادمة قريبًا؛ وستكمّل هذه الصيغ.",
        ],
      },
      {
        h: "لكل أحجام الشركات",
        p: [
          "من الفريق الصغير إلى الشركة الكبيرة، تتكيّف الصيغة مع عدد موظفيك وميزانيتك. تُدفع الخدمات وفق الشروط التي نتفق عليها معًا، ولا يُلتزم بشيء قبل موافقتك.",
        ],
      },
      {
        h: "لنتحدّث عن مشروعك",
        p: [`راسلنا على ${email} أو اتصل بنا على الرقم ⁦${phone}⁩ (${hours}): سنعود إليك بمقترح.`],
      },
    ],
    faq: [
      ["هل يُشترط حدّ أدنى من الموظفين؟", "لا: نبني العرض انطلاقًا من حاجتك، لفريق صغير كما لشركة كبيرة."],
      ["هل يختار موظفيّ صالونهم؟", "نعم، من بين الصالونات الشريكة المعتمدة في صيغتك، في مدينتهم."],
      ["هل بطاقات الهدايا متاحة؟", "ليس بعد: بطاقة هدية Rezervy قادمة قريبًا. وفي انتظار ذلك، ننظّم الخدمات المُهداة مباشرة مع صالوناتنا الشريكة."],
    ],
    cta1: "اطلب مقترحًا",
    cta2: "عرض الصالونات",
  },
}

export default business
