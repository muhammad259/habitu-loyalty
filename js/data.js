/* ============================================================
   DEMO DATA — fictitious businesses and customers, generated
   deterministically. Nothing here is real business data.
   ============================================================ */
(function () {
  let seed = 20261214;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const int = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const DAY = 864e5;
  const NOW = Date.now();
  const codeChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = (p = "H") => p + "-" + Array.from({ length: 6 }, () => pick(codeChars)).join("");

  const first = ["Yasmine", "Mehdi", "Salma", "Karim", "Imane", "Hamza", "Nour", "Ayoub", "Sara", "Othmane", "Leila", "Anas", "Kenza", "Reda", "Hiba", "Youssef", "Meryem", "Ilyas", "Zineb", "Adam", "Rania", "Soufiane", "Ghita", "Amine", "Chaimae", "Bilal", "Lina", "Taha", "Aya", "Nabil", "Houda", "Ismail", "Dounia", "Walid", "Fatima-Zahra", "Hicham", "Asmae", "Mourad", "Basma", "Zakaria", "Inès", "Driss", "Nadia", "Tarik", "Siham", "Rayan", "Malak", "Omar"];
  const last = ["B.", "E.", "A.", "L.", "M.", "T.", "K.", "R.", "H.", "S.", "Z.", "O.", "F.", "N."];

  /* ---------- The logged-in demo tenant ---------- */
  // Digital menu items: { id, cat, name, desc, price (DH), on (available today), tag }
  let miN = 0;
  const mi = (cat, list) => list.map(([name, desc, price, tag]) => ({ id: "m_" + ++miN, cat, name, desc, price, on: true, tag: tag || "" }));
  const zelligeMenu = [
    ...mi("Boissons chaudes", [["Espresso", "Café serré, torréfaction locale", 12], ["Nous-nous", "Moitié café, moitié lait, servi en verre", 15, "Populaire"], ["Cappuccino", "Espresso, lait mousseux, cacao", 20], ["Latte caramel", "Espresso, lait, caramel maison", 24, "Nouveau"], ["Thé à la menthe", "Thé vert, menthe fraîche, servi en théière", 14]]),
    ...mi("Boissons fraîches", [["Jus d'orange pressé", "Oranges du jour", 18], ["Avocat-amande", "Avocat, lait, amandes, miel", 28, "Populaire"], ["Limonade maison", "Citron, menthe, eau pétillante", 20]]),
    ...mi("Pâtisseries", [["Msemen au miel", "Crêpe feuilletée, miel, beurre", 10], ["Cornes de gazelle (×2)", "Pâte d'amande, fleur d'oranger", 14], ["Croissant", "Pur beurre", 9], ["Cheesecake", "Coulis de fruits rouges", 32]]),
    ...mi("Petit-déjeuner", [["Petit-déjeuner beldi", "Msemen, baghrir, amlou, olives, œuf, boisson chaude, jus", 45, "Populaire"], ["Petit-déjeuner continental", "Viennoiserie, pain, beurre, confiture, boisson chaude, jus", 38]]),
  ];
  zelligeMenu.find((x) => x.name === "Cheesecake").on = false;
  const barberMenu = [
    ...mi("Coupes", [["Coupe homme", "Shampoing, coupe, coiffage", 70, "Populaire"], ["Coupe + barbe", "Coupe complète et taille de barbe", 110], ["Coupe enfant", "Moins de 12 ans", 50]]),
    ...mi("Barbe", [["Taille de barbe", "Contours à la lame, huile", 50], ["Rasage traditionnel", "Serviette chaude, rasoir, baume", 70, "Nouveau"]]),
    ...mi("Soins", [["Soin visage", "Nettoyage, gommage, masque", 120], ["Coloration", "Cheveux ou barbe", 150]]),
  ];

  const business = {
    menu: zelligeMenu,
    id: "biz_zellige",
    name: "Café Zellige",
    category: "cafe",
    city: "Casablanca",
    color: "#8A3B12",
    accent: "#F6C27A",
    logo: "CZ",
    email: "contact@cafe-zellige.demo",
    phone: "+212 5 22 00 00 00",
    address: "12 rue Ibnou Mounir, Maârif, Casablanca",
    owner: "Nadia El Amrani",
    plan: { status: "active", period: "yearly", locations: 2, renews: NOW + 211 * DAY, emailPack: "p10" },
    googleReviewUrl: "https://g.page/r/demo-cafe-zellige/review",
    createdAt: NOW - 230 * DAY,
    setup: null,               // null = setup finished; an object = "finish setup" checklist after sign-up
  };

  const locations = [
    { id: "loc_maarif", name: "Maârif", address: "12 rue Ibnou Mounir, Casablanca", staff: 3, active: true, nfc: true, nfcCode: "zellige-maarif", nfcWritten: NOW - 150 * DAY },
    { id: "loc_gauthier", name: "Gauthier", address: "48 bd d'Anfa, Casablanca", staff: 2, active: true, nfc: false },
  ];

  const staff = [
    { id: "st_1", name: "Nadia El Amrani", email: "nadia@cafe-zellige.demo", role: "owner", location: "Toutes", status: "active", pin: "••••", lastSeen: NOW - 2 * 3600e3, avatar: "NA" },
    { id: "st_2", name: "Yassine Berrada", email: "yassine@cafe-zellige.demo", role: "manager", location: "Maârif", status: "active", pin: "••••", lastSeen: NOW - 5 * 3600e3, avatar: "YB" },
    { id: "st_3", name: "Salma Ouazzani", email: "salma@cafe-zellige.demo", role: "cashier", location: "Maârif", status: "active", pin: "••••", lastSeen: NOW - 20 * 60e3, avatar: "SO" },
    { id: "st_4", name: "Omar Tazi", email: "omar@cafe-zellige.demo", role: "cashier", location: "Gauthier", status: "active", pin: "••••", lastSeen: NOW - 26 * 3600e3, avatar: "OT" },
    { id: "st_5", name: "Hajar Lahlou", email: "hajar@cafe-zellige.demo", role: "cashier", location: "Gauthier", status: "invited", pin: "—", lastSeen: null, avatar: "HL" },
  ];

  // Google reviews are asked for, never rewarded (Google's review policy forbids incentives).
  const program = {
    type: "points",            // "points" | "stamps"
    earnRate: 1,               // points ...
    earnPer: 10,               // ... per X DH spent
    minPurchase: 20,
    stampsGoal: 9,
    welcomeBonus: 10,
    referralBonus: 30,
    birthdayBonus: 25,
    expiryMonths: 12,
    status: "active",
  };

  const rewards = [
    { id: "rw_1", title: "Café offert", desc: "Espresso, américano ou thé à la menthe.", cost: 60, emoji: "☕", active: true, limit: "1 / visite", redeemed: 184 },
    { id: "rw_2", title: "Viennoiserie offerte", desc: "Croissant, pain au chocolat ou msemen.", cost: 90, emoji: "🥐", active: true, limit: "1 / visite", redeemed: 121 },
    { id: "rw_3", title: "Petit-déj Zellige", desc: "Boisson chaude + jus d'orange + assiette marocaine.", cost: 250, emoji: "🍳", active: true, limit: "1 / semaine", redeemed: 47 },
    { id: "rw_4", title: "-20 % sur l'addition", desc: "Valable sur place, hors boissons alcoolisées.", cost: 400, emoji: "🏷️", active: true, limit: "1 / mois", redeemed: 19 },
    { id: "rw_5", title: "Mug collector", desc: "Le mug Zellige en céramique de Safi.", cost: 700, emoji: "🫖", active: false, limit: "Stock : 12", redeemed: 6 },
  ];

  /* ---------- Customers + transactions (one generator, used by both demo businesses) ---------- */
  function makeCustomers({ count, prog, rews, cashiers, locs, minAmount, maxAmount, maxVisits, idPrefix, codePrefix }) {
    const customers = [], transactions = [];
    const stamps = prog.type === "stamps";
    for (let i = 0; i < count; i++) {
      const fn = first[(i * 7) % first.length];
      const joined = NOW - int(3, 225) * DAY;
      const visits = int(1, maxVisits);
      const lastVisit = Math.max(joined, NOW - int(0, 75) * DAY - int(0, 20) * 3600e3);
      const c = {
        id: idPrefix + (i + 1),
        code: code(codePrefix),
        name: fn + " " + pick(last),
        email: fn.toLowerCase().replace(/[^a-z]/g, "") + "•••@gmail.com",
        phone: "+212 6 •• •• " + int(10, 99) + " " + int(10, 99),
        joined, lastVisit, prevVisit: null, visits,
        points: 0, lifetime: 0, spent: 0,
        wallet: pick(["apple", "apple", "google", "google", "web"]),
        location: rnd() > .35 || !locs[1] ? locs[0] : locs[1],
        consentMarketing: rnd() > .22,
        birthday: rnd() > .5 ? `${int(1, 28)}/${int(1, 12)}` : null,
        referrals: rnd() > .8 ? int(1, 3) : 0,
        reviewed: rnd() > .6,
        source: pick(["qr", "qr", "nfc", "nfc", "pos", "import"]),
      };
      // History. A change can never take the balance below zero, so every
      // transaction records the change that really happened (balance = sum of transactions).
      let t = joined, bal = 0;
      const push = (type, pts, amount, note, at) => {
        const real = Math.max(pts, -bal); bal += real; c.points = bal; if (real > 0) c.lifetime += real;
        transactions.push({ id: "tx_" + idPrefix + (transactions.length + 1), ref: "R" + (codePrefix === "H" ? 100000 : 500000) + transactions.length, customerId: c.id, type, points: real, amount, note, staff: type === "welcome" || type === "referral" ? "Automatique" : pick(cashiers), location: c.location, at, status: "ok" });
      };
      push("welcome", prog.welcomeBonus, 0, "Bonus de bienvenue", t);
      const step = (lastVisit - joined) / Math.max(1, visits);
      for (let v = 0; v < visits; v++) {
        t = joined + step * (v + 1) + int(0, 3) * 3600e3;
        const amount = int(minAmount, maxAmount);
        c.spent += amount;
        if (v === visits - 1) c.prevVisit = joined + step * v;
        push("earn", stamps ? 1 : Math.floor(amount / prog.earnPer) * prog.earnRate, amount, "Achat en caisse", t);
        const cheapest = Math.min(...rews.filter((x) => x.active).map((x) => x.cost));
        if (bal >= cheapest && rnd() > (stamps ? .45 : .72)) {
          const r = rews.filter((x) => x.cost <= bal && x.active).sort((a, b) => b.cost - a.cost)[0];
          if (r) push("redeem", -r.cost, 0, r.title, t + 60e3);
        }
      }
      if (c.referrals) push("referral", prog.referralBonus * c.referrals, 0, `Parrainage ×${c.referrals}`, joined + 9 * DAY);
      if (i % 11 === 3) push("refund", stamps ? -1 : -int(2, 6), -int(20, 60), "Remboursement achat", lastVisit - 3600e3);
      if (i % 13 === 5) push("adjust", stamps ? -1 : -5, 0, "Correction erreur de saisie", lastVisit - 7200e3);
      customers.push(c);
    }
    return { customers, transactions };
  }

  const { customers, transactions } = makeCustomers({ count: 132, prog: program, rews: rewards, cashiers: ["Salma Ouazzani", "Omar Tazi", "Yassine Berrada"], locs: ["Maârif", "Gauthier"], minAmount: 22, maxAmount: 180, maxVisits: 38, idPrefix: "cu_", codePrefix: "H" });
  // A few named "hero" customers used in demos
  customers[0].name = "Yasmine Benali";
  if (customers[0].points < 145) { // keep balances = sum of transactions (audit rule)
    const diff = 145 - customers[0].points;
    transactions.push({ id: "tx_cu_hero", ref: "R199999", customerId: customers[0].id, type: "earn", points: diff, amount: diff * program.earnPer, note: "Achat en caisse", staff: "Salma Ouazzani", location: "Maârif", at: NOW - 2 * DAY, status: "ok" });
    customers[0].points = 145; customers[0].lifetime += diff; customers[0].spent += diff * program.earnPer; customers[0].visits += 1; customers[0].prevVisit = customers[0].lastVisit; customers[0].lastVisit = NOW - 2 * DAY;
  }
  customers[0].birthday = "14/3";
  customers[1].name = "Mehdi El Fassi";
  customers[2].name = "Salma Kettani";

  transactions.sort((a, b) => b.at - a.at);

  const campaigns = [
    { id: "cp_1", name: "Le retour du café du matin", channel: "push", audience: "Inactifs 30 j", sent: 212, opened: 141, returned: 38, status: "sent", at: NOW - 3 * DAY },
    { id: "cp_2", name: "Ramadan : ftour offert à 300 pts", channel: "email", audience: "Tous les clients", sent: 1290, opened: 604, returned: 97, status: "sent", at: NOW - 40 * DAY },
    { id: "cp_3", name: "Plus que 20 pts avant votre café", channel: "push", audience: "Proches d'une récompense", sent: 86, opened: 77, returned: 31, status: "sent", at: NOW - 9 * DAY },
    { id: "cp_4", name: "Joyeux anniversaire 🎂", channel: "email", audience: "Anniversaires du mois", sent: 0, opened: 0, returned: 0, status: "automatic", at: NOW },
    { id: "cp_5", name: "Nouveau : latte pistache", channel: "push", audience: "VIP", sent: 0, opened: 0, returned: 0, status: "scheduled", at: NOW + 2 * DAY },
  ];

  const automations = [
    { id: "au_welcome", name: "Message de bienvenue", desc: "Envoyé dès que la carte est ajoutée au wallet.", channel: "push + email", on: true, stat: "98 % délivrés" },
    { id: "au_near", name: "Récompense presque débloquée", desc: "Quand il manque moins de 20 % des points.", channel: "push", on: true, stat: "41 % reviennent sous 7 j" },
    { id: "au_inactive", name: "Relance des clients absents", desc: "Après 30 jours sans visite, avec un bonus de 10 pts.", channel: "push + email", on: true, stat: "18 % reviennent" },
    { id: "au_birthday", name: "Anniversaire", desc: "Le jour J, 25 points offerts.", channel: "email", on: true, stat: "62 % d'ouverture" },
    { id: "au_review", name: "Invitation à laisser un avis Google", desc: "Après la 3e visite, un lien vers votre fiche Google. Aucune récompense n'est liée à l'avis (règle Google).", channel: "push", on: true, stat: "74 nouveaux avis" },
    { id: "au_nearby", name: "Notification à proximité", desc: "La carte s'affiche sur l'écran verrouillé près de la boutique (≈ 100 m).", channel: "wallet", on: false, stat: "Nécessite la géoloc. du pass" },
  ];

  /* ---------- Second demo business: a 10-stamp card (same owner account) ---------- */
  const barberProgram = { type: "stamps", earnRate: 1, earnPer: 10, minPurchase: 50, stampsGoal: 10, welcomeBonus: 1, referralBonus: 1, birthdayBonus: 1, expiryMonths: 12, status: "active" };
  const barberRewards = [
    { id: "rb_1", title: "Coupe offerte", desc: "Coupe classique ou dégradé, au choix.", cost: 10, emoji: "✂️", active: true, limit: "1 / visite", redeemed: 0 },
    { id: "rb_2", title: "Soin barbe offert", desc: "Taille, serviette chaude et huile.", cost: 6, emoji: "🧔", active: true, limit: "1 / visite", redeemed: 0 },
  ];
  const barberGen = makeCustomers({ count: 64, prog: barberProgram, rews: barberRewards, cashiers: ["Anas Lahlou", "Reda Kabbaj"], locs: ["Agdal"], minAmount: 60, maxAmount: 160, maxVisits: 24, idPrefix: "cb_", codePrefix: "B" });
  const bc = barberGen.customers;
  bc[0].name = "Youssef Amrani";
  if (bc[0].points !== 7) { const diff = 7 - bc[0].points; barberGen.transactions.push({ id: "tx_cb_hero", ref: "R599999", customerId: bc[0].id, type: "adjust", points: diff, amount: 0, note: "Reprise de la carte papier (tampons existants)", staff: "Nadia El Amrani", location: "Agdal", at: NOW - 20 * DAY, status: "ok" }); bc[0].points = 7; if (diff > 0) bc[0].lifetime += diff; }
  bc[0].lastVisit = NOW - 3 * DAY;
  barberGen.transactions.forEach((t) => { if (t.type === "redeem") { const r = barberRewards.find((x) => x.title === t.note); if (r) r.redeemed++; } });
  barberGen.transactions.sort((a, b) => b.at - a.at);
  const barber = {
    business: { menu: barberMenu, id: "biz_barber", name: "Atlas Barber Club", category: "barber", city: "Rabat", color: "#1C1B1A", accent: "#E9C46A", logo: "AB", email: "contact@atlas-barber.demo", phone: "+212 5 37 00 00 00", address: "7 avenue de France, Agdal, Rabat", owner: "Nadia El Amrani", plan: { status: "active", period: "monthly", locations: 1, renews: NOW + 18 * DAY, emailPack: "" }, googleReviewUrl: "https://g.page/r/demo-atlas-barber/review", createdAt: NOW - 120 * DAY, setup: null },
    locations: [{ id: "loc_agdal", name: "Agdal", address: "7 avenue de France, Rabat", staff: 3, active: true, nfc: true, nfcCode: "atlas-agdal", nfcWritten: NOW - 100 * DAY }],
    staff: [
      { id: "sb_1", name: "Nadia El Amrani", email: "nadia@cafe-zellige.demo", role: "owner", location: "Toutes", status: "active", pin: "••••", lastSeen: NOW - 26 * 3600e3, avatar: "NA" },
      { id: "sb_2", name: "Anas Lahlou", email: "anas@atlas-barber.demo", role: "cashier", location: "Agdal", status: "active", pin: "••••", lastSeen: NOW - 50 * 60e3, avatar: "AL" },
      { id: "sb_3", name: "Reda Kabbaj", email: "reda@atlas-barber.demo", role: "manager", location: "Agdal", status: "active", pin: "••••", lastSeen: NOW - 4 * 3600e3, avatar: "RK" },
    ],
    program: barberProgram, rewards: barberRewards, customers: bc, transactions: barberGen.transactions,
    campaigns: [
      { id: "cb_cp1", name: "Un tampon doublé ce mardi", channel: "push", audience: "Tous les clients", sent: 48, opened: 39, returned: 14, status: "sent", at: NOW - 6 * DAY },
      { id: "cb_cp2", name: "Votre coupe offerte vous attend", channel: "push", audience: "Proches d'une récompense", sent: 0, opened: 0, returned: 0, status: "automatic", at: NOW },
    ],
    automations: automations.map((a) => ({ ...a, stat: a.id === "au_review" ? "21 nouveaux avis" : a.stat })),
    apiKeys: [], invoices: [{ id: "FAC-2026-0302", date: NOW - 12 * DAY, label: "Mensuel · 1 point de vente", amount: 397, status: "paid" }],
  };

  /* ---------- Demo cards for the marketing page & card gallery ---------- */
  const showcase = [
    { id: "pharma", name: "Pharmacie Al Amal", cat: "Pharmacie", color: "#0F6B4F", accent: "#9BE7C4", logo: "✚", points: 45, toNext: 55, since: "juin 2026", code: "H-6H4BSM", reward: "Trousse soin offerte", img: "pharma" },
    { id: "barber", name: "Atlas Barber Club", cat: "Barbier", color: "#1C1B1A", accent: "#E9C46A", logo: "AB", points: 7, toNext: 3, since: "août 2026", code: bc[0].code, reward: "Coupe offerte", img: "barber", stamps: 7, goal: 10 },
    { id: "nails", name: "Studio Rosa Nails", cat: "Ongles", color: "#5B2A4E", accent: "#F4B6D2", logo: "RN", points: 120, toNext: 30, since: "octobre 2026", code: "H-ZBSQUC", reward: "Pose semi offerte", img: "nails" },
    { id: "burger", name: "Burger Médina", cat: "Restaurant", color: "#B3261E", accent: "#FFD166", logo: "BM", points: 6, toNext: 4, since: "mars 2026", code: "H-BM42KQ", reward: "Menu offert", img: "burger", stamps: 6, goal: 10 },
    { id: "cafe", name: "Café Zellige", cat: "Coffee shop", color: "#8A3B12", accent: "#F6C27A", logo: "CZ", points: 145, toNext: 15, since: "mai 2026", code: customers[0].code, reward: "Café offert", img: "cafe" },
  ];

  /* ---------- Super admin (platform) ---------- */
  const cities = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Kénitra", "Oujda", "Tétouan", "Meknès"];
  const bizNames = ["Café Zellige", "Burger Médina", "Atlas Barber Club", "Studio Rosa Nails", "Pharmacie Al Amal", "Pâtisserie Dar Lhlou", "Tacos Corner", "Spa Hammam Nour", "Le Comptoir Bleu", "Pizza Napoli Rabat", "Coiffure Lalla", "Boulangerie Amandine", "Matcha Lab", "Sushi Kaze", "Optique Vision+", "Fit Club Agdal", "Juice Bar Riad", "Librairie Al Kitab", "Glacier Gelato", "Kebab Istanbul", "Nail Bar Gueliz", "Barber 1920", "Café Oasis", "Poke Bowl Tanger", "Crêperie Bretonne", "Patisserie Lina", "Vape & Co", "Fleuriste Yasmine"];
  const platformBusinesses = bizNames.map((n, i) => {
    const status = i === 0 ? "active" : pick(["active", "active", "active", "active", "trial", "trial", "past_due", "suspended"]);
    const locs = status === "trial" ? 1 : pick([1, 1, 1, 2, 2, 3]);
    return {
      id: "biz_" + (i + 1), name: n, city: pick(cities), category: pick(CONFIG.categories).id,
      owner: pick(first) + " " + pick(last), email: n.toLowerCase().replace(/[^a-z]/g, "").slice(0, 12) + "@demo.ma",
      status, period: status === "trial" ? null : pick(["monthly", "monthly", "semester", "yearly"]), locations: locs,
      customers: status === "trial" ? int(3, 29) : int(60, 2400), createdAt: NOW - int(5, 400) * DAY,
      lastActive: NOW - int(0, 30) * 3600e3 * (status === "suspended" ? 40 : 1), apiCalls: rnd() > .7 ? int(200, 40000) : 0,
    };
  });
  platformBusinesses[0].customers = customers.length; platformBusinesses[0].locations = 2; platformBusinesses[0].period = "yearly";
  Object.assign(platformBusinesses[2], { status: "active", customers: bc.length, locations: 1, period: "monthly", city: "Rabat", category: "barber", owner: "Nadia El Amrani" });

  const tickets = [
    { id: "T-1042", biz: "Burger Médina", subject: "La carte ne s'ajoute pas sur un Xiaomi", prio: "high", status: "open", at: NOW - 2 * 3600e3 },
    { id: "T-1041", biz: "Spa Hammam Nour", subject: "Changer le logo de la carte", prio: "low", status: "open", at: NOW - 7 * 3600e3 },
    { id: "T-1039", biz: "Tacos Corner", subject: "Facture semestrielle à renvoyer", prio: "medium", status: "pending", at: NOW - 30 * 3600e3 },
    { id: "T-1036", biz: "Atlas Barber Club", subject: "Former 2 nouveaux employés", prio: "medium", status: "open", at: NOW - 52 * 3600e3 },
    { id: "T-1030", biz: "Matcha Lab", subject: "Import CSV de 800 clients", prio: "low", status: "closed", at: NOW - 5 * DAY },
  ];

  const audit = [
    { at: NOW - 12 * 60e3, who: "admin@habitu", what: "Plan prolongé de 14 j", target: "Tacos Corner" },
    { at: NOW - 3 * 3600e3, who: "système", what: "Échec de prélèvement (2e tentative)", target: "Kebab Istanbul" },
    { at: NOW - 6 * 3600e3, who: "admin@habitu", what: "Compte suspendu (impayé 30 j)", target: "Vape & Co" },
    { at: NOW - 26 * 3600e3, who: "système", what: "Clé API révoquée par le commerçant", target: "Sushi Kaze" },
    { at: NOW - 50 * 3600e3, who: "support@habitu", what: "Accès lecture accordé (ticket T-1036)", target: "Atlas Barber Club" },
  ];

  /* ---------- Partner / reseller programme (fictitious) ---------- */
  const partners = [
    { id: "pa_1", name: "Atlas Digital", type: "agency", city: "Casablanca", contact: "Omar Bennani", email: "omar@atlas-digital.demo", since: NOW - 210 * DAY, status: "active", clients: ["Burger Médina", "Tacos Corner", "Sushi Kaze", "Poke Bowl Tanger"] },
    { id: "pa_2", name: "Caisse Pro Maroc", type: "pos", city: "Rabat", contact: "Salma Idrissi", email: "salma@caissepro.demo", since: NOW - 140 * DAY, status: "active", clients: ["Pizza Napoli Rabat", "Fit Club Agdal", "Boulangerie Amandine"] },
    { id: "pa_3", name: "Hicham Ouali (freelance)", type: "consultant", city: "Marrakech", contact: "Hicham Ouali", email: "hicham@ouali.demo", since: NOW - 45 * DAY, status: "active", clients: ["Juice Bar Riad"] },
  ];
  // Give each partner paying businesses from the platform list (not the two full demo businesses).
  const paying = platformBusinesses.filter((b, i) => i > 2 && b.period && b.status === "active").map((b) => b.name);
  partners[0].clients = paying.slice(0, 4); partners[1].clients = paying.slice(4, 7); partners[2].clients = paying.slice(7, 8);
  const partnerApps = [
    { id: "pq_1", name: "Studio Web Tanger", type: "agency", city: "Tanger", contact: "Leila Amrani", email: "leila@studioweb.demo", network: "10 à 50", at: NOW - 20 * 3600e3, status: "pending" },
    { id: "pq_2", name: "Comptabilité Benjelloun", type: "consultant", city: "Fès", contact: "Karim Benjelloun", email: "karim@benjelloun.demo", network: "50 et +", at: NOW - 3 * DAY, status: "pending" },
  ];

  const apiKeys = [
    { id: "key_1", name: "Caisse Sunmi — Maârif", prefix: "hb_live_7Qx2", created: NOW - 80 * DAY, lastUsed: NOW - 25 * 60e3, status: "active" },
    { id: "key_2", name: "Site de commande", prefix: "hb_live_k91L", created: NOW - 30 * DAY, lastUsed: NOW - 2 * DAY, status: "active" },
    { id: "key_3", name: "Ancien test", prefix: "hb_test_0aZ4", created: NOW - 120 * DAY, lastUsed: NOW - 90 * DAY, status: "revoked" },
  ];

  const invoices = [
    { id: "FAC-2026-0112", date: NOW - 154 * DAY, label: "Annuel · 2 points de vente", amount: 7000, status: "paid" },
    { id: "FAC-2026-0187", date: NOW - 120 * DAY, label: "Pack +10 000 emails", amount: 200, status: "paid" },
    { id: "FAC-2026-0201", date: NOW - 90 * DAY, label: "Pack +10 000 emails", amount: 200, status: "paid" },
    { id: "FAC-2026-0233", date: NOW - 60 * DAY, label: "Plaque NFC acrylique ×2", amount: 300, status: "paid" },
    { id: "FAC-2026-0260", date: NOW - 30 * DAY, label: "Pack +10 000 emails", amount: 200, status: "paid" },
    { id: "FAC-2026-0291", date: NOW - 1 * DAY, label: "Pack +10 000 emails", amount: 200, status: "due" },
  ];

  window.SEED = { business, locations, staff, program, rewards, customers, transactions, campaigns, automations, showcase, platformBusinesses, tickets, audit, partners, partnerApps, apiKeys, invoices, NOW, DAY, tenantId: "biz_zellige", tenants: { biz_barber: barber } };
  window.makeCode = code;
})();
