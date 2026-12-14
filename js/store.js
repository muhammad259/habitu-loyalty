/* ============================================================
   Store — a tiny client-side "backend" for the prototype.
   Every points change goes through a transaction (audit rule),
   purchase references are idempotent, balances never go below 0.
   Persisted in localStorage so the POS, dashboard and customer
   card stay consistent across screens. Clearly a simulation:
   in production these rules live server-side (DB transactions + RLS).
   ============================================================ */
(function () {
  const KEY = "habitu_proto_v3";
  try { localStorage.removeItem("habitu_proto_v1"); localStorage.removeItem("habitu_proto_v2"); } catch (e) {}
  const clone = (o) => JSON.parse(JSON.stringify(o));
  // Everything that belongs to one business (tenant). The other tenants are parked in S.tenants.
  const TENANT_KEYS = ["business", "locations", "staff", "program", "rewards", "customers", "transactions", "campaigns", "automations", "apiKeys", "invoices", "usedRefs", "queue"];
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
  if (!S || !S.customers || !S.tenants) S = fresh();
  function fresh() {
    const s = clone(SEED);
    s.session = null;          // { role, name, email }
    s.offline = false;
    s.queue = [];
    s.usedRefs = {};
    s.transactions.forEach((t) => (s.usedRefs[t.ref] = t.id));
    Object.values(s.tenants).forEach((t) => { t.queue = []; t.usedRefs = {}; t.transactions.forEach((x) => (t.usedRefs[x.ref] = x.id)); });
    s.signup = null;
    return s;
  }
  const slugOf = (b) => b.slug || b.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function useTenant(id) {
    if (!id || id === S.tenantId || !S.tenants[id]) return false;
    const cur = {}; TENANT_KEYS.forEach((k) => (cur[k] = S[k]));
    S.tenants[S.tenantId] = cur;
    const next = S.tenants[id]; TENANT_KEYS.forEach((k) => (S[k] = next[k]));
    delete S.tenants[id]; S.tenantId = id;
    return true;
  }
  const allTenants = () => [{ id: S.tenantId, ...S }, ...Object.entries(S.tenants).map(([id, t]) => ({ id, ...t }))];
  const subs = new Set();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} subs.forEach((f) => f()); }
  // Keep several open tabs in sync (e.g. POS in one tab, customer card in another).
  addEventListener("storage", (e) => { if (e.key !== KEY || !e.newValue) return; try { const n = JSON.parse(e.newValue); const ses = S.session; S = n; S.session = ses; subs.forEach((f) => f("remote")); } catch (err) {} });

  const DAY = 864e5;
  function statusOf(c) {
    const now = Date.now(), idle = (now - c.lastVisit) / DAY;
    if (now - c.joined < 14 * DAY) return { id: "new", label: "Nouveau", cls: "chip-blue" };
    if (idle > 60) return { id: "lost", label: "Inactif", cls: "chip-red" };
    if (idle > 30) return { id: "risk", label: "À relancer", cls: "chip-yellow" };
    // Came back after more than 30 days away: show "De retour" first, so a reminded
    // customer doesn't jump straight from "À relancer" to "VIP" on one purchase.
    if (c.prevVisit && c.lastVisit - c.prevVisit > 30 * DAY && idle < 14) return { id: "active", label: "De retour", cls: "chip-green" };
    if (c.visits >= 20) return { id: "vip", label: "VIP", cls: "chip-orange" };
    return { id: "active", label: "Actif", cls: "chip-green" };
  }
  function nextReward(c) {
    const rs = S.rewards.filter((r) => r.active).sort((a, b) => a.cost - b.cost);
    const next = rs.find((r) => r.cost > c.points) || null;
    const available = rs.filter((r) => r.cost <= c.points);
    return { next, available, missing: next ? next.cost - c.points : 0 };
  }
  function newRef() { return "R" + Math.floor(100000 + Math.random() * 899999); }
  function record(c, type, points, amount, note, extra = {}) {
    const tx = { id: "tx_" + Date.now() + Math.floor(Math.random() * 999), ref: extra.ref || newRef(), customerId: c.id, type, points, amount, note,
      staff: extra.staff || (S.session ? S.session.name : "Système"), location: extra.location || c.location || (S.locations[0] || {}).name, at: Date.now(), status: S.offline ? "queued" : "ok" };
    c.points = Math.max(0, c.points + points);
    if (points > 0) c.lifetime += points;
    S.transactions.unshift(tx);
    S.usedRefs[tx.ref] = tx.id;
    if (S.offline) S.queue.push(tx.id);
    return tx;
  }
  const fail = (msg) => ({ ok: false, error: msg });

  window.Store = {
    get: () => S,
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
    save,
    reset() { S = fresh(); save(); },
    statusOf, nextReward,
    customer(idOrCode) {
      if (!idOrCode) return null;
      const k = String(idOrCode).trim().toUpperCase();
      return S.customers.find((c) => c.id === idOrCode || c.code === k || c.code.replace("-", "") === k.replace("-", "")) || null;
    },
    search(q) {
      q = (q || "").trim().toLowerCase();
      if (!q) return S.customers.slice(0, 8);
      return S.customers.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.phone.replace(/\D/g, "").includes(q.replace(/\D/g, "") || "§")).slice(0, 8);
    },
    txFor(cid) { return S.transactions.filter((t) => t.customerId === cid); },

    /* ---- Loyalty engine ---- */
    previewEarn(amount) {
      const p = S.program; amount = Number(amount) || 0;
      if (p.type === "stamps") return amount >= p.minPurchase ? 1 : 0;
      return amount >= p.minPurchase ? Math.floor(amount / p.earnPer) * p.earnRate : 0;
    },
    earn(cid, amount, ref, opts = {}) {
      const c = this.customer(cid); if (!c) return fail("Client introuvable.");
      amount = Number(amount);
      if (!amount || amount <= 0) return fail("Saisissez un montant d'achat valide.");
      if (amount > 20000) return fail("Montant inhabituel : au-delà de 20 000 DH, validation d'un responsable requise.");
      if (ref && S.usedRefs[ref]) return fail(`Ticket ${ref} déjà enregistré — points non crédités deux fois.`);
      const pts = this.previewEarn(amount);
      if (pts <= 0) return fail(`Achat minimum de ${S.program.minPurchase} DH pour gagner des ${S.program.type === "stamps" ? "tampons" : "points"}.`);
      c.visits += 1; c.prevVisit = c.lastVisit; c.lastVisit = Date.now(); c.spent += amount;
      const tx = record(c, "earn", pts, amount, "Achat en caisse", { ...opts, ref: ref || undefined });
      save(); return { ok: true, tx, customer: c };
    },
    redeem(cid, rewardId, opts = {}) {
      const c = this.customer(cid), r = S.rewards.find((x) => x.id === rewardId);
      if (!c || !r) return fail("Récompense ou client introuvable.");
      if (!r.active) return fail("Cette récompense est désactivée.");
      if (c.points < r.cost) return fail(`Solde insuffisant : il manque ${r.cost - c.points} ${this.unit(r.cost - c.points)}.`);
      r.redeemed += 1;
      const tx = record(c, "redeem", -r.cost, 0, r.title, opts);
      save(); return { ok: true, tx, customer: c };
    },
    adjust(cid, pts, note, opts = {}) {
      const c = this.customer(cid); if (!c) return fail("Client introuvable.");
      pts = Math.round(Number(pts));
      if (!pts) return fail("Indiquez un nombre de points.");
      if (pts < 0 && c.points + pts < 0) return fail(`Impossible : le solde est de ${c.points} ${this.unit(c.points)}.`);
      if (!note || note.trim().length < 3) return fail("Un motif est obligatoire pour toute correction.");
      const tx = record(c, "adjust", pts, 0, note.trim(), opts);
      save(); return { ok: true, tx, customer: c };
    },
    refund(ref, opts = {}) {
      const tx = S.transactions.find((t) => t.ref === ref && t.type === "earn");
      if (!tx) return fail("Aucun achat trouvé avec cette référence.");
      if (tx.refunded) return fail("Cet achat a déjà été annulé.");
      const c = this.customer(tx.customerId);
      const reversible = Math.min(tx.points, c.points), lost = tx.points - reversible;
      tx.refunded = true;
      const r = record(c, "refund", -reversible, -tx.amount, lost ? `Annulation ${ref} (${lost} pts déjà dépensés, non repris)` : `Annulation ${ref}`, opts);
      save(); return { ok: true, tx: r, customer: c, lost };
    },
    addCustomer({ name, phone, email, consent, birthday, source, location, wallet }) {
      if (!name || name.trim().length < 2) return fail("Le prénom est obligatoire.");
      const tel = (phone || "").replace(/\D/g, "");
      if (tel.length >= 9 && S.customers.some((x) => x.phone.replace(/\D/g, "").endsWith(tel.slice(-9)))) return fail("Ce numéro a déjà une carte chez ce commerce.");
      const loc = location || (S.locations[0] || {}).name || "—";
      const c = { id: "cu_" + Date.now(), code: makeCode(S.tenantId === "biz_barber" ? "B" : "H"), name: name.trim(), email: email || "—", phone: phone || "—", joined: Date.now(), lastVisit: Date.now(), prevVisit: null, visits: 0, points: 0, lifetime: 0, spent: 0, wallet: wallet || "web", location: loc, consentMarketing: !!consent, consentAt: consent ? Date.now() : null, birthday: birthday || null, referrals: 0, reviewed: false, source: source || "pos" };
      S.customers.unshift(c);
      if (S.program.welcomeBonus > 0) record(c, "welcome", S.program.welcomeBonus, 0, "Bonus de bienvenue", { staff: "Automatique", location: loc });
      save(); return { ok: true, customer: c };
    },

    /* ---- Tenants (one owner account, several businesses) ---- */
    tenants: () => allTenants().map((t) => ({ id: t.id, name: t.business.name, color: t.business.color, logo: t.business.logo, logoImg: t.business.logoImg, type: t.program.type, customers: t.customers.length, slug: slugOf(t.business), current: t.id === S.tenantId })),
    useTenant(id) { const ok = useTenant(id); if (ok) save(); return ok; },
    slug: () => slugOf(S.business),
    // Find which business a join slug or a card code belongs to, and make it the active one.
    openSlug(slug) { const t = allTenants().find((x) => slugOf(x.business) === slug); if (!t) return false; if (t.id !== S.tenantId) { useTenant(t.id); save(); } return true; },
    openCard(code) {
      if (this.customer(code)) return true;
      const k = String(code || "").toUpperCase().replace("-", "");
      const t = Object.entries(S.tenants).find(([, x]) => x.customers.some((c) => c.code.replace("-", "") === k));
      if (!t) return false; useTenant(t[0]); save(); return true;
    },
    unit: (n) => (S.program.type === "stamps" ? (n === 1 ? "tampon" : "tampons") : "pts"),
    // The signed-in person as a staff member of the current business (same name on every screen).
    me() {
      const ses = S.session; if (!ses) return null;
      const m = S.staff.find((x) => x.email === ses.email) || (ses.role === "owner" ? S.staff.find((x) => x.role === "owner") : null);
      return m ? { ...m, role: ses.role } : { name: ses.name, role: ses.role, email: ses.email };
    },

    /* ---- Offline POS simulation ---- */
    setOffline(v) {
      S.offline = v;
      let synced = 0;
      if (!v) { S.transactions.forEach((t) => { if (t.status === "queued") { t.status = "ok"; synced++; } }); S.queue = []; }
      save(); return synced;
    },

    /* ---- Generic setters ---- */
    update(fn) { fn(S); save(); },
    login(role, name, email) { S.session = { role, name, email, at: Date.now() }; save(); },
    logout() { S.session = null; save(); },
  };
})();
