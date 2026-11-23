/**
 * The application guidelines page (/referentiel-candidature) — InfoPage.
 * `sections` takes { price, trial, docs }: the two optional sentences built from
 * `priceSentence` / `trialSentence` (or "") and the rendered `docsNote` paragraph.
 */
const arDays = (n) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يومًا`)

const referential = {
  fr: {
    metaTitle: "Référentiel de candidature salon | Rezervy",
    metaDesc: "Découvrez les critères, pièces à fournir et étapes pour rejoindre Rezervy en tant que salon beauté partenaire en Tunisie. Candidatez sereinement.",
    title: "Référentiel de candidature : devenir salon partenaire Rezervy",
    crumb: "Référentiel de candidature",
    subtitle: "Qui peut rejoindre Rezervy, ce que nous vérifions, et les étapes jusqu’à la mise en ligne de votre salon.",
    trialSentence: ({ n }) => ` Un essai gratuit de ${n} jours peut vous être proposé à l’activation.`,
    priceSentence: " Les offres Rezervy Pro démarrent {from}.",
    docsNote:
      "Lors de l’appel de vérification, notre équipe peut vous demander un justificatif d’activité (patente, registre) ou une pièce d’identité du gérant. Vous compléterez ensuite vous-même, depuis Rezervy Pro, ce que verront les clientes : photos, prestations et tarifs, équipe, horaires et emplacement.",
    sections: ({ price, trial, docs }) => [
      {
        h: "Qui peut candidater ?",
        p: [
          "Rezervy s’adresse aux établissements de beauté et de bien-être qui exercent légalement en Tunisie et reçoivent leurs clients dans un lieu identifiable — salon installé de longue date ou tout juste ouvert.",
        ],
        list: [
          "Salons de coiffure (femme, homme, mixte)",
          "Barbiers",
          "Instituts d’esthétique et de soins du visage et du corps",
          "Ongleries (manucure, pédicure, pose de gel, nail art)",
          "Spas, hammams et centres de massage",
        ],
      },
      {
        h: "Les critères de qualité attendus",
        p: [
          "Chaque salon contribue à la confiance des clientes envers tout le réseau. Avant d’activer un compte, nous nous assurons que l’établissement répond à un socle commun :",
        ],
        list: [
          "Une activité déclarée et autorisée",
          "Un local qui accueille le public, propre et conforme aux règles d’hygiène",
          "Des prestations réalisées par un personnel qualifié",
          "Des tarifs clairs, en dinars tunisiens (TND), identiques en ligne et au salon",
          "Un agenda tenu à jour, pour ne proposer que des créneaux réellement libres",
          "L’engagement d’honorer les rendez-vous confirmés et de prévenir la cliente en cas d’imprévu",
        ],
      },
      {
        h: "Les informations à fournir",
        p: ["La demande tient en deux étapes de quelques champs ; aucun document n’est exigé pour l’envoyer."],
        list: [
          "Vous : nom complet, e-mail et téléphone du gérant ou de la gérante",
          "Votre salon : nom, activité principale, ville (et adresse si vous le souhaitez)",
        ],
        node: docs,
      },
      {
        h: "Les étapes jusqu’à la mise en ligne",
        ordered: true,
        list: [
          "Vous envoyez votre demande en ligne (quelques minutes).",
          "Notre équipe vérifie le salon et vous contacte par téléphone.",
          "Votre compte Rezervy Pro est activé : vous recevez vos identifiants par e-mail.",
          "Vous complétez votre fiche : activité, ville, téléphone, emplacement sur la carte, au moins une prestation, un membre de l’équipe et vos horaires.",
          "Dès que ces sept points sont remplis, votre salon est publié automatiquement sur Rezervy — sans autre validation à attendre.",
        ],
      },
      {
        h: "Notre engagement commun",
        p: [
          "Vous vous engagez à offrir le service présenté sur votre fiche ; Rezervy s’engage à rendre votre salon visible auprès des clientes qui réservent en ligne dans votre ville, et vous donne les outils pour gérer agenda, équipe, clients et encaissements." +
            price +
            trial,
          "Les avis sont laissés uniquement par des clientes venues au rendez-vous : ils vous aident à progresser et rassurent les nouvelles clientes.",
        ],
      },
    ],
    faq: [
      ["Combien de temps prend la validation ?", "Nous traitons les demandes au fil de l’eau et vous appelons pour vérifier le salon. Une fois le compte activé, votre mise en ligne ne dépend que de vous : elle est automatique dès que votre fiche est complète."],
      ["Faut-il un équipement particulier ?", "Non : Rezervy Pro fonctionne dans un navigateur (ordinateur, tablette) et dans l’application mobile pour toute l’équipe."],
      ["Les clientes paient-elles en ligne ?", "Non. Les clientes règlent au salon, le jour du rendez-vous ; vous pouvez enregistrer une avance si vous en demandez une."],
    ],
    cta1: "Déposer ma candidature",
    cta2: "Découvrir Rezervy Pro",
  },
  en: {
    metaTitle: "Salon Application Guidelines | Rezervy",
    metaDesc: "The criteria, information required and steps to join Rezervy as a partner beauty salon in Tunisia. Apply with confidence.",
    title: "Application guidelines: becoming a Rezervy partner salon",
    crumb: "Application guidelines",
    subtitle: "Who can join Rezervy, what we check, and the steps until your salon goes live.",
    trialSentence: ({ n }) => ` A ${n}-day free trial may be offered when your account is activated.`,
    priceSentence: " Rezervy Pro plans start {from}.",
    docsNote:
      "During the verification call, our team may ask you for proof of business (trading licence, company register) or the manager’s ID. You then fill in yourself, from Rezervy Pro, what customers will see: photos, services and prices, team, opening hours and location.",
    sections: ({ price, trial, docs }) => [
      {
        h: "Who can apply?",
        p: [
          "Rezervy is for beauty and wellbeing businesses that operate legally in Tunisia and welcome their clients at an identifiable address — whether long established or just opened.",
        ],
        list: [
          "Hair salons (women, men, unisex)",
          "Barbers",
          "Beauty institutes, facial and body care",
          "Nail bars (manicure, pedicure, gel, nail art)",
          "Spas, hammams and massage centres",
        ],
      },
      {
        h: "The quality standards we expect",
        p: [
          "Every salon contributes to customers’ trust in the whole network. Before activating an account, we make sure the business meets a common baseline:",
        ],
        list: [
          "A registered, authorised business",
          "Premises open to the public, clean and compliant with hygiene rules",
          "Services carried out by qualified staff",
          "Clear prices, in Tunisian dinars (TND), the same online and at the salon",
          "An up-to-date diary, so that only genuinely free time slots are offered",
          "A commitment to honour confirmed appointments and to warn the customer if something comes up",
        ],
      },
      {
        h: "The information to provide",
        p: ["The application takes two short steps; no documents are needed to send it."],
        list: [
          "You: full name, e-mail and phone number of the manager",
          "Your salon: name, main activity, city (and address if you wish)",
        ],
        node: docs,
      },
      {
        h: "The steps until you go live",
        ordered: true,
        list: [
          "You send your application online (a few minutes).",
          "Our team checks the salon and calls you.",
          "Your Rezervy Pro account is activated: you receive your login details by e-mail.",
          "You complete your listing: activity, city, phone, location on the map, at least one service, one team member and your opening hours.",
          "As soon as these seven points are filled in, your salon is published on Rezervy automatically — no further approval to wait for.",
        ],
      },
      {
        h: "Our shared commitment",
        p: [
          "You commit to providing the service shown on your listing; Rezervy commits to making your salon visible to customers booking online in your city, and gives you the tools to manage your diary, team, clients and payments." +
            price +
            trial,
          "Reviews are left only by customers who came to their appointment: they help you improve and reassure new customers.",
        ],
      },
    ],
    faq: [
      ["How long does approval take?", "We handle applications as they come in and call you to check the salon. Once your account is activated, going live is up to you: it happens automatically as soon as your listing is complete."],
      ["Do I need any special equipment?", "No: Rezervy Pro works in a web browser (computer, tablet) and in the mobile app for the whole team."],
      ["Do customers pay online?", "No. Customers pay at the salon on the day of the appointment; you can record a deposit if you ask for one."],
    ],
    cta1: "Submit my application",
    cta2: "Discover Rezervy Pro",
  },
  ar: {
    metaTitle: "دليل ترشح الصالونات | Rezervy",
    metaDesc: "تعرّف على المعايير والمعلومات المطلوبة ومراحل الانضمام إلى Rezervy كصالون تجميل شريك في تونس. ترشّح بكل ثقة.",
    title: "دليل الترشح: كيف تصبح صالونًا شريكًا في Rezervy",
    crumb: "دليل الترشح",
    subtitle: "من يمكنه الانضمام إلى Rezervy، وما الذي نتحقق منه، والمراحل حتى ظهور صالونك على الموقع.",
    trialSentence: ({ n }) => ` قد تُقترح عليك فترة تجربة مجانية لمدة ${arDays(n)} عند تفعيل الحساب.`,
    priceSentence: " عروض Rezervy Pro متاحة {from}.",
    docsNote:
      "خلال مكالمة التحقق، قد يطلب منك فريقنا وثيقة تثبت النشاط (الباتيندا أو السجل التجاري) أو بطاقة هوية المسيّر. بعد ذلك تُكمل بنفسك، من Rezervy Pro، ما سيراه الزبائن: الصور والخدمات والأسعار والفريق وأوقات العمل والموقع.",
    sections: ({ price, trial, docs }) => [
      {
        h: "من يمكنه الترشح؟",
        p: [
          "تتوجه Rezervy إلى مؤسسات التجميل والعافية التي تمارس نشاطها بصفة قانونية في تونس وتستقبل حرفاءها في مكان محدد — سواء كان الصالون قائمًا منذ سنوات أو افتُتح حديثًا.",
        ],
        list: [
          "صالونات الحلاقة والتصفيف (نسائية، رجالية، مختلطة)",
          "محلات الحلاقة الرجالية",
          "معاهد التجميل والعناية بالوجه والجسم",
          "محلات العناية بالأظافر (مانيكير، باديكير، جل، فن الأظافر)",
          "مراكز السبا والحمّامات والتدليك",
        ],
      },
      {
        h: "معايير الجودة المطلوبة",
        p: [
          "يساهم كل صالون في ثقة الزبائن بالشبكة بأكملها. قبل تفعيل أي حساب، نتأكد من أن المؤسسة تستوفي قاعدة مشتركة:",
        ],
        list: [
          "نشاط مصرّح به ومرخّص",
          "محل يستقبل العموم، نظيف ويحترم قواعد الصحة",
          "خدمات يقدّمها أعوان مؤهَّلون",
          "أسعار واضحة بالدينار التونسي (د.ت)، هي نفسها على الإنترنت وفي الصالون",
          "أجندة محدَّثة، لكي لا تُعرض إلا المواعيد الشاغرة فعلًا",
          "الالتزام باحترام المواعيد المؤكَّدة وإعلام الزبون عند أي طارئ",
        ],
      },
      {
        h: "المعلومات المطلوبة",
        p: ["يتمّ الطلب في مرحلتين من بضع خانات، ولا تُشترط أي وثيقة لإرساله."],
        list: [
          "أنت: الاسم الكامل والبريد الإلكتروني ورقم هاتف المسيّر أو المسيّرة",
          "صالونك: الاسم والنشاط الرئيسي والمدينة (والعنوان إن شئت)",
        ],
        node: docs,
      },
      {
        h: "المراحل حتى الظهور على الموقع",
        ordered: true,
        list: [
          "ترسل طلبك عبر الإنترنت (بضع دقائق).",
          "يتحقق فريقنا من الصالون ويتصل بك هاتفيًا.",
          "يُفعَّل حسابك في Rezervy Pro: تصلك بيانات الدخول عبر البريد الإلكتروني.",
          "تُكمل بطاقة صالونك: النشاط والمدينة والهاتف والموقع على الخريطة، وخدمة واحدة على الأقل، وعضو من الفريق، وأوقات العمل.",
          "بمجرد استيفاء هذه النقاط السبع، يُنشر صالونك تلقائيًا على Rezervy — دون انتظار أي موافقة أخرى.",
        ],
      },
      {
        h: "التزامنا المشترك",
        p: [
          "تلتزم بتقديم الخدمة المعروضة في بطاقة صالونك، وتلتزم Rezervy بإبراز صالونك لدى الزبائن الذين يحجزون عبر الإنترنت في مدينتك، وتوفّر لك أدوات إدارة الأجندة والفريق والحرفاء والمداخيل." +
            price +
            trial,
          "لا يترك التقييمات إلا الزبائن الذين حضروا موعدهم: فهي تساعدك على التحسّن وتطمئن الزبائن الجدد.",
        ],
      },
    ],
    faq: [
      ["كم يستغرق قبول الطلب؟", "نعالج الطلبات أولًا بأول ونتصل بك للتحقق من الصالون. وبعد تفعيل الحساب، يتوقف ظهورك على الموقع عليك وحدك: يتمّ تلقائيًا بمجرد اكتمال بطاقة صالونك."],
      ["هل أحتاج إلى معدات خاصة؟", "لا: يعمل Rezervy Pro في المتصفح (حاسوب، لوحة رقمية) وفي التطبيق المحمول لكامل الفريق."],
      ["هل يدفع الزبائن عبر الإنترنت؟", "لا. يدفع الزبائن في الصالون يوم الموعد، ويمكنك تسجيل عربون إن طلبته."],
    ],
    cta1: "أرسل ترشّحي",
    cta2: "اكتشف Rezervy Pro",
  },
}

export default referential
