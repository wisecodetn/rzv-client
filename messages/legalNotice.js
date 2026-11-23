/**
 * Mentions légales (app/[locale]/mentions-legales). French is the
 * authoritative text; English and Arabic carry a notice saying so.
 * Company details (name, address, host…) come from lib/site.js untranslated.
 */
const legalNotice = {
  fr: {
    metaTitle: "Mentions légales | Rezervy",
    metaDescription: "Consultez les mentions légales de Rezervy : éditeur, hébergeur, propriété intellectuelle, données personnelles et droit applicable en Tunisie.",
    title: "Mentions légales",
    subtitle: "Informations légales relatives au site {host} et aux services Rezervy.",
    translationNotice: "",
    germany: "Allemagne",

    publisherH: "Éditeur du site",
    publisherP: "Le site {host} (ci-après « le Site ») et le service Rezervy sont édités par {name}.",
    publisher: "Éditeur : {v}",
    legalForm: "Forme juridique : {v}",
    taxId: "Matricule fiscal / RNE : {v}",
    capital: "Capital social : {v}",
    seat: "Siège : {v}",
    phone: "Téléphone : {v}",
    email: "E-mail : {v}",
    director: "Directeur·rice de la publication : {v}",

    hostH: "Hébergeur du site",
    hostP: "Le Site est hébergé par le prestataire ci-dessous, qui assure le stockage technique des contenus sans intervenir dans leur ligne éditoriale.",
    hostName: "Hébergeur : {v}",
    hostAddress: "Adresse : {v}",
    hostWebsite: "Site web : {v}",

    ipH: "Propriété intellectuelle",
    ip1: "La marque Rezervy, son logo, les textes, illustrations, photographies, la charte graphique, l’architecture du Site, ses bases de données et ses développements logiciels sont protégés par le droit de la propriété intellectuelle et appartiennent à l’éditeur, sauf mention contraire.",
    ip2: "Toute reproduction, représentation, modification ou diffusion, totale ou partielle, de ces éléments sans autorisation écrite préalable est interdite.",
    ip3: "Les noms, logos et photos des salons présentés sur le Site restent la propriété de leurs titulaires ; ils y figurent pour le seul service de mise en relation et de réservation proposé par Rezervy.",

    dataH: "Données personnelles",
    data1: "Rezervy traite les données nécessaires au service (nom, e-mail, téléphone, rendez-vous, avis) conformément à la législation tunisienne relative à la protection des données personnelles, notamment la loi organique n° 2004-63 du 27 juillet 2004.",
    data2: "Vous disposez d’un droit d’accès, de rectification, d’opposition et de suppression. Vous pouvez supprimer votre compte depuis votre espace, ou écrire à {email}.",
    detailBefore: "Le détail figure dans notre ",
    detailLink: "politique de confidentialité",
    detailAfter: ".",

    cookiesH: "Cookies",
    cookies: "Le Site utilise des cookies strictement nécessaires à son fonctionnement : votre connexion, la sécurité de votre compte et vos préférences d’affichage. Vous pouvez les gérer dans les réglages de votre navigateur ; les refuser peut empêcher la connexion à votre compte.",

    liabilityH: "Responsabilité",
    liability1: "Rezervy met en relation les clients et les salons partenaires pour la réservation de prestations de beauté et de bien-être. Les prestations sont réalisées sous la seule responsabilité des salons, qui restent responsables de leur qualité, de leurs tarifs, de leurs horaires et des informations qu’ils publient.",
    liability2: "Aucun paiement n’est encaissé en ligne par Rezervy : les prestations se règlent au salon, le jour du rendez-vous.",
    liability3: "L’éditeur veille à l’exactitude des informations publiées sans pouvoir garantir l’absence d’erreur ou d’interruption du service. Les liens vers des sites tiers n’engagent pas sa responsabilité quant à leur contenu.",

    lawH: "Droit applicable",
    law: "Le Site et les présentes mentions légales sont régis par le droit tunisien. À défaut de résolution amiable, tout litige relève des tribunaux tunisiens compétents.",

    contactH: "Contact",
    contact: "Pour toute question sur ces mentions légales ou sur le Site : {email} · {phone} ({hours}).",

    ctaTerms: "Conditions générales",
    ctaPrivacy: "Politique de confidentialité",
  },

  en: {
    metaTitle: "Legal notice | Rezervy",
    metaDescription: "Read Rezervy's legal notice: publisher, hosting provider, intellectual property, personal data and the law applicable in Tunisia.",
    title: "Legal notice",
    subtitle: "Legal information about the {host} website and the Rezervy services.",
    translationNotice: "This English translation is provided for convenience only. The French version of this legal notice is the authoritative text and prevails in the event of any discrepancy.",
    germany: "Germany",

    publisherH: "Website publisher",
    publisherP: "The {host} website (hereinafter “the Site”) and the Rezervy service are published by {name}.",
    publisher: "Publisher: {v}",
    legalForm: "Legal form: {v}",
    taxId: "Tax ID / RNE (national business register) number: {v}",
    capital: "Share capital: {v}",
    seat: "Registered office: {v}",
    phone: "Telephone: {v}",
    email: "E-mail: {v}",
    director: "Publication director: {v}",

    hostH: "Website hosting",
    hostP: "The Site is hosted by the provider below, which provides the technical storage of the content without any involvement in its editorial line.",
    hostName: "Hosting provider: {v}",
    hostAddress: "Address: {v}",
    hostWebsite: "Website: {v}",

    ipH: "Intellectual property",
    ip1: "The Rezervy brand, its logo, the texts, illustrations, photographs, visual identity, the structure of the Site, its databases and its software are protected by intellectual property law and belong to the publisher, unless stated otherwise.",
    ip2: "Any reproduction, representation, modification or distribution of these elements, in whole or in part, without prior written permission is prohibited.",
    ip3: "The names, logos and photos of the salons shown on the Site remain the property of their owners; they appear there solely for the connection and booking service offered by Rezervy.",

    dataH: "Personal data",
    data1: "Rezervy processes the data needed for the service (name, e-mail, telephone, appointments, reviews) in accordance with Tunisian legislation on the protection of personal data, in particular Organic Law No. 2004-63 of 27 July 2004 on the protection of personal data.",
    data2: "You have the right to access, rectify, object to and delete your data. You can delete your account from your personal area, or write to {email}.",
    detailBefore: "Full details are given in our ",
    detailLink: "privacy policy",
    detailAfter: ".",

    cookiesH: "Cookies",
    cookies: "The Site uses cookies that are strictly necessary for it to work: your login, the security of your account and your display preferences. You can manage them in your browser settings; refusing them may prevent you from logging in to your account.",

    liabilityH: "Liability",
    liability1: "Rezervy connects customers with partner salons for booking beauty and wellness services. Services are carried out under the sole responsibility of the salons, which remain responsible for their quality, their prices, their opening hours and the information they publish.",
    liability2: "Rezervy does not collect any payment online: services are paid for at the salon, on the day of the appointment.",
    liability3: "The publisher takes care to ensure that the information published is accurate but cannot guarantee that the service will be free of errors or interruptions. Links to third-party sites do not make the publisher responsible for their content.",

    lawH: "Governing law",
    law: "The Site and this legal notice are governed by Tunisian law. Failing an amicable settlement, any dispute falls within the jurisdiction of the competent Tunisian courts.",

    contactH: "Contact",
    contact: "For any question about this legal notice or the Site: {email} · {phone} ({hours}).",

    ctaTerms: "Terms and conditions",
    ctaPrivacy: "Privacy policy",
  },

  ar: {
    metaTitle: "البيانات القانونية | Rezervy",
    metaDescription: "اطّلع على البيانات القانونية لـ Rezervy: الناشر، ومزوّد الاستضافة، والملكية الفكرية، والمعطيات الشخصية، والقانون المنطبق في تونس.",
    title: "البيانات القانونية",
    subtitle: "معلومات قانونية تخصّ موقع {host} وخدمات Rezervy.",
    translationNotice: "هذه الترجمة العربية مقدَّمة للتيسير فقط. النص الفرنسي لهذه البيانات القانونية هو النص المرجعي، وهو الذي يُعتمد في حال وجود أي اختلاف.",
    germany: "ألمانيا",

    publisherH: "ناشر الموقع",
    publisherP: "يصدر موقع {host} (المشار إليه فيما يلي بـ«الموقع») وخدمة Rezervy عن {name}.",
    publisher: "الناشر: {v}",
    legalForm: "الشكل القانوني: {v}",
    taxId: "المعرّف الجبائي / السجل الوطني للمؤسسات: {v}",
    capital: "رأس المال: {v}",
    seat: "المقر: {v}",
    phone: "الهاتف: {v}",
    email: "البريد الإلكتروني: {v}",
    director: "مدير(ة) النشر: {v}",

    hostH: "مستضيف الموقع",
    hostP: "يستضيف الموقعَ المزوّدُ المذكور أدناه، الذي يتولّى التخزين التقني للمحتوى دون التدخل في خطّه التحريري.",
    hostName: "المستضيف: {v}",
    hostAddress: "العنوان: {v}",
    hostWebsite: "الموقع الإلكتروني: {v}",

    ipH: "الملكية الفكرية",
    ip1: "علامة Rezervy وشعارها والنصوص والرسوم والصور والهوية البصرية وبنية الموقع وقواعد بياناته وبرمجياته محمية بموجب قانون الملكية الفكرية، وهي ملك للناشر ما لم يُذكر خلاف ذلك.",
    ip2: "يُمنع نسخ هذه العناصر أو عرضها أو تعديلها أو نشرها، كليًا أو جزئيًا، دون إذن كتابي مسبق.",
    ip3: "تبقى أسماء الصالونات المعروضة على الموقع وشعاراتها وصورها ملكًا لأصحابها؛ ولا تظهر فيه إلا لغرض خدمة الربط والحجز التي تقدّمها Rezervy.",

    dataH: "المعطيات الشخصية",
    data1: "تعالج Rezervy البيانات اللازمة للخدمة (الاسم، البريد الإلكتروني، الهاتف، المواعيد، التقييمات) وفقًا للتشريع التونسي المتعلق بحماية المعطيات الشخصية، ولا سيما القانون الأساسي عدد 63 لسنة 2004 المؤرخ في 27 جويلية 2004.",
    data2: "لك الحق في النفاذ إلى بياناتك وتصحيحها والاعتراض على معالجتها وحذفها. يمكنك حذف حسابك من فضائك الخاص، أو مراسلتنا على {email}.",
    detailBefore: "تجد التفاصيل في ",
    detailLink: "سياسة الخصوصية",
    detailAfter: " الخاصة بنا.",

    cookiesH: "ملفات تعريف الارتباط",
    cookies: "يستخدم الموقع ملفات تعريف الارتباط (الكوكيز) الضرورية حصرًا لعمله: تسجيل دخولك، وأمان حسابك، وتفضيلات العرض. يمكنك إدارتها من إعدادات متصفحك؛ وقد يحول رفضها دون تسجيل الدخول إلى حسابك.",

    liabilityH: "المسؤولية",
    liability1: "تربط Rezervy الحرفاء بالصالونات الشريكة لحجز خدمات التجميل والعناية. تُنجز الخدمات تحت المسؤولية الحصرية للصالونات، التي تبقى مسؤولة عن جودتها وأسعارها ومواعيد عملها والمعلومات التي تنشرها.",
    liability2: "لا تحصّل Rezervy أي مبلغ عبر الإنترنت: تُدفع الخدمات في الصالون يوم الموعد.",
    liability3: "يحرص الناشر على دقة المعلومات المنشورة دون أن يستطيع ضمان خلوّ الخدمة من الأخطاء أو الانقطاعات. ولا يتحمّل الناشر أي مسؤولية عن محتوى المواقع الخارجية المرتبطة.",

    lawH: "القانون المنطبق",
    law: "يخضع الموقع وهذه البيانات القانونية للقانون التونسي. وفي غياب تسوية ودّية، يرجع النظر في أي نزاع إلى المحاكم التونسية المختصة.",

    contactH: "اتصل بنا",
    contact: "لأي سؤال حول هذه البيانات القانونية أو حول الموقع: {email} · {phone} ({hours}).",

    ctaTerms: "الشروط العامة",
    ctaPrivacy: "سياسة الخصوصية",
  },
}

export default legalNotice
