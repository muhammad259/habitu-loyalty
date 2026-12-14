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
  const business = {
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
  };

  const locations = [
    { id: "loc_maarif", name: "Maârif", address: "12 rue Ibnou Mounir, Casablanca", staff: 3, active: true, nfc: true },
    { id: "loc_gauthier", name: "Gauthier", address: "48 bd d'Anfa, Casablanca", staff: 2, active: true, nfc: false },
  ];

  const staff = [
    { id: "st_1", name: "Nadia El Amrani", email: "nadia@cafe-zellige.demo", role: "owner", location: "Toutes", status: "active", pin: "••••", lastSeen: NOW - 2 * 3600e3, avatar: "NA" },
    { id: "st_2", name: "Yassine Berrada", email: "yassine@cafe-zellige.demo", role: "manager", location: "Maârif", status: "active", pin: "••••", lastSeen: NOW - 5 * 3600e3, avatar: "YB" },
    { id: "st_3", name: "Salma Ouazzani", email: "salma@cafe-zellige.demo", role: "cashier", location: "Maârif", status: "active", pin: "••••", lastSeen: NOW - 20 * 60e3, avatar: "SO" },
    { id: "st_4", name: "Omar Tazi", email: "omar@cafe-zellige.demo", role: "cashier", location: "Gauthier", status: "active", pin: "••••", lastSeen: NOW - 26 * 3600e3, avatar: "OT" },
    { id: "st_5", name: "Hajar Lahlou", email: "hajar@cafe-zellige.demo", role: "cashier", location: "Gauthier", status: "invited", pin: "—", lastSeen: null, avatar: "HL" },
  ];

  const program = {
    type: "points",            // "points" | "stamps"
    earnRate: 1,               // points ...
    earnPer: 10,               // ... per X DH spent
    minPurchase: 20,
    stampsGoal: 9,
    welcomeBonus: 10,
    referralBonus: 30,
    reviewBonus: 15,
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

  /* ---------- Customers + transactions ---------- */
  const customers = [];
  const transactions = [];
  const staffCashiers = ["Salma Ouazzani", "Omar Tazi", "Yassine Berrada"];
  for (let i = 0; i < 132; i++) {
    const fn = first[(i * 7) % first.length];
    const joined = NOW - int(3, 225) * DAY;
    const visits = int(1, 38);
    const lastVisit = Math.max(joined, NOW - int(0, 75) * DAY - int(0, 20) * 3600e3);
    const c = {
      id: "cu_" + (i + 1),
      code: code(),
      name: fn + " " + pick(last),
      email: fn.toLowerCase().replace(/[^a-z]/g, "") + "•••@gmail.com",
      phone: "+212 6 •• •• " + int(10, 99) + " " + int(10, 99),
      joined, lastVisit, visits,
      points: 0, lifetime: 0, spent: 0,
      wallet: pick(["apple", "apple", "google", "google", "web"]),
      location: rnd() > .35 ? "Maârif" : "Gauthier",
      consentMarketing: rnd() > .22,
      birthday: rnd() > .5 ? `${int(1, 28)}/${int(1, 12)}` : null,
      referrals: rnd() > .8 ? int(1, 4) : 0,
      reviewed: rnd() > .6,
    };
    // build a history
    let t = joined, bal = 0;
    const push = (type, pts, amount, note, at) => {
      bal += pts; c.points = bal; if (pts > 0) c.lifetime += pts;
      transactions.push({ id: "tx_" + (transactions.length + 1), ref: "R" + (100000 + transactions.length), customerId: c.id, type, points: pts, amount, note, staff: type === "welcome" || type === "referral" || type === "review" ? "Automatique" : pick(staffCashiers), location: c.location, at, status: "ok" });
    };
    push("welcome", program.welcomeBonus, 0, "Bonus de bienvenue", t);
    const step = (lastVisit - joined) / Math.max(1, visits);
    for (let v = 0; v < visits; v++) {
      t = joined + step * (v + 1) + int(0, 3) * 3600e3;
      const amount = int(22, 180);
      c.spent += amount;
      push("earn", Math.floor(amount / program.earnPer) * program.earnRate, amount, "Achat en caisse", t);
      if (bal >= 60 && rnd() > .72) {
        const r = rewards.filter((x) => x.cost <= bal && x.active).sort((a, b) => b.cost - a.cost)[0];
        if (r) push("redeem", -r.cost, 0, r.title, t + 60e3);
      }
    }
    if (c.reviewed) push("review", program.reviewBonus, 0, "Bonus avis Google", joined + 2 * DAY);
    if (c.referrals) push("referral", program.referralBonus * c.referrals, 0, `Parrainage ×${c.referrals}`, joined + 9 * DAY);
    if (i % 11 === 3) push("refund", -int(2, 6), -int(20, 60), "Remboursement achat", lastVisit - 3600e3);
    if (i % 13 === 5) push("adjust", -5, 0, "Correction erreur de saisie", lastVisit - 7200e3);
    customers.push(c);
  }
  // A few named "hero" customers used in demos
  customers[0].name = "Yasmine Benali";
  if (customers[0].points < 145) { // keep balances = sum of transactions (audit rule)
    const diff = 145 - customers[0].points;
    transactions.push({ id: "tx_" + (transactions.length + 1), ref: "R" + (100000 + transactions.length), customerId: customers[0].id, type: "earn", points: diff, amount: diff * program.earnPer, note: "Achat en caisse", staff: "Salma Ouazzani", location: "Maârif", at: NOW - 2 * DAY, status: "ok" });
    customers[0].points = 145; customers[0].lifetime += diff; customers[0].spent += diff * program.earnPer; customers[0].visits += 1; customers[0].lastVisit = NOW - 2 * DAY;
  }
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
    { id: "au_review", name: "Invitation à laisser un avis", desc: "Après la 3e visite. Bonus versé que l'avis soit positif ou non.", channel: "push", on: true, stat: "74 nouveaux avis" },
    { id: "au_nearby", name: "Notification à proximité", desc: "La carte s'affiche sur l'écran verrouillé près de la boutique (≈ 100 m).", channel: "wallet", on: false, stat: "Nécessite la géoloc. du pass" },
  ];

  /* ---------- Demo cards for the marketing page & card gallery ---------- */
  const showcase = [
    { id: "pharma", name: "Pharmacie Al Amal", cat: "Pharmacie", color: "#0F6B4F", accent: "#9BE7C4", logo: "✚", points: 45, toNext: 55, since: "juin 2026", code: "H-6H4BSM", reward: "Trousse soin offerte", img: "pharma" },
    { id: "barber", name: "Atlas Barber Club", cat: "Barbier", color: "#1C1B1A", accent: "#E9C46A", logo: "AB", points: 85, toNext: 15, since: "août 2026", code: "H-GGUHY8", reward: "Coupe offerte", img: "barber", stamps: 8, goal: 10 },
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

  window.SEED = { business, locations, staff, program, rewards, customers, transactions, campaigns, automations, showcase, platformBusinesses, tickets, audit, apiKeys, invoices, NOW, DAY };
  window.makeCode = code;
})();
