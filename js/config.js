/* Product + commercial configuration. Everything commercial lives here so
   prices, limits and packs are never hard-coded inside screens.
   Values are REFERENCE values from the brief, not confirmed offers. */
window.CONFIG = {
  brand: {
    name: "Habitu",
    tagline: "La fidélité qui donne envie de revenir.",
    ai: "Habi",            // AI adviser name
    country: "Maroc",
    currency: "MAD",
    currencyShort: "DH",
    supportPhone: "+212 6 00 00 00 00 (démo)",
    // Real contact channels for the floating contact button. Leave empty in the demo:
    // fill them in (e.g. whatsapp: "2126XXXXXXXX", instagram: "habitu.ma", email: "bonjour@...")
    // and the buttons open the real WhatsApp chat / Instagram profile / email app.
    contact: { whatsapp: "", instagram: "", email: "" },
  },
  pricing: {
    freeCustomers: 30,
    monthlyPerLocation: 397,
    periods: {
      monthly:  { label: "Mensuel",    months: 1,  discountMonths: 0, note: "Sans engagement, résiliable à tout moment." },
      semester: { label: "Semestriel", months: 6,  discountMonths: 1, note: "1 mois offert sur 6." },
      yearly:   { label: "Annuel",     months: 12, discountMonths: 3, note: "3 mois offerts sur 12." },
    },
    promo: { active: true, label: "Offre de fin d'année", text: "L'annuel à 3 500 MAD au lieu de 4 764 MAD — 3 mois offerts, jusqu'au 31/12.", yearlyFlat: 3500 },
    includedEmails: 5000,
    emailPacks: [
      { id: "p10", emails: 10000, price: 200 },
      { id: "p25", emails: 25000, price: 400 },
      { id: "p50", emails: 50000, price: 700 },
    ],
    nfcPlate: 150,
  },
  // Partner / reseller programme. Example terms, to be confirmed by the client.
  partners: { commission: 20, months: 12, nfcDiscount: 30 },
  categories: [
    { id: "restaurant", label: "Restaurant & snack", emoji: "🍔" },
    { id: "cafe", label: "Café & coffee shop", emoji: "☕" },
    { id: "barber", label: "Coiffeur & barbier", emoji: "💈" },
    { id: "beauty", label: "Institut de beauté & ongles", emoji: "💅" },
    { id: "pharmacy", label: "Pharmacie & parapharmacie", emoji: "💊" },
    { id: "bakery", label: "Boulangerie & pâtisserie", emoji: "🥐" },
    { id: "retail", label: "Boutique & commerce", emoji: "🛍️" },
    { id: "other", label: "Autre activité", emoji: "✨" },
  ],
  cardColors: ["#161514", "#B3261E", "#8A3B12", "#5B2A4E", "#6D28D9", "#1E3A8A", "#0F5132", "#F85B04", "#0E7490", "#BE185D"],
};

/* Price helper used by the marketing page AND the billing screens. */
window.priceFor = function (periodId, locations) {
  const p = CONFIG.pricing, per = p.periods[periodId], m = p.monthlyPerLocation;
  const full = m * per.months * locations;
  let total = m * (per.months - per.discountMonths) * locations;
  if (periodId === "yearly" && p.promo.active) total = p.promo.yearlyFlat * locations;
  const monthly = Math.round(total / per.months);
  return { total, full, monthly, saved: full - total, months: per.months };
};
