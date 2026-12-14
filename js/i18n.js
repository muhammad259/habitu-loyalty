/* ============================================================
   Public-site translations: FR (source) → EN / AR (RTL).
   The marketing pages are written in French; when EN or AR is
   chosen, every matching text node / placeholder / aria-label is
   swapped in place, and new nodes (modals, toasts, live counters)
   are translated as they appear. The merchant dashboard, POS and
   admin stay in French in this prototype.
   ============================================================ */
(function () {
  const KEY = "habitu_lang";
  const B = CONFIG.brand.name, P = CONFIG.pricing, AI = CONFIG.brand.ai, PC = CONFIG.partners;
  const n = (v) => UI.num(v);
  const FREE = P.freeCustomers, M = n(P.monthlyPerLocation), NFC = P.nfcPlate;

  // [français, English, العربية]
  const T = [
    // nav + chrome
    ["Fonctionnalités", "Features", "المميزات"],
    ["Comment ça marche", "How it works", "كيف يعمل"],
    ["Tarifs", "Pricing", "الأسعار"],
    ["Exemples de cartes", "Card examples", "أمثلة البطاقات"],
    ["Connexion", "Log in", "تسجيل الدخول"],
    ["Commencer", "Get started", "ابدأ الآن"],
    ["Créer ma carte", "Create my card", "أنشئ بطاقتي"],
    ["Ouvrir le menu", "Open menu", "فتح القائمة"],
    ["Langue", "Language", "اللغة"],
    ["Navigation principale", "Main navigation", "التنقل الرئيسي"],
    ["Nous contacter", "Contact us", "تواصل معنا"],
    ["Parcours démo", "Demo tour", "جولة تجريبية"],
    ["Prototype interactif — données fictives", "Interactive prototype — fictional data", "نموذج تفاعلي — بيانات وهمية"],
    ["Site vitrine", "Marketing site", "الموقع التعريفي"],
    ["Inscription commerçant", "Merchant sign-up", "تسجيل التاجر"],
    ["Tableau de bord", "Dashboard", "لوحة التحكم"],
    ["Caisse employé", "Staff checkout", "صندوق الموظف"],
    ["Carte client (mobile)", "Customer card (mobile)", "بطاقة الزبون (الهاتف)"],
    ["Galerie de cartes", "Card gallery", "معرض البطاقات"],
    ["Super admin", "Super admin", "المشرف العام"],
    ["Réinitialiser les données démo", "Reset demo data", "إعادة ضبط البيانات التجريبية"],

    // hero
    ["Zéro appli à télécharger — carte prête en 10 secondes", "No app to download — card ready in 10 seconds", "بدون تطبيق — البطاقة جاهزة في 10 ثوانٍ"],
    ["Vos clients deviennent", "Turn your customers", "زبائنك يصبحون"],
    ["des habitués", "into regulars", "زبائن أوفياء"],
    ["La carte de fidélité qui vit dans leur téléphone. Pas dans leur tiroir.", "The loyalty card that lives in their phone. Not in their drawer.", "بطاقة الولاء التي تعيش في هاتفهم، لا في درج مكتبهم."],
    ["Nom de votre commerce", "Your business name", "اسم محلك التجاري"],
    ["Réserver une démo", "Book a demo", "احجز عرضًا تجريبيًا"],
    [`${B} est la plateforme de fidélité digitale pensée pour les commerces marocains. Vos clients ajoutent leur carte à Apple Wallet ou Google Wallet d'un simple tap. Vous scannez au comptoir, ils cumulent, ils reviennent.`, `${B} is the digital loyalty platform built for Moroccan businesses. Your customers add their card to Apple Wallet or Google Wallet in one tap. You scan at the counter, they collect, they come back.`, `${B} منصة ولاء رقمية مصممة للمحلات المغربية. يضيف زبائنك بطاقتهم إلى Apple Wallet أو Google Wallet بلمسة واحدة. أنت تمسح الرمز عند الصندوق، هم يجمعون النقاط، ثم يعودون.`],
    [`Gratuit jusqu'à ${FREE} clients`, `Free up to ${FREE} customers`, `مجاني حتى ${FREE} زبونًا`],
    ["Sans carte bancaire", "No credit card", "بدون بطاقة بنكية"],
    ["Prêt en 2 minutes", "Ready in 2 minutes", "جاهز في دقيقتين"],
    ["Scan au comptoir", "Scan at the counter", "مسح عند الصندوق"],
    ["maintenant", "now", "الآن"],
    ["+12 pts — plus que 18 avant votre pose offerte", "+12 pts — 18 more until your free manicure", "+12 نقطة — بقي 18 على طلاء الأظافر المجاني"],
    ["Et pourquoi pas la vôtre ?", "Why not yours?", "ولمَ لا تكون بطاقتك؟"],

    // wallet card fields
    ["CODE CLIENT", "CUSTOMER CODE", "رمز الزبون"],
    ["IL VOUS MANQUE", "TO NEXT REWARD", "المتبقي"],
    ["PROCHAINE", "NEXT REWARD", "المكافأة القادمة"],
    ["DEPUIS", "MEMBER SINCE", "منذ"],
    ["MEMBRE", "MEMBER", "العضو"],
    ["POINTS", "POINTS", "نقطة"],
    ["Votre carte de fidélité", "Your loyalty card", "بطاقة الولاء الخاصة بك"],
    ["Coupe offerte", "Free haircut", "حلاقة مجانية"],
    ["Menu offert", "Free meal", "وجبة مجانية"],
    ["Pose semi offerte", "Free gel manicure", "طلاء أظافر مجاني"],
    ["Café offert", "Free coffee", "قهوة مجانية"],
    ["Trousse soin offerte", "Free care kit", "حقيبة عناية مجانية"],
    ["Baguette offerte", "Free baguette", "خبزة مجانية"],

    // intro
    ["Cartes wallet", "Wallet cards", "بطاقات المحفظة"],
    ["Récompenses", "Rewards", "المكافآت"],
    ["Scan en caisse", "Scan at checkout", "المسح عند الصندوق"],
    ["Relances auto", "Auto reminders", "تذكيرات تلقائية"],
    ["Des clients, vous en avez.", "You already have customers.", "الزبائن؟ لديك منهم الكثير."],
    ["Nous avons construit", "We built", "لقد بنينا"],
    ["la machine à les faire revenir", "the machine that brings them back", "الآلة التي تجعلهم يعودون"],
    ["Voir comment ça marche", "See how it works", "شاهد كيف يعمل"],
    [P.promo.label, "Year-end offer", "عرض نهاية السنة"],
    [P.promo.text, "Yearly plan at 3,500 MAD instead of 4,764 MAD — 3 months free, until 31/12.", "الاشتراك السنوي بـ 3500 درهم بدل 4764 درهم — 3 أشهر مجانية، حتى 31/12."],
    ["Scan QR", "QR scan", "مسح QR"],
    ["Plaque NFC", "NFC plate", "لوحة NFC"],
    ["Tampons", "Stamps", "طوابع"],
    ["Points", "Points", "نقاط"],
    ["Parrainage", "Referrals", "الإحالة"],
    ["Avis Google", "Google reviews", "تقييمات Google"],
    ["Hors-ligne", "Offline mode", "بدون إنترنت"],
    ["IA " + AI, AI + " AI", "ذكاء " + AI],
    ["Restaurants", "Restaurants", "مطاعم"],
    ["Cafés", "Cafés", "مقاهي"],
    ["Barbiers", "Barbers", "حلاقون"],
    ["Instituts", "Beauty salons", "صالونات تجميل"],
    ["Pharmacies", "Pharmacies", "صيدليات"],
    ["Boulangeries", "Bakeries", "مخابز"],
    ["Boutiques", "Shops", "متاجر"],
    ["Salles de sport", "Gyms", "قاعات رياضة"],

    // problem
    ["On connaît la galère.", "We know the struggle.", "نعرف المعاناة جيدًا."],
    [`C'est exactement pour ce moment-là qu'${B} existe.`, `That's exactly why ${B} exists.`, `ولهذا بالضبط وُجد ${B}.`],
    [`Sans ${B}`, `Without ${B}`, `بدون ${B}`],
    [`Avec ${B}`, `With ${B}`, `مع ${B}`],
    ["La même promo pour tout le monde, même pour vos fidèles de toujours", "The same promo for everyone, even your most loyal customers", "نفس العرض للجميع، حتى لزبائنك الأوفياء منذ سنوات"],
    ["Un client vient une fois… et on ne le revoit plus", "A customer comes once… and never again", "يأتي الزبون مرة واحدة… ثم لا تراه مجددًا"],
    ["Impossible de savoir qui revient, ni à quelle fréquence", "No way to know who comes back, or how often", "لا يمكنك معرفة من يعود ولا بأي وتيرة"],
    ["Vos meilleurs clients s'en vont sans que vous le sachiez", "Your best customers leave without you noticing", "أفضل زبائنك يرحلون دون أن تعلم"],
    ["Vos fidèles sont reconnus, récompensés, chouchoutés", "Your regulars are recognised, rewarded, pampered", "زبائنك الأوفياء معروفون ومكافَؤون ومدللون"],
    ["Les relances partent toutes seules, au bon moment", "Reminders go out on their own, at the right time", "التذكيرات تُرسل تلقائيًا في الوقت المناسب"],
    ["Chaque visite est comptée : vous voyez qui revient", "Every visit counts: you see who comes back", "كل زيارة محسوبة: ترى من يعود"],
    ["Chaque passage rapproche d'une récompense", "Every visit gets them closer to a reward", "كل زيارة تقرّب من المكافأة"],

    // calculator
    ["Faites le calcul", "Do the maths", "احسبها بنفسك"],
    [`Combien ${B}`, `How much can ${B}`, `كم يمكن لـ ${B}`],
    ["peut vous rapporter ?", "earn you?", "أن يربحك؟"],
    ["Vos chiffres, notre estimation. Bougez les curseurs, comparez, décidez.", "Your numbers, our estimate. Move the sliders, compare, decide.", "أرقامك، وتقديرنا. حرّك المؤشرات، قارن، وقرّر."],
    ["Votre activité", "Your business", "نشاطك"],
    ["Ajustez selon votre réalité.", "Adjust to your reality.", "عدّل حسب واقعك."],
    ["Clients par jour", "Customers per day", "زبائن في اليوم"],
    ["Panier moyen", "Average basket", "متوسط السلة"],
    ["Jours d'ouverture / mois", "Opening days / month", "أيام العمل / الشهر"],
    ["Hausse de fréquentation visée", "Target visit increase", "الزيادة المستهدفة في الزيارات"],
    ["En moyenne, un programme de fidélité fait progresser le chiffre d'affaires de 5 à 20 %. Restez prudent : c'est vous qui fixez l'hypothèse.", "On average, a loyalty programme lifts revenue by 5 to 20%. Stay cautious: you set the assumption.", "في المتوسط، يرفع برنامج الولاء رقم المعاملات بنسبة 5 إلى 20٪. كن حذرًا: أنت من يحدد الفرضية."],
    ["Estimation", "Estimate", "تقدير"],
    ["Chiffre d'affaires en plus", "Extra revenue", "رقم معاملات إضافي"],
    ["/ mois", "/ month", "/ شهر"],
    ["Aujourd'hui", "Today", "اليوم"],
    [`Abonnement ${B}`, `${B} subscription`, `اشتراك ${B}`],
    ["Gain net", "Net gain", "الربح الصافي"],
    ["Retour sur investissement", "Return on investment", "العائد على الاستثمار"],
    ["Sur 12 mois, ça fait", "Over 12 months, that's", "على مدى 12 شهرًا، هذا يعني"],

    // for you
    [`${B} est fait pour vous si…`, `${B} is for you if…`, `${B} مناسب لك إذا…`],
    ["vous voulez revoir vos clients, encore et encore", "you want to see your customers again and again", "كنت تريد رؤية زبائنك مرارًا وتكرارًا"],
    ["Chaque passage devient une habitude. Vos clients repartent avec une bonne raison de revenir — et ils reviennent.", "Every visit becomes a habit. Customers leave with a good reason to return — and they do.", "كل زيارة تصبح عادة. يغادر زبائنك ولديهم سبب وجيه للعودة — ويعودون فعلًا."],
    ["vous voulez piloter, pas deviner", "you want to steer, not guess", "كنت تريد أن تقود، لا أن تخمّن"],
    ["Qui revient, tous les combien, quelle récompense marche le mieux : vous décidez sur des chiffres, pas sur une impression.", "Who returns, how often, which reward works best: you decide on numbers, not hunches.", "من يعود، وكل كم، وأي مكافأة تنجح أكثر: تقرر بالأرقام لا بالانطباع."],
    ["vous n'avez pas le temps de tout gérer", "you don't have time to manage everything", "لم يكن لديك وقت لإدارة كل شيء"],
    ["Bienvenue, anniversaires, relances : tout part automatiquement. Vous, vous servez vos clients.", "Welcome, birthdays, reminders: everything goes out automatically. You just serve your customers.", "الترحيب، أعياد الميلاد، التذكيرات: كل شيء يُرسل تلقائيًا. وأنت تخدم زبائنك."],

    // features
    ["Tout-en-un", "All-in-one", "الكل في واحد"],
    ["Tout ce qu'il faut", "Everything you need", "كل ما تحتاجه"],
    ["pour garder vos clients", "to keep your customers", "للحفاظ على زبائنك"],
    ["Une carte qu'ils gardent", "A card they keep", "بطاقة يحتفظون بها"],
    ["Pour vos clients", "For your customers", "لزبائنك"],
    ["Rien ne ralentit", "Nothing slows down", "لا شيء يبطئك"],
    ["Au comptoir", "At the counter", "عند الصندوق"],
    ["Sans y penser", "Without thinking", "دون أن تفكر"],
    ["Pour qu'ils reviennent", "So they come back", "ليعودوا"],
    ["La carte dans le wallet", "The card in their wallet", "البطاقة في المحفظة"],
    ["Apple Wallet et Google Wallet. Un tap pour l'ajouter, aucune appli à télécharger.", "Apple Wallet and Google Wallet. One tap to add it, no app to download.", "Apple Wallet وGoogle Wallet. لمسة واحدة لإضافتها، دون تحميل أي تطبيق."],
    ["Un vrai menu de récompenses", "A real rewards menu", "قائمة مكافآت حقيقية"],
    ["Plusieurs paliers, chacun à son prix en points ou en tampons. Le client choisit ou vise plus haut.", "Several tiers, each with its price in points or stamps. Customers pick one or aim higher.", "عدة مستويات، لكل منها ثمنها بالنقاط أو الطوابع. يختار الزبون أو يطمح لأعلى."],
    ["À votre image", "Your brand", "على صورتك"],
    ["Logo, couleurs, photo, récompenses : la carte ressemble à votre enseigne, pas à la nôtre.", "Logo, colours, photo, rewards: the card looks like your shop, not like us.", "الشعار، الألوان، الصورة، المكافآت: البطاقة تشبه محلك لا نحن."],
    ["Rappel à proximité", "Nearby reminder", "تذكير عند الاقتراب"],
    ["Votre client passe près de la boutique : sa carte remonte sur l'écran verrouillé, avec votre message.", "Your customer walks by the shop: their card pops up on the lock screen with your message.", "يمر زبونك قرب المحل: تظهر بطاقته على شاشة القفل مع رسالتك."],
    ["Une page à partager", "A page to share", "صفحة للمشاركة"],
    ["Vos récompenses sur une page publique, prête pour une story Instagram ou un message WhatsApp.", "Your rewards on a public page, ready for an Instagram story or a WhatsApp message.", "مكافآتك على صفحة عامة، جاهزة لقصة إنستغرام أو رسالة واتساب."],
    ["Scan en un geste", "One-move scan", "مسح بحركة واحدة"],
    ["Le serveur vise le QR du client, ajoute un tampon ou des points. C'est fait.", "Staff point at the customer's QR, add a stamp or points. Done.", "يوجّه الموظف الكاميرا نحو رمز الزبون، يضيف طابعًا أو نقاطًا. انتهى."],
    ["Même sans internet", "Even without internet", "حتى بدون إنترنت"],
    ["Le wifi lâche en plein rush ? La caisse continue et tout se synchronise au retour du réseau.", "Wi-Fi drops mid-rush? Checkout keeps going and everything syncs when the network returns.", "انقطع الواي فاي في وقت الذروة؟ يستمر الصندوق ويتزامن كل شيء عند عودة الشبكة."],
    ["Accès employés", "Staff access", "صلاحيات الموظفين"],
    ["Chaque employé a son code, limité à l'encaissement. Pas de chiffres, pas de fichier client. Révocable en un clic.", "Each staff member has their own code, limited to checkout. No figures, no customer file. Revocable in one click.", "لكل موظف رمزه، محدود بالصندوق فقط. لا أرقام ولا ملف زبائن. يمكن إلغاؤه بنقرة."],
    ["Équipe formée", "Trained team", "فريق مُدرَّب"],
    ["On forme vos employés : le geste en caisse, la phrase à dire au client. Inclus dans l'abonnement.", "We train your staff: the checkout move, the line to tell customers. Included in the subscription.", "ندرّب موظفيك: الحركة عند الصندوق والجملة التي تُقال للزبون. مشمول في الاشتراك."],
    ["Tableau de bord en direct", "Live dashboard", "لوحة تحكم مباشرة"],
    ["Clients, passages, récompenses : tout se suit en temps réel, depuis votre téléphone.", "Customers, visits, rewards: follow everything live from your phone.", "الزبائن، الزيارات، المكافآت: تابع كل شيء مباشرة من هاتفك."],
    ["Relances automatiques", "Automatic reminders", "تذكيرات تلقائية"],
    ["Un client ne revient plus ? Il reçoit un petit mot. Récompense proche ? Il est prévenu.", "A customer stops coming? They get a short note. Reward close? They're told.", "زبون توقف عن المجيء؟ تصله رسالة قصيرة. المكافأة قريبة؟ يتم إخباره."],
    ["Notifications & emails", "Notifications & emails", "الإشعارات والبريد الإلكتروني"],
    ["Messages sur l'écran verrouillé, iPhone comme Android. Emails à votre nom : bienvenue, anniversaire, récompense.", "Lock-screen messages on iPhone and Android. Emails in your name: welcome, birthday, reward.", "رسائل على شاشة القفل في iPhone وAndroid. رسائل بريد باسمك: ترحيب، عيد ميلاد، مكافأة."],
    ["Vos clients invitent leurs amis et chacun gagne un bonus. Vos fidèles recrutent pour vous.", "Customers invite friends and both earn a bonus. Your regulars recruit for you.", "يدعو زبائنك أصدقاءهم ويربح كل منهم مكافأة. زبائنك الأوفياء يجلبون لك زبائن جددًا."],
    ["Invitation à laisser un avis", "Invitation to leave a review", "دعوة لترك تقييم"],
    ["Essayer la carte comme un client", "Try the card as a customer", "جرّب البطاقة كزبون"],
    // partner programme page
    ["Partenaires", "Partners", "الشركاء"],
    ["Programme partenaires", "Partner programme", "برنامج الشركاء"],
    [`Recommandez ${B}`, `Recommend ${B}`, `أوصِ بـ ${B}`],
    ["Vous travaillez avec des commerçants ? Aidez-les à fidéliser leurs clients et touchez une commission chaque mois.", "Do you work with shop owners? Help them keep their customers coming back and earn a commission every month.", "تعمل مع التجار؟ ساعدهم على كسب ولاء زبائنهم واحصل على عمولة كل شهر."],
    ["Devenir partenaire", "Become a partner", "كن شريكاً"],
    ["Pour qui ?", "Who is it for?", "لمن؟"],
    ["Agences web et réseaux sociaux", "Web and social media agencies", "وكالات الويب ووسائل التواصل"],
    ["Vos clients commerçants vous demandent déjà comment faire revenir leurs clients. Ajoutez la fidélité à vos offres.", "Your shop clients already ask how to bring their customers back. Add loyalty to your services.", "زبائنك من التجار يسألونك كيف يعيدون زبائنهم. أضف الولاء إلى خدماتك."],
    ["Revendeurs de caisses et de matériel", "POS and hardware resellers", "موزعو أنظمة الصندوق والمعدات"],
    ["Proposez la carte de fidélité avec la caisse ou le terminal. Une seule visite, deux solutions.", "Offer the loyalty card with the till or terminal. One visit, two solutions.", "اقترح بطاقة الولاء مع الصندوق أو الجهاز. زيارة واحدة، حلّان."],
    ["Consultants, comptables, freelances", "Consultants, accountants, freelancers", "مستشارون ومحاسبون ومستقلون"],
    ["Vous connaissez des dizaines de commerces. Recommandez une solution simple et touchez une commission.", "You know dozens of shops. Recommend a simple solution and earn a commission.", "تعرف عشرات المحلات. أوصِ بحل بسيط واحصل على عمولة."],
    ["Postulez", "Apply", "قدّم طلبك"],
    ["Remplissez le formulaire ci-dessous. Nous vous rappelons sous 48 h ouvrées.", "Fill in the form below. We call you back within 48 working hours.", "املأ الاستمارة أدناه. نتصل بك خلال 48 ساعة عمل."],
    ["Présentez", "Present", "اعرض"],
    ["Vous recevez un lien partenaire, une présentation et un compte de démonstration.", "You get a partner link, a presentation and a demo account.", "تحصل على رابط شريك وعرض تقديمي وحساب تجريبي."],
    ["Gagnez", "Earn", "اربح"],
    [`Chaque commerce qui s'abonne avec votre lien vous rapporte ${PC.commission} % de son abonnement pendant ${PC.months} mois.`, `Every shop that subscribes through your link earns you ${PC.commission}% of its subscription for ${PC.months} months.`, `كل محل يشترك عبر رابطك يمنحك ${PC.commission}٪ من اشتراكه لمدة ${PC.months} شهراً.`],
    ["Ce que vous recevez", "What you get", "ما تحصل عليه"],
    [`${PC.commission} % de commission récurrente pendant ${PC.months} mois`, `${PC.commission}% recurring commission for ${PC.months} months`, `عمولة متكررة ${PC.commission}٪ لمدة ${PC.months} شهراً`],
    ["Un espace partenaire pour suivre vos commerces et vos commissions", "A partner area to follow your shops and commissions", "فضاء شريك لمتابعة محلاتك وعمولاتك"],
    ["Un kit commercial : présentation, affiches, vidéo de démonstration", "A sales kit: presentation, posters, demo video", "حقيبة تجارية: عرض وملصقات وفيديو تجريبي"],
    [`Plaques NFC à prix partenaire (−${PC.nfcDiscount} %)`, `NFC plates at partner price (−${PC.nfcDiscount}%)`, `لوحات NFC بسعر الشريك (−${PC.nfcDiscount}٪)`],
    ["Une formation en ligne et un support prioritaire", "Online training and priority support", "تكوين عبر الإنترنت ودعم ذو أولوية"],
    ["Conditions de démonstration : taux et durée à confirmer.", "Demo terms: rate and duration to be confirmed.", "شروط تجريبية: النسبة والمدة في انتظار التأكيد."],
    ["Exemple", "Example", "مثال"],
    ["10 commerces abonnés au mensuel", "10 shops on the monthly plan", "10 محلات باشتراك شهري"],
    [`par mois pour vous, pendant ${PC.months} mois`, `per month for you, for ${PC.months} months`, `شهرياً لك، لمدة ${PC.months} شهراً`],
    ["Votre nom", "Your name", "اسمك"],
    ["Société", "Company", "الشركة"],
    ["Ville", "City", "المدينة"],
    ["Activité", "Activity", "النشاط"],
    ["Choisir…", "Choose…", "اختر…"],
    ["Agence web / réseaux sociaux", "Web / social media agency", "وكالة ويب / تواصل اجتماعي"],
    ["Revendeur de caisses / matériel", "POS / hardware reseller", "موزع صناديق / معدات"],
    ["Consultant, comptable ou freelance", "Consultant, accountant or freelancer", "مستشار أو محاسب أو مستقل"],
    ["Autre", "Other", "آخر"],
    ["Commerces dans votre réseau", "Shops in your network", "المحلات في شبكتك"],
    ["Moins de 10", "Fewer than 10", "أقل من 10"],
    ["10 à 50", "10 to 50", "من 10 إلى 50"],
    ["50 et +", "50 or more", "50 فأكثر"],
    ["Envoyer ma candidature", "Send my application", "أرسل طلبي"],
    ["Prototype : la candidature est enregistrée dans ce navigateur et visible dans la console super admin. Aucun email n'est envoyé.", "Prototype: the application is saved in this browser and shown in the super admin console. No email is sent.", "نموذج أولي: يُحفظ الطلب في هذا المتصفح ويظهر في لوحة المشرف العام. لا يُرسل أي بريد."],
    ["Un lien vers votre fiche Google, au bon moment. Sans récompense, comme l'exigent les règles de Google.", "A link to your Google listing at the right moment. No reward, as Google's rules require.", "رابط إلى صفحتك على Google في الوقت المناسب. بدون مكافأة، كما تشترط قواعد Google."],
    [AI + ", votre conseiller IA", AI + ", your AI adviser", AI + "، مستشارك الذكي"],
    ["Chaque semaine, il lit vos chiffres et vous dit quoi faire : qui relancer, quelle récompense ajuster, quand envoyer.", "Every week it reads your numbers and tells you what to do: who to remind, which reward to adjust, when to send.", "كل أسبوع يقرأ أرقامك ويخبرك بما يجب فعله: من تذكّر، أي مكافأة تعدّل، ومتى ترسل."],

    // steps
    ["Simple comme bonjour", "Easy as pie", "سهل جدًا"],
    ["Lancé en 3 étapes", "Live in 3 steps", "انطلق في 3 خطوات"],
    ["Créez votre programme", "Create your programme", "أنشئ برنامجك"],
    ["Points ou tampons, votre récompense, vos couleurs. Deux minutes, montre en main.", "Points or stamps, your reward, your colours. Two minutes, stopwatch in hand.", "نقاط أو طوابع، مكافأتك، ألوانك. دقيقتان فقط."],
    ["Posez votre QR code ou votre plaque NFC", "Put up your QR code or NFC plate", "ضع رمز QR أو لوحة NFC"],
    ["Sur le comptoir, en vitrine, sur la table. Le client scanne le QR ou touche la plaque NFC avec son téléphone : sa carte est prête. Vous avez déjà un fichier clients ? Importez-le : chacun reçoit son invitation.", "On the counter, in the window, on the table. The customer scans the QR or taps the NFC plate with their phone: their card is ready. Already have a customer list? Import it: everyone gets an invitation.", "على الصندوق، في الواجهة، على الطاولة. يمسح الزبون رمز QR أو يلمس لوحة NFC بهاتفه فتصبح بطاقته جاهزة. لديك قائمة زبائن؟ استوردها: يتلقى كل واحد دعوته."],
    ["Scannez, récompensez, recommencez", "Scan, reward, repeat", "امسح، كافئ، كرّر"],
    ["À chaque passage, un scan. Vos clients reviennent pour leur récompense — et pour la suivante.", "One scan per visit. Customers come back for their reward — and the next one.", "مسح واحد في كل زيارة. يعود زبائنك من أجل مكافأتهم — والتي تليها."],
    ["Créer mon programme", "Create my programme", "أنشئ برنامجي"],
    ["Couleur", "Colour", "اللون"],
    ["10 = 1 offert", "10 = 1 free", "10 = 1 مجانًا"],
    ["+7 pts · 145 pts", "+7 pts · 145 pts", "+7 نقاط · 145 نقطة"],
    ["Marrakech", "Marrakesh", "مراكش"],
    ["Casablanca", "Casablanca", "الدار البيضاء"],
    ["Rabat", "Rabat", "الرباط"],
    ["Tanger", "Tangier", "طنجة"],
    ["Agadir", "Agadir", "أكادير"],
    ["Scannez,", "Scan,", "امسح،"],
    ["c'est offert", "it's on us", "إنه مجاني"],
    ["Café Zellige · Rejoindre le programme", "Café Zellige · Join the programme", "Café Zellige · انضم إلى البرنامج"],
    ["Carte ajoutée à Apple Wallet", "Card added to Apple Wallet", "تمت إضافة البطاقة إلى Apple Wallet"],

    // stats
    ["Des faits, pas des promesses", "Facts, not promises", "حقائق لا وعود"],
    ["La fidélité change tout", "Loyalty changes everything", "الولاء يغيّر كل شيء"],
    [`Ce que disent les études sur la rétention client — la logique même d'${B}.`, `What research says about customer retention — the very logic behind ${B}.`, `ما تقوله الدراسات عن الاحتفاظ بالزبائن — وهو جوهر فكرة ${B}.`],
    ["Il coûte jusqu'à cinq fois moins cher de garder un client que d'en conquérir un nouveau", "Keeping a customer can cost up to five times less than winning a new one", "الاحتفاظ بزبون قد يكلّف أقل بخمس مرات من كسب زبون جديد"],
    ["de bénéfices en plus — jusqu'à 95 % — pour 5 % de rétention gagnée", "more profit — up to 95% — for 5% more retention", "أرباح إضافية — حتى 95٪ — مقابل زيادة 5٪ في الاحتفاظ"],
    ["de dépenses en plus en moyenne pour un client fidèle face à un nouveau", "more spending on average from a loyal customer versus a new one", "إنفاق إضافي في المتوسط للزبون الوفي مقارنة بالزبون الجديد"],
    ["Souvent, 20 % de vos clients font 80 % de votre chiffre", "Often, 20% of your customers make 80% of your revenue", "غالبًا ما يحقق 20٪ من زبائنك 80٪ من رقم معاملاتك"],
    ["Principe de Pareto", "Pareto principle", "مبدأ باريتو"],

    // testimonials
    ["Ils en parlent", "They talk about it", "يتحدثون عنه"],
    ["Ce qu'en disent", "What", "ماذا يقول"],
    ["les commerçants", "merchants say", "التجار"],
    ["Témoignages illustratifs — prototype", "Illustrative testimonials — prototype", "شهادات توضيحية — نموذج تجريبي"],
    ["Personne n'a rien installé. Ils scannent, la carte est là. Aujourd'hui, un client sur deux est un habitué.", "Nobody installed anything. They scan, the card is there. Today, one customer in two is a regular.", "لم يثبّت أحد أي شيء. يمسحون الرمز فتظهر البطاقة. اليوم، زبون من كل اثنين زبون دائم."],
    ["En une semaine, plus de 250 clients ont pris la carte. Et ceux qui reviennent dépensent un peu plus.", "In one week, over 250 customers took the card. And those who come back spend a bit more.", "في أسبوع واحد، حصل أكثر من 250 زبونًا على البطاقة. ومن يعود ينفق أكثر قليلًا."],
    ["La carte est toujours dans leur téléphone. Ils ne l'oublient jamais, contrairement au carton.", "The card is always in their phone. They never forget it, unlike the paper one.", "البطاقة دائمًا في هاتفهم. لا ينسونها أبدًا، بخلاف البطاقة الورقية."],
    ["Le client scanne le QR à table et a sa carte avant même l'addition.", "Customers scan the QR at the table and have their card before the bill.", "يمسح الزبون الرمز على الطاولة ويحصل على بطاقته قبل الفاتورة."],
    ["La carte est à nos couleurs et l'équipe a compris le scan en cinq minutes.", "The card is in our colours and the team got the scan in five minutes.", "البطاقة بألواننا والفريق فهم طريقة المسح في خمس دقائق."],

    // pricing
    ["Un prix clair,", "One clear price,", "سعر واضح،"],
    ["par point de vente", "per location", "لكل نقطة بيع"],
    [`Toutes les fonctionnalités, sans option cachée : ${M} MAD par mois et par adresse. Vous ne payez que ce que vous exploitez.`, `Every feature, no hidden options: ${M} MAD per month per address. You only pay for what you run.`, `كل المميزات، بدون خيارات مخفية: ${M} درهم شهريًا لكل عنوان. تدفع فقط مقابل ما تستغله.`],
    ["Pour démarrer", "To get started", "للبداية"],
    [`Gratuit jusqu'à ${FREE} clients`, `Free up to ${FREE} customers`, `مجاني حتى ${FREE} زبونًا`],
    [`Tout est inclus, sans carte bancaire. Vous ne payez que le jour où votre ${FREE}e client s'inscrit.`, `Everything included, no credit card. You only pay the day your ${FREE}th customer signs up.`, `كل شيء مشمول، بدون بطاقة بنكية. تدفع فقط يوم يسجّل زبونك رقم ${FREE}.`],
    ["Scan, récompenses, notifications et relances", "Scans, rewards, notifications and reminders", "المسح، المكافآت، الإشعارات والتذكيرات"],
    ["Cartes Apple Wallet et Google Wallet", "Apple Wallet and Google Wallet cards", "بطاقات Apple Wallet وGoogle Wallet"],
    [`Plaque NFC en option : ${NFC} MAD, une seule fois`, `Optional NFC plate: ${NFC} MAD, one-off`, `لوحة NFC اختيارية: ${NFC} درهم، مرة واحدة`],
    ["Créer mon espace gratuit", "Create my free space", "أنشئ مساحتي المجانية"],
    [`Au-delà de ${FREE} clients`, `Beyond ${FREE} customers`, `أكثر من ${FREE} زبونًا`],
    ["Nombre de points de vente", "Number of locations", "عدد نقاط البيع"],
    ["point de vente", "location", "نقطة بيع"],
    ["points de vente", "locations", "نقاط بيع"],
    ["Retirer un point de vente", "Remove a location", "إزالة نقطة بيع"],
    ["Ajouter un point de vente", "Add a location", "إضافة نقطة بيع"],
    ["Mensuel", "Monthly", "شهري"],
    ["Semestriel", "6 months", "نصف سنوي"],
    ["Annuel", "Yearly", "سنوي"],
    ["Tout inclus", "All included", "كل شيء مشمول"],
    ["Tout inclus · TTC · sans surprise", "All included · tax incl. · no surprises", "كل شيء مشمول · شامل الضريبة · بدون مفاجآت"],
    ["MAD / mois", "MAD / month", "درهم / شهر"],
    [`${n(P.includedEmails)} emails par point de vente, chaque mois`, `${n(P.includedEmails)} emails per location, every month`, `${n(P.includedEmails)} رسالة بريد لكل نقطة بيع شهريًا`],
    ["Bienvenue, confirmations, relances automatiques. Les campagnes s'ajoutent par pack. Notifications push illimitées.", "Welcome, confirmations, automatic reminders. Campaigns are added by pack. Unlimited push notifications.", "ترحيب، تأكيدات، تذكيرات تلقائية. الحملات تُضاف عبر باقات. إشعارات غير محدودة."],
    ["Clients illimités", "Unlimited customers", "زبائن بلا حدود"],
    ["Carte digitale à votre image", "Digital card in your brand", "بطاقة رقمية على صورتك"],
    ["Apple Wallet & Google Wallet", "Apple Wallet & Google Wallet", "Apple Wallet وGoogle Wallet"],
    ["Menu de récompenses par paliers", "Tiered rewards menu", "قائمة مكافآت متدرجة"],
    ["Scan en caisse illimité, même hors-ligne", "Unlimited checkout scans, even offline", "مسح غير محدود عند الصندوق، حتى بدون إنترنت"],
    ["Accès employés limités et révocables", "Limited, revocable staff access", "صلاحيات موظفين محدودة وقابلة للإلغاء"],
    ["Notifications & campagnes email", "Notifications & email campaigns", "الإشعارات وحملات البريد"],
    ["Parrainage et invitations à laisser un avis", "Referrals and review invitations", "الإحالة ودعوات التقييم"],
    ["Statistiques en temps réel", "Real-time statistics", "إحصائيات مباشرة"],
    ["Formation de vos employés", "Staff training", "تدريب موظفيك"],
    [`Conseiller IA ${AI} & rappel à proximité`, `${AI} AI adviser & nearby reminder`, `المستشار الذكي ${AI} والتذكير عند الاقتراب`],
    ["Support prioritaire", "Priority support", "دعم ذو أولوية"],
    ["Commencer maintenant", "Start now", "ابدأ الآن"],
    ["Pour envoyer des campagnes", "To send campaigns", "لإرسال الحملات"],
    ["Pas de pack pour l'instant", "No pack for now", "بدون باقة حاليًا"],
    ["Les campagnes partent uniquement avec un pack, ajouté à votre abonnement sur le même prélèvement. Monter de pack est immédiat ; descendre ou arrêter prend effet au prélèvement suivant.", "Campaigns only go out with a pack, added to your subscription on the same payment. Upgrading is immediate; downgrading or stopping applies from the next payment.", "لا تُرسل الحملات إلا مع باقة تُضاف إلى اشتراكك في نفس الاقتطاع. الترقية فورية؛ التخفيض أو الإيقاف يسري من الاقتطاع التالي."],
    ["Sur devis", "On quote", "حسب عرض السعر"],
    ["Pour les besoins sur mesure : API avec pare-feu dédié, commande de cartes en grand volume, intégration caisse…", "For tailored needs: API with dedicated firewall, bulk card orders, POS integration…", "للاحتياجات الخاصة: واجهة API بجدار حماية مخصص، طلب بطاقات بكميات كبيرة، ربط بنظام الصندوق…"],
    ["API avec pare-feu dédié", "API with dedicated firewall", "واجهة API بجدار حماية مخصص"],
    ["Cartes physiques en grand volume", "Physical cards in bulk", "بطاقات مادية بكميات كبيرة"],
    ["Intégration à votre logiciel de caisse", "Integration with your POS software", "الربط ببرنامج الصندوق الخاص بك"],
    ["Demander mon tarif", "Request my price", "اطلب عرض سعري"],
    ["MAD", "MAD", "درهم"],
    ["· une seule fois", "· one-off", "· مرة واحدة"],
    ["Plaque NFC en acrylique", "Acrylic NFC plate", "لوحة NFC من الأكريليك"],
    ["Posée près de la caisse. Le client approche son téléphone et rejoint le programme — sans viser de QR.", "Placed by the till. Customers tap their phone and join the programme — no QR aiming.", "توضع قرب الصندوق. يقرّب الزبون هاتفه وينضم إلى البرنامج — دون مسح رمز QR."],
    ["Commander", "Order", "اطلب"],
    ["Le prix baisse avec la quantité.", "Price drops with quantity.", "السعر ينخفض مع الكمية."],
    ["Sans engagement", "No commitment", "بدون التزام"],
    ["Options", "Add-ons", "خيارات إضافية"],
    ["0", "0", "0"],
    ["Une autre question ?", "Another question?", "سؤال آخر؟"],
    ["Notre équipe vous répond du lundi au samedi, en français, en arabe ou en anglais.", "Our team answers Monday to Saturday, in French, Arabic or English.", "فريقنا يجيبك من الاثنين إلى السبت، بالفرنسية أو العربية أو الإنجليزية."],
    ["Nous écrire", "Message us", "راسلنا"],

    // FAQ
    ["Vous vous demandez", "You may be wondering", "ربما تتساءل"],
    ["Les questions", "The questions", "الأسئلة"],
    ["qu'on nous pose", "we get asked", "التي تُطرح علينا"],
    [`Combien coûte ${B} ?`, `How much does ${B} cost?`, `كم يكلّف ${B}؟`],
    [`C'est gratuit jusqu'à ${FREE} clients. Ensuite, ${P.monthlyPerLocation} MAD par mois et par point de vente, toutes fonctionnalités incluses. Les formules semestrielle et annuelle offrent des mois gratuits.`, `It's free up to ${FREE} customers. Then ${P.monthlyPerLocation} MAD per month per location, all features included. The 6-month and yearly plans include free months.`, `مجاني حتى ${FREE} زبونًا. بعد ذلك ${P.monthlyPerLocation} درهم شهريًا لكل نقطة بيع، مع كل المميزات. الاشتراكان نصف السنوي والسنوي يمنحان أشهرًا مجانية.`],
    ["Y a-t-il une période d'essai ?", "Is there a trial period?", "هل هناك فترة تجريبية؟"],
    [`Mieux : un espace gratuit sans limite de durée tant que vous restez sous ${FREE} clients. Aucune carte bancaire demandée.`, `Better: a free space with no time limit as long as you stay under ${FREE} customers. No credit card required.`, `أفضل من ذلك: مساحة مجانية بلا حدود زمنية ما دمت تحت ${FREE} زبونًا. لا حاجة لبطاقة بنكية.`],
    ["Suis-je engagé sur une durée ?", "Am I locked into a contract?", "هل أنا ملزم بمدة معينة؟"],
    ["Non pour le mensuel : vous arrêtez quand vous voulez. Les formules semestrielle et annuelle sont payées d'avance en échange des mois offerts.", "Not on monthly: stop whenever you want. The 6-month and yearly plans are paid upfront in exchange for the free months.", "لا في الاشتراك الشهري: توقف متى شئت. الاشتراكان نصف السنوي والسنوي يُدفعان مسبقًا مقابل الأشهر المجانية."],
    ["Mes clients doivent-ils installer une application ?", "Do my customers need to install an app?", "هل يجب على زبائني تثبيت تطبيق؟"],
    ["Non. La carte s'ajoute dans Apple Wallet ou Google Wallet, déjà présents sur leur téléphone. Sans wallet, elle reste accessible en page web.", "No. The card goes into Apple Wallet or Google Wallet, already on their phone. Without a wallet, it stays available as a web page.", "لا. تُضاف البطاقة إلى Apple Wallet أو Google Wallet الموجودين أصلًا في هاتفهم. وبدون محفظة، تبقى متاحة كصفحة ويب."],
    ["Ça marche sur iPhone et sur Android ?", "Does it work on iPhone and Android?", "هل يعمل على iPhone وAndroid؟"],
    ["Oui : Apple Wallet sur iPhone, Google Wallet sur Android, et une version web pour tous les autres cas.", "Yes: Apple Wallet on iPhone, Google Wallet on Android, and a web version for everything else.", "نعم: Apple Wallet على iPhone، وGoogle Wallet على Android، ونسخة ويب لباقي الحالات."],
    ["Combien de temps pour lancer mon programme ?", "How long to launch my programme?", "كم من الوقت لإطلاق برنامجي؟"],
    ["Environ deux minutes pour créer la carte. Comptez une courte formation pour votre équipe — elle est incluse.", "About two minutes to create the card. Plan a short training for your team — it's included.", "حوالي دقيقتين لإنشاء البطاقة. ثم تدريب قصير لفريقك — وهو مشمول."],
    ["Est-ce que je vois les données de mes clients ?", "Can I see my customers' data?", "هل أرى بيانات زبائني؟"],
    ["Vous voyez ce qui sert votre programme : prénom, visites, points, consentements. Les employés de caisse n'ont pas accès au fichier client.", "You see what serves your programme: first name, visits, points, consents. Checkout staff can't access the customer file.", "ترى ما يخدم برنامجك: الاسم، الزيارات، النقاط، الموافقات. موظفو الصندوق لا يصلون إلى ملف الزبائن."],
    ["Et si mon client change de téléphone ?", "What if my customer changes phone?", "وماذا لو غيّر زبوني هاتفه؟"],
    ["Il récupère sa carte avec son numéro ou son email. Ses points sont stockés chez nous, pas dans le téléphone.", "They recover their card with their number or email. Points are stored with us, not on the phone.", "يسترجع بطاقته برقمه أو بريده. النقاط محفوظة لدينا لا في الهاتف."],
    ["Et si internet coupe en caisse ?", "What if the internet cuts out at checkout?", "وماذا لو انقطع الإنترنت عند الصندوق؟"],
    ["La caisse continue de fonctionner. Les passages sont gardés sur l'appareil et synchronisés au retour du réseau.", "Checkout keeps working. Visits are kept on the device and synced when the network returns.", "يستمر الصندوق في العمل. تُحفظ الزيارات على الجهاز وتتزامن عند عودة الشبكة."],
    ["La plaque NFC est-elle obligatoire ?", "Is the NFC plate required?", "هل لوحة NFC إلزامية؟"],
    ["Non. Un simple QR code imprimé suffit. La plaque rend juste l'inscription encore plus rapide.", "No. A simple printed QR code is enough. The plate just makes joining even faster.", "لا. رمز QR مطبوع يكفي. اللوحة فقط تجعل التسجيل أسرع."],

    // final + footer
    ["Prêt à transformer", "Ready to turn", "مستعد لتحويل"],
    ["vos clients en habitués ?", "customers into regulars?", "زبائنك إلى زبائن أوفياء؟"],
    ["Créez votre programme en quelques minutes. Vos clients font le reste.", "Create your programme in minutes. Your customers do the rest.", "أنشئ برنامجك في دقائق. وزبائنك يتكفلون بالباقي."],
    [CONFIG.brand.tagline, "Loyalty that makes them want to come back.", "ولاء يجعلهم يرغبون في العودة."],
    ["À propos", "About", "من نحن"],
    ["Guide", "Guide", "الدليل"],
    ["Les commerces", "Businesses", "المحلات"],
    ["Confidentialité", "Privacy", "الخصوصية"],
    ["Conditions générales de vente", "Terms of sale", "الشروط العامة للبيع"],
    ["Mentions légales", "Legal notice", "الإشعار القانوني"],
    ["Fidélité restaurant & snack", "Restaurant & snack loyalty", "ولاء المطاعم والوجبات السريعة"],
    ["Fidélité café", "Café loyalty", "ولاء المقاهي"],
    ["Fidélité coiffeur & barbier", "Hairdresser & barber loyalty", "ولاء الحلاقين"],
    ["Fidélité institut de beauté", "Beauty salon loyalty", "ولاء صالونات التجميل"],
    ["Fidélité boulangerie", "Bakery loyalty", "ولاء المخابز"],
    ["Fidélité pharmacie", "Pharmacy loyalty", "ولاء الصيدليات"],
    ["Plaque NFC au Maroc", "NFC plate in Morocco", "لوحة NFC في المغرب"],
    [`© ${new Date().getFullYear()} ${B} · Prototype de démonstration`, `© ${new Date().getFullYear()} ${B} · Demo prototype`, `© ${new Date().getFullYear()} ${B} · نموذج تجريبي`],
    ["Fait avec", "Made with", "صُنع بـ"],
    ["au Maroc", "in Morocco", "في المغرب"],

    // gallery
    ["Commerces fictifs · démo", "Fictional businesses · demo", "محلات وهمية · عرض"],
    ["Une carte", "A card", "بطاقة"],
    ["pour chaque métier", "for every trade", "لكل مهنة"],
    ["Café, barbier, pharmacie, onglerie, burger… Cliquez sur une carte pour la voir côté client.", "Café, barber, pharmacy, nail salon, burger… Click a card to see the customer view.", "مقهى، حلاق، صيدلية، صالون أظافر، برغر… انقر على بطاقة لرؤيتها من جهة الزبون."],
    ["Tous", "All", "الكل"],
    ["Pharmacie", "Pharmacy", "صيدلية"],
    ["Barbier", "Barber", "حلاق"],
    ["Ongles", "Nails", "أظافر"],
    ["Restaurant", "Restaurant", "مطعم"],
    ["Coffee shop", "Coffee shop", "مقهى"],
    ["Boulangerie", "Bakery", "مخبزة"],
    ["Boutique", "Shop", "متجر"],
    ["Beauté", "Beauty", "تجميل"],
    ["Carte interactive", "Interactive card", "بطاقة تفاعلية"],
    ["Créer la carte de mon commerce", "Create my business card", "أنشئ بطاقة محلي"],

    // modals & contact
    ["20 minutes en visio ou en boutique. Formulaire de démonstration : rien n'est envoyé.", "20 minutes by video or in store. Demo form: nothing is sent.", "20 دقيقة عبر الفيديو أو في المحل. نموذج تجريبي: لا يُرسل أي شيء."],
    ["Votre prénom", "Your first name", "اسمك"],
    ["Nom du commerce", "Business name", "اسم المحل"],
    ["Téléphone", "Phone", "الهاتف"],
    ["Créneau préféré", "Preferred slot", "الموعد المفضل"],
    ["Demain matin", "Tomorrow morning", "غدًا صباحًا"],
    ["Demain après-midi", "Tomorrow afternoon", "غدًا بعد الظهر"],
    ["Cette semaine", "This week", "هذا الأسبوع"],
    ["Annuler", "Cancel", "إلغاء"],
    ["Réserver", "Book", "احجز"],
    ["Fermer", "Close", "إغلاق"],
    ["Écrivez-nous", "Write to us", "راسلنا"],
    ["Une question avant de vous lancer ? On répond en général en moins d'une heure, du lundi au samedi.", "A question before you start? We usually reply within an hour, Monday to Saturday.", "سؤال قبل أن تبدأ؟ نرد عادةً في أقل من ساعة، من الاثنين إلى السبت."],
    ["Coordonnées de démonstration : aucun message n'est envoyé.", "Demo contact details: no message is sent.", "بيانات اتصال تجريبية: لا تُرسل أي رسالة."],
  ];

  // Patterns for text that contains numbers or dates.
  const MONTHS = { "janv.": ["Jan.", "يناير"], janvier: ["January", "يناير"], "févr.": ["Feb.", "فبراير"], février: ["February", "فبراير"], mars: ["March", "مارس"], avril: ["April", "أبريل"], mai: ["May", "ماي"], juin: ["June", "يونيو"], juillet: ["July", "يوليوز"], "août": ["August", "غشت"], "sept.": ["Sept.", "شتنبر"], septembre: ["September", "شتنبر"], "oct.": ["Oct.", "أكتوبر"], octobre: ["October", "أكتوبر"], "nov.": ["Nov.", "نونبر"], novembre: ["November", "نونبر"], "déc.": ["Dec.", "دجنبر"], décembre: ["December", "دجنبر"] };
  const L = (i) => (i === "en" ? 0 : 1);
  const RX = [
    [/^([a-zéû.]+) (\d{4})$/i, (m, lg) => (MONTHS[m[1].toLowerCase()] ? MONTHS[m[1].toLowerCase()][L(lg)] + " " + m[2] : null)],
    [/^([\d\s]+) pts$/, (m, lg) => (lg === "en" ? m[1] + " pts" : m[1] + " نقطة")],
    [/^\+([\d\s]+) emails \/ mois$/, (m, lg) => (lg === "en" ? `+${m[1]} emails / month` : `+${m[1]} رسالة / شهر`)],
    [/^\+([\d\s]+) MAD \/ mois$/, (m, lg) => (lg === "en" ? `+${m[1]} MAD / month` : `+${m[1]} درهم / شهر`)],
    [/^([\d\s]+) (DH|MAD) \/ mois$/, (m, lg) => (lg === "en" ? `${m[1]} ${m[2]} / month` : `${m[1]} درهم / شهر`)],
    [/^0 MAD$/, (m, lg) => (lg === "en" ? "0 MAD" : "0 درهم")],
    [/^([\d\s]+) DH$/, (m, lg) => (lg === "en" ? m[1] + " DH" : m[1] + " درهم")],
  ];

  const norm = (s) => s.replace(/[\s  ]+/g, " ").trim();
  const dict = { en: new Map(), ar: new Map() };
  T.forEach(([fr, en, ar]) => { const k = norm(fr); dict.en.set(k, en); dict.ar.set(k, ar); });

  let lang = localStorage.getItem(KEY);
  if (!["fr", "en", "ar"].includes(lang)) lang = "fr";
  const PUBLIC = ["site", "gallery", "legal", "partners"];
  const active = () => lang !== "fr" && PUBLIC.includes(document.body.dataset.page);

  function t(fr) {
    if (lang === "fr") return fr;
    const k = norm(fr), hit = dict[lang].get(k);
    if (hit != null) return hit;
    for (const [re, fn] of RX) { const m = k.match(re); if (m) { const r = fn(m, lang); if (r) return r; } }
    return fr;
  }
  function trNode(node) {
    const v = node.nodeValue; if (!v || !v.trim()) return;
    const k = norm(v), out = t(k);
    if (out !== k) { const lead = /^\s/.test(v) ? " " : "", trail = /\s$/.test(v) ? " " : ""; node.nodeValue = lead + out + trail; }
  }
  function translate(el) {
    if (!active() || !el) return;
    if (el.nodeType === 3) return trNode(el);
    if (el.nodeType !== 1) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (x) => (x.parentElement && /^(SCRIPT|STYLE)$/.test(x.parentElement.tagName) ? 2 : 1) });
    const list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(trNode);
    [el, ...el.querySelectorAll("[placeholder],[aria-label],[title]")].forEach((e) => ["placeholder", "aria-label", "title"].forEach((a) => { if (e.hasAttribute && e.hasAttribute(a)) { const v = e.getAttribute(a), o = t(v); if (o !== v) e.setAttribute(a, o); } }));
  }
  function applyDoc() {
    const on = active();
    document.documentElement.lang = on ? lang : "fr";
    document.documentElement.dir = on && lang === "ar" ? "rtl" : "ltr";
  }
  const mo = new MutationObserver((ms) => { if (!active()) return; ms.forEach((m) => m.addedNodes.forEach(translate)); });

  window.I18N = {
    get lang() { return lang; },
    t,
    pick: (fr, en, ar) => (lang === "en" ? en : lang === "ar" ? ar : fr),
    apply(root) { applyDoc(); translate(root || document.body); translate(document.getElementById("modal-root")); },
    set(l) {
      if (!["fr", "en", "ar"].includes(l) || l === lang) return;
      lang = l; localStorage.setItem(KEY, l);
      dispatchEvent(new HashChangeEvent("hashchange"));
    },
    reset() { document.documentElement.lang = "fr"; document.documentElement.dir = "ltr"; },
  };
  mo.observe(document.body, { childList: true, subtree: true });
})();
