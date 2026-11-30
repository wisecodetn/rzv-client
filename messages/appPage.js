/**
 * The Rezervy customer app: its page (/application) and the home-page section.
 * Android only for now, handed out as an APK until it is on Google Play — the
 * copy says so plainly and never promises a date for iPhone or the store.
 */
const appPage = {
  fr: {
    metaTitle: "Application Rezervy Android : Réservez Coiffeur, Barbier & Spa | Tunisie",
    metaDesc:
      "Téléchargez l’application Rezervy pour Android : trouvez un salon de coiffure, un barbier, un institut ou un spa en Tunisie, réservez en quelques secondes et recevez vos rappels. Gratuite.",
    metaKeywords:
      "application Rezervy, application réservation coiffeur Tunisie, application salon de beauté, réserver barbier application, télécharger Rezervy Android, APK Rezervy",
    crumb: "Application",
    title: "L’application Rezervy : vos rendez-vous beauté dans la poche",
    subtitle:
      "Trouvez un salon près de chez vous, réservez en quelques secondes et laissez l’application vous rappeler l’heure. Gratuite, en français, en anglais et en arabe.",

    // Download card
    android: "Android",
    free: "Gratuite",
    download: "Télécharger pour Android",
    version: "Version {v}",
    updated: "mise à jour le {d}",
    soonTitle: "Bientôt disponible",
    soonText: "L’application est en cours de publication. Revenez très bientôt — en attendant, tout se réserve aussi sur le site.",
    iphone: "Sur iPhone ? La version iOS n’est pas encore disponible : réservez sur rezervy.io depuis Safari, tout y fonctionne.",
    notPlay: "En attendant sa publication sur Google Play, l’application se télécharge ici, directement chez Rezervy.",
    onPlay: "Disponible sur Google Play",
    fingerprint: "Empreinte SHA-256 du fichier :",

    sections: [
      {
        h: "Ce que vous faites avec l’application",
        dl: [
          ["Trouver un salon", "Coiffure, barbier, esthétique, onglerie, spa, hammam ou massage : cherchez par prestation et par ville, en liste ou sur la carte."],
          ["Réserver en quelques secondes", "Choisissez la prestation, le professionnel et le créneau libre. Pas de paiement en ligne : vous réglez au salon, le jour du rendez-vous."],
          ["Recevoir vos rappels", "Confirmation du salon, rappel la veille et deux heures avant, créneau libéré sur liste d’attente : l’application vous prévient."],
          ["Gérer vos rendez-vous", "Déplacez ou annulez depuis l’application, gratuitement, jusqu’au début du rendez-vous."],
          ["Vos favoris et vos carnets", "Gardez vos salons préférés et suivez les séances qu’il vous reste sur vos carnets."],
          ["Une assistante pour vous guider", "Posez votre question en français, en anglais ou en arabe : l’assistante Rezervy vous oriente vers le bon salon."],
        ],
      },
      {
        h: "Installer l’application sur Android",
        ordered: true,
        list: [
          "Depuis votre téléphone Android, appuyez sur « Télécharger pour Android » ci-dessus.",
          "Ouvrez le fichier téléchargé (rezervy-client-….apk) depuis la notification ou le dossier Téléchargements.",
          "Si Android le demande, autorisez votre navigateur à installer des applications (« Installer des applis inconnues »), puis revenez en arrière.",
          "Appuyez sur « Installer », puis ouvrez Rezervy. Vous pouvez parcourir les salons sans compte et vous connecter au moment de réserver.",
        ],
      },
      {
        h: "Toujours à jour",
        p: [
          "Quand une nouvelle version sort, l’application vous le dit et vous propose de l’installer en un geste. Vos rendez-vous, vos favoris et votre compte sont gardés.",
        ],
      },
    ],
    faq: [
      ["L’application est-elle gratuite ?", "Oui. L’application et la réservation sont gratuites pour les clients ; vous payez seulement votre prestation, au salon."],
      ["Faut-il un compte pour l’utiliser ?", "Non pour chercher et comparer les salons. Un compte Rezervy (le même que sur le site) est demandé au moment de réserver, pour que le salon puisse vous confirmer le rendez-vous."],
      ["Est-ce sûr d’installer un fichier APK ?", "Oui, s’il vient de Rezervy : téléchargez-le uniquement depuis cette page. Le fichier est signé par Rezervy, et son empreinte SHA-256 est indiquée ci-dessus pour ceux qui veulent la vérifier."],
      ["Existe-t-il une version iPhone ?", "Pas encore. Sur iPhone, le site rezervy.io offre les mêmes services depuis le navigateur."],
      ["Comment recevoir les notifications ?", "À l’ouverture, l’application propose d’activer les notifications. Vous choisissez ensuite, dans votre compte, celles que vous voulez garder : rappels, liste d’attente, annonces…"],
      ["Mon compte du site fonctionne-t-il dans l’application ?", "Oui : c’est le même compte. Vos rendez-vous, favoris et carnets y sont déjà."],
    ],
    ctaSalons: "Trouver un salon",
    ctaFaq: "Questions fréquentes",

    // Home section
    homeTitle: "L’application Rezervy",
    homeSub: "Gratuite · Android",
    homeText: "Tous les salons de Tunisie dans votre poche : réservez en quelques secondes, retrouvez vos rendez-vous et recevez vos rappels.",
    homePoints: ["Réservation en quelques secondes", "Rappels la veille et 2 h avant", "Français, English, العربية"],
    homeMore: "Découvrir l’application",
    // Home page phone illustration (components/home/AppPromo.js)
    mockReminder: "Rappel : demain à 10:00, coupe & brushing",
    mockNext: "Prochain rendez-vous",
    mockDay: "Sam",
    mockService: "Coupe & brushing",
    mockSalon: "votre salon",
    mockConfirmed: "Confirmé",
    mockBook: "Réserver",
    iconAlt: "Icône de l’application Rezervy",
  },

  en: {
    metaTitle: "Rezervy Android App: Book Hairdressers, Barbers & Spas | Tunisia",
    metaDesc:
      "Download the Rezervy app for Android: find a hair salon, barber, beauty institute or spa in Tunisia, book in seconds and get reminders. Free.",
    metaKeywords:
      "Rezervy app, hairdresser booking app Tunisia, beauty salon app, barber booking app, download Rezervy Android, Rezervy APK",
    crumb: "App",
    title: "The Rezervy app: your beauty appointments in your pocket",
    subtitle: "Find a salon near you, book in seconds and let the app remind you of the time. Free, in French, English and Arabic.",

    android: "Android",
    free: "Free",
    download: "Download for Android",
    version: "Version {v}",
    updated: "updated on {d}",
    soonTitle: "Coming soon",
    soonText: "The app is being published. Check back very soon — meanwhile, everything can be booked on the website.",
    iphone: "On iPhone? The iOS version is not available yet: book on rezervy.io from Safari, everything works there.",
    notPlay: "Until it is published on Google Play, the app is downloaded here, directly from Rezervy.",
    onPlay: "Get it on Google Play",
    fingerprint: "File SHA-256 fingerprint:",

    sections: [
      {
        h: "What you can do with the app",
        dl: [
          ["Find a salon", "Hair, barber, beauty, nails, spa, hammam or massage: search by service and city, as a list or on the map."],
          ["Book in seconds", "Pick the service, the professional and a free slot. No online payment: you pay at the salon on the day."],
          ["Get your reminders", "The salon’s confirmation, a reminder the day before and two hours before, a slot freed from the waiting list: the app lets you know."],
          ["Manage your appointments", "Move or cancel from the app, free of charge, until the appointment starts."],
          ["Your favourites and passes", "Keep your favourite salons and follow the sessions left on your passes."],
          ["An assistant to guide you", "Ask in French, English or Arabic: the Rezervy assistant points you to the right salon."],
        ],
      },
      {
        h: "Installing the app on Android",
        ordered: true,
        list: [
          "On your Android phone, tap “Download for Android” above.",
          "Open the downloaded file (rezervy-client-….apk) from the notification or the Downloads folder.",
          "If Android asks, allow your browser to install apps (“Install unknown apps”), then go back.",
          "Tap “Install”, then open Rezervy. You can browse salons without an account and sign in when you book.",
        ],
      },
      {
        h: "Always up to date",
        p: ["When a new version is out, the app tells you and offers to install it in one tap. Your appointments, favourites and account are kept."],
      },
    ],
    faq: [
      ["Is the app free?", "Yes. The app and booking are free for clients; you only pay for your service, at the salon."],
      ["Do I need an account?", "Not to search and compare salons. A Rezervy account (the same as on the website) is asked for when you book, so the salon can confirm your appointment."],
      ["Is it safe to install an APK file?", "Yes, if it comes from Rezervy: only download it from this page. The file is signed by Rezervy, and its SHA-256 fingerprint is shown above for anyone who wants to check it."],
      ["Is there an iPhone version?", "Not yet. On iPhone, rezervy.io offers the same services in the browser."],
      ["How do I get notifications?", "When you open it, the app offers to turn notifications on. You then choose in your account which ones to keep: reminders, waiting list, announcements…"],
      ["Does my website account work in the app?", "Yes: it is the same account. Your appointments, favourites and passes are already there."],
    ],
    ctaSalons: "Find a salon",
    ctaFaq: "FAQ",

    homeTitle: "The Rezervy app",
    homeSub: "Free · Android",
    homeText: "Every salon in Tunisia in your pocket: book in seconds, find your appointments and get your reminders.",
    homePoints: ["Booking in seconds", "Reminders the day before and 2 h before", "Français, English, العربية"],
    homeMore: "Discover the app",
    mockReminder: "Reminder: tomorrow at 10:00, cut & blow-dry",
    mockNext: "Next appointment",
    mockDay: "Sat",
    mockService: "Cut & blow-dry",
    mockSalon: "your salon",
    mockConfirmed: "Confirmed",
    mockBook: "Book",
    iconAlt: "Rezervy app icon",
  },

  ar: {
    metaTitle: "تطبيق Rezervy لأندرويد: احجز الحلاق وصالون التجميل والسبا | تونس",
    metaDesc:
      "حمّل تطبيق Rezervy لأندرويد: اعثر على صالون حلاقة أو حلاق رجالي أو معهد تجميل أو سبا في تونس، واحجز في ثوانٍ وتلقَّ التذكيرات. مجاني.",
    metaKeywords: "تطبيق Rezervy، تطبيق حجز حلاق تونس، تطبيق صالون تجميل، تحميل Rezervy أندرويد، APK Rezervy",
    crumb: "التطبيق",
    title: "تطبيق Rezervy: مواعيد جمالك في جيبك",
    subtitle: "اعثر على صالون قريب منك، واحجز في ثوانٍ، ودع التطبيق يذكّرك بالموعد. مجاني، بالفرنسية والإنجليزية والعربية.",

    android: "أندرويد",
    free: "مجاني",
    download: "تحميل لأندرويد",
    version: "الإصدار {v}",
    updated: "حُدّث في {d}",
    soonTitle: "قريبًا",
    soonText: "التطبيق قيد النشر. عُد قريبًا جدًا — وفي الأثناء، يمكن حجز كل شيء على الموقع.",
    iphone: "على آيفون؟ نسخة iOS غير متوفرة بعد: احجز على rezervy.io من متصفح Safari، كل شيء يعمل هناك.",
    notPlay: "إلى حين نشره على Google Play، يُحمَّل التطبيق من هنا، مباشرة من Rezervy.",
    onPlay: "متوفر على Google Play",
    fingerprint: "بصمة SHA-256 للملف:",

    sections: [
      {
        h: "ما يمكنك فعله بالتطبيق",
        dl: [
          ["العثور على صالون", "حلاقة نسائية، حلاق رجالي، تجميل، أظافر، سبا، حمّام أو تدليك: ابحث حسب الخدمة والمدينة، في قائمة أو على الخريطة."],
          ["الحجز في ثوانٍ", "اختر الخدمة والمختص والموعد المتاح. لا دفع عبر الإنترنت: تدفع في الصالون يوم الموعد."],
          ["تلقّي التذكيرات", "تأكيد الصالون، تذكير قبل يوم وقبل ساعتين، موعد تحرّر من قائمة الانتظار: التطبيق يُعلمك."],
          ["إدارة مواعيدك", "غيّر موعدك أو ألغِه من التطبيق مجانًا حتى بداية الموعد."],
          ["مفضّلاتك وبطاقاتك", "احتفظ بصالوناتك المفضلة وتابع الحصص المتبقية في بطاقاتك."],
          ["مساعدة ترشدك", "اطرح سؤالك بالفرنسية أو الإنجليزية أو العربية: مساعدة Rezervy توجّهك إلى الصالون المناسب."],
        ],
      },
      {
        h: "تثبيت التطبيق على أندرويد",
        ordered: true,
        list: [
          "من هاتفك الأندرويد، اضغط على «تحميل لأندرويد» أعلاه.",
          "افتح الملف الذي تم تحميله (rezervy-client-….apk) من الإشعار أو من مجلد التنزيلات.",
          "إذا طلب أندرويد ذلك، اسمح لمتصفحك بتثبيت التطبيقات («تثبيت تطبيقات غير معروفة»)، ثم عُد.",
          "اضغط على «تثبيت»، ثم افتح Rezervy. يمكنك تصفح الصالونات دون حساب وتسجيل الدخول عند الحجز.",
        ],
      },
      {
        h: "دائمًا محدَّث",
        p: ["عند صدور نسخة جديدة، يُعلمك التطبيق ويقترح عليك تثبيتها بلمسة واحدة. تبقى مواعيدك ومفضّلاتك وحسابك محفوظة."],
      },
    ],
    faq: [
      ["هل التطبيق مجاني؟", "نعم. التطبيق والحجز مجانيان للعملاء؛ تدفع فقط ثمن خدمتك في الصالون."],
      ["هل أحتاج إلى حساب؟", "لا للبحث ومقارنة الصالونات. يُطلب حساب Rezervy (نفس حساب الموقع) عند الحجز، حتى يتمكن الصالون من تأكيد موعدك."],
      ["هل تثبيت ملف APK آمن؟", "نعم، إذا كان من Rezervy: حمّله من هذه الصفحة فقط. الملف موقَّع من Rezervy، وبصمة SHA-256 الخاصة به معروضة أعلاه لمن يريد التحقق منها."],
      ["هل توجد نسخة لآيفون؟", "ليس بعد. على آيفون، يقدّم موقع rezervy.io نفس الخدمات من المتصفح."],
      ["كيف أتلقى الإشعارات؟", "عند فتح التطبيق، يقترح عليك تفعيل الإشعارات. ثم تختار من حسابك ما تريد الاحتفاظ به: التذكيرات، قائمة الانتظار، الإعلانات…"],
      ["هل يعمل حسابي على الموقع داخل التطبيق؟", "نعم: إنه نفس الحساب. مواعيدك ومفضّلاتك وبطاقاتك موجودة فيه."],
    ],
    ctaSalons: "اعثر على صالون",
    ctaFaq: "الأسئلة الشائعة",

    homeTitle: "تطبيق Rezervy",
    homeSub: "مجاني · أندرويد",
    homeText: "كل صالونات تونس في جيبك: احجز في ثوانٍ، واعثر على مواعيدك، وتلقَّ التذكيرات.",
    homePoints: ["الحجز في ثوانٍ", "تذكير قبل يوم وقبل ساعتين", "Français، English، العربية"],
    homeMore: "اكتشف التطبيق",
    mockReminder: "تذكير: غدًا على الساعة 10:00، قصّ وتسريح",
    mockNext: "الموعد القادم",
    mockDay: "السبت",
    mockService: "قصّ وتسريح",
    mockSalon: "صالونك",
    mockConfirmed: "مؤكَّد",
    mockBook: "احجز",
    iconAlt: "أيقونة تطبيق Rezervy",
  },
}

export default appPage
