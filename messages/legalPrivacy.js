/**
 * Politique de confidentialité (app/[locale]/confidentialite). French is the
 * authoritative text; English and Arabic carry a notice saying so.
 *
 * Rich text: <b>…</b> is bold, <profile>…</profile> links to /compte/profil,
 * <assistant>…</assistant> links to /assistant; {mail} is the e-mail link.
 * Other placeholders: {name} {address} {phone} {hours} {days} {date} {email}.
 */
const arDays = (n) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? `${n} أيام` : `${n} يومًا`)

const legalPrivacy = {
  fr: {
    metaTitle: "Politique de confidentialité",
    metaDescription: "Comment Rezervy collecte, utilise et protège vos données personnelles.",
    title: "Politique de confidentialité",
    crumb: "Confidentialité",
    updated: "Dernière mise à jour : {date}.",
    translationNotice: "",
    mailTitle: "Écrire à {email}",
    days: ({ n }) => (n > 1 ? `${n} jours` : `${n} jour`),

    controllerH: "Responsable du traitement",
    controller: "Les données personnelles traitées sur Rezervy le sont par {name}, éditeur de la plateforme — {address}. Contact : {mail} ou {phone} ({hours}).",

    collectH: "1. Données collectées",
    collectAccount: "<b>Votre compte</b> : nom, adresse e-mail, numéro de téléphone et mot de passe (enregistré sous une forme irréversible, que personne — nous compris — ne peut relire). Si vous vous connectez avec Google, nous recevons votre nom et votre adresse e-mail.",
    collectBookings: "<b>Vos réservations</b> : salon, prestations, date et heure, praticien choisi, statut et montant à régler au salon ; vos demandes de liste d'attente, vos salons favoris et les avis que vous publiez.",
    collectMessages: "<b>Vos messages</b> : ce que vous nous écrivez (formulaire de contact, centre d'aide) et, si vous vous y inscrivez, votre adresse e-mail pour la newsletter.",
    collectTech: "<b>Données techniques</b> : en cas d'erreur du serveur, un journal technique peut contenir l'adresse IP de la requête. Pour savoir quand le site est fréquenté et ce qui y est cherché, nous mesurons l'audience de façon anonyme, sans cookie : page vue, recherche effectuée (mots, catégorie, ville, nombre de résultats), langue, type d'appareil, site d'où vous arrivez, et pays, région et ville déduits de l'adresse IP au moment de la visite — l'adresse IP n'est pas conservée et aucun identifiant ne vous suit d'un jour à l'autre. Ces mesures sont gardées 13 mois. Si votre navigateur demande à ne pas être suivi (Global Privacy Control ou « Do Not Track »), vous n'êtes pas compté. Aucun outil de publicité.",

    useH: "2. Utilisation des données",
    use: "Vos données servent à créer et sécuriser votre compte, transmettre vos réservations au salon, vous envoyer les e-mails liés à vos rendez-vous (demande, confirmation, rappel, modification, annulation) et répondre à vos demandes. Nous ne vous envoyons d'e-mails d'information ou de promotion que si vous êtes inscrit à la newsletter ; chaque envoi contient un lien de désinscription.",

    shareH: "3. Partage",
    shareSalon: "<b>Le salon</b> où vous réservez reçoit votre nom, votre téléphone, votre adresse e-mail et les détails du rendez-vous, et les conserve dans son fichier clients. Vos avis sont publiés sur sa page sous votre prénom et l'initiale de votre nom.",
    shareOthers: "<b>Les autres salons</b> : votre numéro de téléphone sert à vous reconnaître d'un salon à l'autre. Un salon partenaire qui saisit votre numéro complet voit le nom et la ville enregistrés pour ce numéro, afin de pré-remplir votre fiche. Il ne voit jamais votre adresse e-mail, vos rendez-vous, vos dépenses ni les notes des autres salons.",
    shareProviders: "<b>Nos prestataires techniques</b>, qui traitent des données pour notre compte : l'hébergement du site, l'envoi des e-mails, Google (uniquement si vous utilisez « Continuer avec Google », et pour l'assistant — voir l'article 7). Les cartes sont affichées depuis les serveurs d'OpenStreetMap, qui reçoivent donc l'adresse IP de votre appareil quand une carte s'affiche.",
    shareAbroad: "Certains de ces prestataires (Google, OpenStreetMap) traitent les données hors de Tunisie. Nous ne vendons jamais vos données.",

    keepH: "4. Conservation",
    keepIntro: "Vos données de compte sont conservées tant que votre compte existe. Quand vous le supprimez :",
    keepErased: "— sont effacés : votre compte, vos favoris, vos demandes de liste d'attente et votre inscription à la newsletter ;",
    keepSalons: "— restent chez les salons concernés : l'historique de vos rendez-vous et la fiche qu'ils ont créée à votre nom (c'est leur fichier clients) ;",
    keepUs: "— restent chez nous : vos échanges avec le support, pour le suivi de vos demandes ; vous pouvez en demander la suppression ;",
    keepReviews: "— restent publiés : vos avis, sous le nom « Anonyme ».",
    keepEnd: "L'inscription à la newsletter dure jusqu'à votre désinscription. Les journaux techniques sont supprimés automatiquement après 90 jours, les conversations avec l'assistant après {days} (article 7).",

    rightsH: "5. Vos droits",
    rights: "Vous pouvez consulter et corriger votre nom et votre téléphone dans <profile>Mon profil</profile>, et y <b>supprimer votre compte</b> vous-même. Pour changer d'adresse e-mail, obtenir une copie de vos données, vous opposer à un traitement ou pour toute autre demande, écrivez-nous à {mail}. Vous pouvez aussi saisir l'Instance nationale de protection des données personnelles (INPDP).",

    cookiesH: "6. Cookies et stockage local",
    cookies: "Nous n'utilisons que des cookies nécessaires au fonctionnement du site : ceux de votre session de connexion. Votre navigateur garde aussi localement quelques préférences : le thème clair ou sombre, une réservation en cours de saisie (effacée au bout d'une heure), votre choix concernant la newsletter et, le temps de votre visite, votre conversation avec l'assistant. Aucun cookie publicitaire ni de mesure d'audience : la mesure décrite plus haut fonctionne sans cookie et sans identifiant — c'est pourquoi le site n'affiche pas de bandeau de consentement.",

    assistantH: "7. Assistant Rezervy",
    assistant: "<assistant>L'assistant du site</assistant> répond à vos questions à partir des informations publiques des salons. Vos messages sont transmis à Google (Gemini), hors de Tunisie, pour générer les réponses ; selon les conditions du service utilisé, Google peut s'en servir pour améliorer ses produits. Nous conservons les conversations {days} après le dernier message, pour corriger les réponses inexactes et savoir quels salons et quelles villes vous recherchez. Elles sont anonymes : aucun lien avec votre compte ni votre adresse IP, et les numéros de téléphone et adresses e-mail sont masqués avant tout enregistrement. Ne partagez pas d'informations personnelles dans le chat. Pour faire supprimer une conversation, écrivez-nous à {mail}.",
  },

  en: {
    metaTitle: "Privacy policy",
    metaDescription: "How Rezervy collects, uses and protects your personal data.",
    title: "Privacy policy",
    crumb: "Privacy",
    updated: "Last updated: {date}.",
    translationNotice: "This English translation is provided for convenience only. The French version of this policy is the authoritative text and prevails in the event of any discrepancy.",
    mailTitle: "Write to {email}",
    days: ({ n }) => (n === 1 ? "1 day" : `${n} days`),

    controllerH: "Data controller",
    controller: "Personal data processed on Rezervy is processed by {name}, publisher of the platform — {address}. Contact: {mail} or {phone} ({hours}).",

    collectH: "1. Data we collect",
    collectAccount: "<b>Your account</b>: name, e-mail address, telephone number and password (stored in an irreversible form that nobody — including us — can read back). If you sign in with Google, we receive your name and e-mail address.",
    collectBookings: "<b>Your bookings</b>: salon, services, date and time, chosen practitioner, status and the amount to pay at the salon; your waiting-list requests, your favourite salons and the reviews you publish.",
    collectMessages: "<b>Your messages</b>: what you write to us (contact form, help centre) and, if you sign up, your e-mail address for the newsletter.",
    collectTech: "<b>Technical data</b>: when a server error occurs, a technical log may contain the IP address of the request. To know when the site is visited and what people look for on it, we measure the audience anonymously, without cookies: page viewed, search made (words, category, city, number of results), language, type of device, the site you came from, and country, region and city derived from the IP address at the time of the visit — the IP address is not kept and no identifier follows you from one day to the next. These measurements are kept for 13 months. If your browser asks not to be tracked (Global Privacy Control or “Do Not Track”), you are not counted. No advertising tools.",

    useH: "2. How we use your data",
    use: "Your data is used to create and secure your account, pass your bookings on to the salon, send you the e-mails related to your appointments (request, confirmation, reminder, change, cancellation) and answer your requests. We only send you news or promotional e-mails if you have signed up to the newsletter; every one of them contains an unsubscribe link.",

    shareH: "3. Sharing",
    shareSalon: "<b>The salon</b> you book with receives your name, telephone number, e-mail address and the appointment details, and keeps them in its customer file. Your reviews are published on its page under your first name and the initial of your surname.",
    shareOthers: "<b>Other salons</b>: your telephone number is used to recognise you from one salon to another. A partner salon that enters your full number sees the name and city recorded for that number, so as to pre-fill your customer record. It never sees your e-mail address, your appointments, your spending or other salons' notes.",
    shareProviders: "<b>Our technical service providers</b>, which process data on our behalf: website hosting, e-mail delivery, and Google (only if you use “Continue with Google”, and for the assistant — see article 7). Maps are displayed from OpenStreetMap's servers, which therefore receive your device's IP address when a map is shown.",
    shareAbroad: "Some of these providers (Google, OpenStreetMap) process data outside Tunisia. We never sell your data.",

    keepH: "4. Retention",
    keepIntro: "Your account data is kept for as long as your account exists. When you delete it:",
    keepErased: "— erased: your account, your favourites, your waiting-list requests and your newsletter subscription;",
    keepSalons: "— kept by the salons concerned: the history of your appointments and the customer record they created in your name (it is their customer file);",
    keepUs: "— kept by us: your exchanges with support, to follow up on your requests; you can ask for them to be deleted;",
    keepReviews: "— still published: your reviews, under the name “Anonymous”.",
    keepEnd: "Your newsletter subscription lasts until you unsubscribe. Technical logs are deleted automatically after 90 days, and conversations with the assistant after {days} (article 7).",

    rightsH: "5. Your rights",
    rights: "You can view and correct your name and telephone number in <profile>My profile</profile>, and <b>delete your account</b> there yourself. To change your e-mail address, obtain a copy of your data, object to processing or make any other request, write to us at {mail}. You can also refer the matter to the INPDP (Instance nationale de protection des données personnelles, Tunisia's national data protection authority).",

    cookiesH: "6. Cookies and local storage",
    cookies: "We only use cookies that are necessary for the site to work: those of your login session. Your browser also keeps a few preferences locally: the light or dark theme, a booking you are in the middle of entering (cleared after one hour), your choice about the newsletter and, for the length of your visit, your conversation with the assistant. No advertising or audience measurement cookies: the measurement described above works without cookies or identifiers — which is why the site does not show a consent banner.",

    assistantH: "7. Rezervy assistant",
    assistant: "<assistant>The site's assistant</assistant> answers your questions using the salons' public information. Your messages are sent to Google (Gemini), outside Tunisia, to generate the answers; depending on the terms of the service used, Google may use them to improve its products. We keep conversations for {days} after the last message, to correct inaccurate answers and to understand which salons and cities you are looking for. They are anonymous: they are not linked to your account or your IP address, and telephone numbers and e-mail addresses are masked before anything is stored. Please do not share personal information in the chat. To have a conversation deleted, write to us at {mail}.",
  },

  ar: {
    metaTitle: "سياسة الخصوصية",
    metaDescription: "كيف تجمع Rezervy بياناتك الشخصية وتستخدمها وتحميها.",
    title: "سياسة الخصوصية",
    crumb: "الخصوصية",
    updated: "آخر تحديث: {date}.",
    translationNotice: "هذه الترجمة العربية مقدَّمة للتيسير فقط. النص الفرنسي لهذه السياسة هو النص المرجعي، وهو الذي يُعتمد في حال وجود أي اختلاف.",
    mailTitle: "راسلنا على {email}",
    days: ({ n }) => arDays(n),

    controllerH: "المسؤول عن المعالجة",
    controller: "تتولّى {name}، ناشرة المنصة، معالجة البيانات الشخصية على Rezervy — {address}. للتواصل: {mail} أو {phone} ({hours}).",

    collectH: "1. البيانات التي نجمعها",
    collectAccount: "<b>حسابك</b>: الاسم والبريد الإلكتروني ورقم الهاتف وكلمة المرور (تُحفظ في شكل لا يمكن استرجاعه، فلا يستطيع أحد — ولا نحن — قراءتها). إذا سجّلت الدخول عبر Google، نتلقّى اسمك وبريدك الإلكتروني.",
    collectBookings: "<b>حجوزاتك</b>: الصالون والخدمات والتاريخ والساعة والمختصّ الذي اخترته وحالة الحجز والمبلغ الواجب دفعه في الصالون؛ إضافة إلى طلباتك في قوائم الانتظار وصالوناتك المفضلة والتقييمات التي تنشرها.",
    collectMessages: "<b>رسائلك</b>: ما تكتبه لنا (استمارة الاتصال، مركز المساعدة)، وبريدك الإلكتروني للنشرة الإخبارية إذا اشتركت فيها.",
    collectTech: "<b>البيانات التقنية</b>: عند حدوث خطأ في الخادم، قد يتضمن سجلّ تقني عنوان IP الخاص بالطلب. ولمعرفة أوقات زيارة الموقع وما يُبحث عنه فيه، نقيس الجمهور بشكل مجهول ودون ملفات تعريف ارتباط: الصفحة المعروضة، والبحث الذي أُجري (الكلمات والفئة والمدينة وعدد النتائج)، واللغة، ونوع الجهاز، والموقع الذي أتيت منه، والبلد والمنطقة والمدينة المستنتجة من عنوان IP وقت الزيارة — ولا يُحتفظ بعنوان IP، ولا يتبعك أي معرّف من يوم إلى آخر. تُحفظ هذه القياسات 13 شهرًا. إذا طلب متصفحك عدم التتبّع (Global Privacy Control أو «Do Not Track»)، فلن تُحتسب. لا نستخدم أي أداة إعلانية.",

    useH: "2. استخدام البيانات",
    use: "تُستخدم بياناتك لإنشاء حسابك وتأمينه، وإرسال حجوزاتك إلى الصالون، وإرسال الرسائل الإلكترونية المتعلقة بمواعيدك (الطلب، التأكيد، التذكير، التعديل، الإلغاء)، والرد على طلباتك. لا نرسل إليك رسائل إخبارية أو ترويجية إلا إذا كنت مشتركًا في النشرة الإخبارية؛ وتتضمن كل رسالة رابطًا لإلغاء الاشتراك.",

    shareH: "3. مشاركة البيانات",
    shareSalon: "<b>الصالون</b> الذي تحجز فيه يتلقّى اسمك وهاتفك وبريدك الإلكتروني وتفاصيل الموعد، ويحتفظ بها في سجلّ حرفائه. وتُنشر تقييماتك على صفحته باسمك الأول والحرف الأول من لقبك.",
    shareOthers: "<b>الصالونات الأخرى</b>: يُستخدم رقم هاتفك للتعرّف عليك من صالون إلى آخر. الصالون الشريك الذي يُدخل رقمك كاملًا يرى الاسم والمدينة المسجّلين لهذا الرقم، حتى يملأ بطاقتك مسبقًا. ولا يرى أبدًا بريدك الإلكتروني ولا مواعيدك ولا مصاريفك ولا ملاحظات الصالونات الأخرى.",
    shareProviders: "<b>مزوّدو الخدمات التقنية</b> الذين يعالجون البيانات لحسابنا: استضافة الموقع، وإرسال الرسائل الإلكترونية، وGoogle (فقط إذا استخدمت «المتابعة عبر Google»، وللمساعد — انظر الفصل 7). تُعرض الخرائط من خوادم OpenStreetMap، التي تتلقّى بالتالي عنوان IP الخاص بجهازك عند عرض خريطة.",
    shareAbroad: "يعالج بعض هؤلاء المزوّدين (Google وOpenStreetMap) البيانات خارج تونس. ولا نبيع بياناتك أبدًا.",

    keepH: "4. مدة الاحتفاظ",
    keepIntro: "نحتفظ ببيانات حسابك ما دام حسابك قائمًا. وعند حذفه:",
    keepErased: "— يُمحى: حسابك ومفضلاتك وطلباتك في قوائم الانتظار واشتراكك في النشرة الإخبارية؛",
    keepSalons: "— يبقى لدى الصالونات المعنية: سجلّ مواعيدك والبطاقة التي أنشأتها باسمك (فهي سجلّ حرفائها)؛",
    keepUs: "— يبقى لدينا: مراسلاتك مع فريق الدعم، لمتابعة طلباتك؛ ويمكنك طلب حذفها؛",
    keepReviews: "— تبقى منشورة: تقييماتك، باسم «مجهول».",
    keepEnd: "يستمر الاشتراك في النشرة الإخبارية إلى أن تلغيه. وتُحذف السجلات التقنية تلقائيًا بعد 90 يومًا، والمحادثات مع المساعد بعد {days} (الفصل 7).",

    rightsH: "5. حقوقك",
    rights: "يمكنك الاطّلاع على اسمك ورقم هاتفك وتصحيحهما من <profile>ملفي الشخصي</profile>، ويمكنك من هناك <b>حذف حسابك</b> بنفسك. لتغيير بريدك الإلكتروني، أو الحصول على نسخة من بياناتك، أو الاعتراض على معالجة ما، أو لأي طلب آخر، راسلنا على {mail}. ويمكنك أيضًا رفع الأمر إلى الهيئة الوطنية لحماية المعطيات الشخصية (INPDP).",

    cookiesH: "6. ملفات تعريف الارتباط والتخزين المحلي",
    cookies: "لا نستخدم إلا ملفات تعريف الارتباط (الكوكيز) الضرورية لعمل الموقع: تلك الخاصة بجلسة تسجيل دخولك. ويحتفظ متصفحك محليًا أيضًا ببعض التفضيلات: الوضع الفاتح أو الداكن، وحجز قيد الإدخال (يُمحى بعد ساعة)، واختيارك بشأن النشرة الإخبارية، ومحادثتك مع المساعد طوال مدة زيارتك. لا توجد أي ملفات تعريف ارتباط إعلانية أو لقياس الجمهور: فالقياس الموصوف أعلاه يعمل دون ملفات تعريف ارتباط ودون معرّفات — ولهذا لا يعرض الموقع شريط طلب الموافقة.",

    assistantH: "7. مساعد Rezervy",
    assistant: "<assistant>مساعد الموقع</assistant> يجيب عن أسئلتك استنادًا إلى المعلومات المنشورة للعموم عن الصالونات. تُرسَل رسائلك إلى Google (Gemini)، خارج تونس، لتوليد الإجابات؛ ووفقًا لشروط الخدمة المستخدمة، قد تستعملها Google لتحسين منتجاتها. نحتفظ بالمحادثات مدة {days} بعد آخر رسالة، لتصحيح الإجابات غير الدقيقة ومعرفة الصالونات والمدن التي تبحث عنها. وهي مجهولة الهوية: لا ترتبط بحسابك ولا بعنوان IP الخاص بك، وتُحجب أرقام الهواتف والعناوين الإلكترونية قبل أي حفظ. لا تشارك معلومات شخصية في المحادثة. لحذف محادثة، راسلنا على {mail}.",
  },
}

export default legalPrivacy
