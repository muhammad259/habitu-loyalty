/* ============================================================
   Business dashboard (#/app/...) — shell + overview, customers,
   customer profile, transactions, analytics.
   Other sections live in dashboard2.js (Dash.sections).
   ============================================================ */
(function () {
  const { icon, esc, num, money, date, dateTime, ago, avatar, walletCard } = UI;
  const DAY = 864e5;
  const S = () => Store.get();
  const T = {
    earn: { l: "Achat", c: "chip-green", i: "plus" }, redeem: { l: "Récompense", c: "chip-orange", i: "gift" }, adjust: { l: "Correction", c: "chip-yellow", i: "edit" },
    refund: { l: "Annulation", c: "chip-red", i: "undo" }, welcome: { l: "Bienvenue", c: "chip-blue", i: "sparkles" }, referral: { l: "Parrainage", c: "chip-blue", i: "users" }, review: { l: "Avis Google", c: "chip-blue", i: "star" },
  };
  const NAV = [
    ["overview", "Vue d'ensemble", "home"], ["clients", "Clients", "users"], ["programme", "Programme & carte", "card"], ["menu", "Menu digital", "book"], ["transactions", "Transactions", "receipt"],
    ["analytics", "Statistiques", "chart"], ["marketing", "Marketing", "megaphone"], ["ai", CONFIG.brand.ai + " · IA", "sparkles"], ["equipe", "Équipe", "lock"],
    ["locations", "Points de vente", "store"], ["billing", "Abonnement", "wallet"], ["api", "API & intégrations", "code"], ["settings", "Paramètres", "settings"],
  ];
  const Dash = (window.Dash = { sections: {}, T, NAV });

  /* ---------- helpers shared with dashboard2 ---------- */
  Dash.kpi = (label, value, { delta, icon: ic, spark, sub, count, suf = "", pre = "" } = {}) => `<div class="kpi rv">
    <div class="row between"><span class="kpi-l">${ic ? icon(ic, 15) : ""} ${label}</span>${delta != null ? `<span class="chip ${delta >= 0 ? "chip-green" : "chip-red"}">${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)} %</span>` : ""}</div>
    <div class="kpi-v display">${count != null ? `<span data-count="${count}" data-pre="${pre}" data-suf="${suf}">0</span>` : value}</div>
    <div class="row between">${sub ? `<span class="tiny muted">${sub}</span>` : "<span></span>"}${spark ? UI.spark(spark) : ""}</div></div>`;
  Dash.txRow = (t, showClient = true) => {
    const c = Store.customer(t.customerId), k = T[t.type] || T.earn;
    return `<tr data-tx="${t.id}" class="clickable"><td><span class="tx-ico ${k.c}">${icon(k.i, 13)}</span></td>
      ${showClient ? `<td><b>${esc(c ? c.name : "—")}</b><div class="tiny muted mono">${c ? c.code : ""}</div></td>` : ""}
      <td><span class="chip ${k.c}">${k.l}</span>${t.status === "queued" ? ` <span class="chip chip-yellow" title="Enregistré hors-ligne">${icon("wifiOff", 11)} en attente</span>` : ""}${t.refunded ? ` <span class="chip">annulé</span>` : ""}<div class="tiny muted">${esc(t.note)}</div></td>
      <td class="num ${t.points >= 0 ? "pos" : "neg"}">${t.points >= 0 ? "+" : "−"}${num(Math.abs(t.points))}</td>
      <td class="num hide-sm">${t.amount ? money(t.amount) : "—"}</td><td class="hide-sm">${esc(t.staff)}</td><td class="hide-md">${esc(t.location)}</td><td class="tiny">${dateTime(t.at)}</td></tr>`;
  };
  Dash.txTable = (rows, showClient = true) => rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th></th>${showClient ? "<th>Client</th>" : ""}<th>Type</th><th class="num">Points</th><th class="num hide-sm">Montant</th><th class="hide-sm">Employé</th><th class="hide-md">Lieu</th><th>Date</th></tr></thead><tbody>${rows.map((t) => Dash.txRow(t, showClient)).join("")}</tbody></table></div>` : Dash.empty("receipt", "Aucune transaction", "Aucun mouvement ne correspond à ces filtres.");
  Dash.empty = (ic, t, d, cta = "") => `<div class="empty"><span class="empty-ico">${icon(ic, 24)}</span><b>${t}</b><p class="muted">${d}</p>${cta}</div>`;
  Dash.txModal = (id) => {
    const t = S().transactions.find((x) => x.id === id); if (!t) return;
    const c = Store.customer(t.customerId), k = T[t.type];
    UI.modal({
      title: "Transaction " + t.ref, sub: dateTime(t.at),
      body: `<div class="kv"><span>Client</span><b><a href="#/app/clients/${c.id}" data-close>${esc(c.name)}</a> <span class="mono tiny muted">${c.code}</span></b><span>Type</span><b><span class="chip ${k.c}">${k.l}</span></b><span>Points</span><b class="${t.points >= 0 ? "pos" : "neg"}">${t.points >= 0 ? "+" : "−"}${num(Math.abs(t.points))}</b><span>Montant</span><b>${t.amount ? money(t.amount) : "—"}</b><span>Motif</span><b>${esc(t.note)}</b><span>Employé</span><b>${esc(t.staff)}</b><span>Point de vente</span><b>${esc(t.location)}</b><span>Référence</span><b class="mono">${t.ref}</b><span>Statut</span><b>${t.refunded ? "Annulé" : t.status === "queued" ? "En attente de synchronisation" : "Validé"}</b></div>
        <p class="tiny muted" style="margin-top:14px">${icon("shield", 12)} Journal d'audit : chaque mouvement de points est tracé et ne peut pas être modifié, seulement compensé par une nouvelle transaction.</p>`,
      foot: t.type === "earn" && !t.refunded ? `<button class="btn btn-soft" data-close>Fermer</button><button class="btn btn-danger" id="rf">${icon("undo", 15)} Annuler cet achat</button>` : `<button class="btn btn-soft" data-close>Fermer</button>`,
      onMount(m, close) { const b = m.querySelector("#rf"); b && (b.onclick = async () => { close(); if (await UI.confirmDialog({ title: "Annuler l'achat " + t.ref + " ?", text: `Les ${t.points} points gagnés seront retirés au client. S'il les a déjà dépensés, seule la part restante est reprise (règle anti-solde négatif).`, confirm: "Annuler l'achat", danger: true })) { const r = Store.refund(t.ref); r.ok ? UI.toast("Achat annulé", r.lost ? `${r.lost} ${Dash.unit(r.lost)} déjà dépensés n'ont pas pu être repris.` : `${t.points} pts retirés.`, "success") : UI.toast("Impossible", r.error, "error"); Router.render(); } }); },
    });
  };
  Dash.csv = (name, rows) => {
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    UI.toast("Export prêt", name + " téléchargé.", "success");
  };
  Dash.tabs = (el, onChange) => { el.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { el.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x === b)); onChange(b.dataset.tab); })); };
  Dash.cardData = (c) => { const b = S().business, p = S().program, nr = Store.nextReward(c), st = p.type === "stamps"; return { name: b.name, logo: b.logo, logoImg: b.logoImg, color: b.color, accent: b.accent || "#F6C27A", img: b.photoKey !== undefined ? b.photoKey : b.category || "other", photo: b.photo || "", program: st ? `Carte ${p.stampsGoal} tampons` : "Carte de fidélité", points: c.points, toNext: nr.next ? nr.missing : 0, since: UI.monthYear(c.joined), code: c.code, customer: c.name, stamps: st ? Math.min(c.points, p.stampsGoal) : null, goal: st ? p.stampsGoal : null, reward: (nr.next || nr.available[nr.available.length - 1] || {}).title, ready: (nr.available[nr.available.length - 1] || {}).title || "", unit: st ? "TAMPONS" : "POINTS" }; };
  Dash.unit = (n) => Store.unit(n);
  // Text for the back of the wallet pass, built from the real program rules.
  Dash.backInfo = () => {
    const s = S(), p = s.program, st = p.type === "stamps", rs = s.rewards.filter((r) => r.active).sort((a, b) => a.cost - b.cost);
    return {
      rule: st ? `1 tampon par passage dès ${p.minPurchase} DH d'achat. Présentez le QR code en caisse.` : `${p.earnRate} point tous les ${p.earnPer} DH dépensés, dès ${p.minPurchase} DH. Présentez le QR code en caisse.`,
      rewards: rs.map((r) => `${r.emoji} ${esc(r.title)} — ${num(r.cost)} ${st ? "tampons" : "pts"}`).join("<br>"),
      bonus: [p.welcomeBonus ? `Bienvenue : +${p.welcomeBonus} ${Dash.unit(p.welcomeBonus)}` : "", p.birthdayBonus ? `Anniversaire : +${p.birthdayBonus} ${Dash.unit(p.birthdayBonus)}` : "", p.referralBonus ? `Parrainage : +${p.referralBonus} ${Dash.unit(p.referralBonus)} chacun` : ""].filter(Boolean).join("<br>"),
      address: s.locations.map((l) => `${esc(l.name)} · ${esc(l.address)}`).join("<br>"),
      review: s.business.googleReviewUrl ? "Laissez un avis sur notre fiche Google si vous le souhaitez. C'est facultatif et sans contrepartie." : "",
      terms: `${p.expiryMonths ? `Les ${st ? "tampons" : "points"} expirent après ${p.expiryMonths} mois sans visite. ` : ""}Récompenses non échangeables contre de l'argent.`,
      contact: [s.business.phone, s.business.email].filter(Boolean).map(esc).join(" · "),
    };
  };
  // "Finish setup" checklist shown after a short sign-up (setup = null means everything is done).
  Dash.SETUP = [
    ["brand", "Ajoutez votre logo et vos couleurs", "palette", "#/app/programme?tab=design"],
    ["address", "Renseignez l'adresse de votre point de vente", "store", "#/app/settings"],
    ["poster", "Imprimez l'affiche QR ou configurez la plaque NFC", "qr", "#/app/programme?tab=share"],
    ["team", "Invitez votre équipe de caisse", "users", "#/app/equipe"],
    ["pos", "Faites un premier passage en caisse", "scan", "#/pos"],
  ];
  Dash.setupDone = (k) => { const b = S().business; if (!b.setup || b.setup[k]) return; Store.update((s) => { s.business.setup[k] = true; if (Dash.SETUP.every(([x]) => s.business.setup[x])) s.business.setup = null; }); };

  /* ---------- Metrics ---------- */
  function metrics(days = 30) {
    const s = S(), now = Date.now(), from = now - days * DAY, prev = from - days * DAY;
    const tx = s.transactions, earn = tx.filter((t) => t.type === "earn");
    const inP = (t, a, b) => t.at >= a && t.at < b;
    const visits = earn.filter((t) => inP(t, from, now + 1)).length, visitsPrev = earn.filter((t) => inP(t, prev, from)).length;
    const active = s.customers.filter((c) => c.lastVisit >= from).length;
    const newC = s.customers.filter((c) => c.joined >= from).length, newPrev = s.customers.filter((c) => inP({ at: c.joined }, prev, from)).length;
    const issued = tx.filter((t) => t.points > 0 && inP(t, from, now + 1)).reduce((a, t) => a + t.points, 0);
    const redeemed = tx.filter((t) => t.type === "redeem" && inP(t, from, now + 1)).length, redeemedPrev = tx.filter((t) => t.type === "redeem" && inP(t, prev, from)).length;
    const revenue = earn.filter((t) => inP(t, from, now + 1)).reduce((a, t) => a + (t.amount || 0), 0);
    const returning = s.customers.filter((c) => c.visits >= 2).length / (s.customers.length || 1);
    const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : 0);
    const daily = Array.from({ length: days }, (_, i) => { const d0 = now - (days - i) * DAY; return earn.filter((t) => inP(t, d0, d0 + DAY)).length; });
    const dailyPrev = Array.from({ length: days }, (_, i) => { const d0 = from - (days - i) * DAY; return earn.filter((t) => inP(t, d0, d0 + DAY)).length; });
    return { visits, active, newC, issued, redeemed, revenue, returning, daily, dailyPrev, dVisits: pct(visits, visitsPrev), dNew: pct(newC, newPrev), dRed: pct(redeemed, redeemedPrev) };
  }
  Dash.metrics = metrics;
  function segments() { const seg = { vip: 0, active: 0, risk: 0, lost: 0, new: 0 }; S().customers.forEach((c) => seg[Store.statusOf(c).id]++); return seg; }
  Dash.segments = segments;

  /* =================== OVERVIEW =================== */
  Dash.sections.overview = {
    title: "Vue d'ensemble",
    render() {
      const s = S(), m = metrics(30), seg = segments(), first = ((Store.me() || {}).name || "").split(" ")[0];
      const setup = s.business.setup, todo = setup ? Dash.SETUP.filter(([k]) => !setup[k]) : [];
      const labels = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * DAY).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }));
      const wallets = { apple: 0, google: 0, web: 0 }; s.customers.forEach((c) => wallets[c.wallet]++);
      const near = s.customers.filter((c) => { const n = Store.nextReward(c); return n.next && n.missing <= n.next.cost * .2; }).length;
      const topR = [...s.rewards].sort((a, b) => b.redeemed - a.redeemed).slice(0, 4);
      return `<div class="hello rv"><div><h2 class="display">Bonjour ${esc(first)} 👋</h2><p class="muted">${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · ${esc(s.business.name)}</p></div>
        <div class="row wrap"><a class="btn btn-orange" href="#/pos">${icon("scan", 16)} Ouvrir la caisse</a><button class="btn btn-soft" data-add-client>${icon("plus", 16)} Ajouter un client</button></div></div>
        ${setup ? `<div class="panel setup rv"><div class="panel-h"><div><h3>Terminez votre configuration</h3><p class="tiny muted">Votre carte fonctionne déjà. Ces étapes la rendent prête pour vos clients · ${Dash.SETUP.length - todo.length} / ${Dash.SETUP.length}</p></div><div class="prog-bar setup-bar"><i style="--w:${((Dash.SETUP.length - todo.length) / Dash.SETUP.length) * 100}%"></i></div></div>
          <div class="setup-list">${Dash.SETUP.map(([k, l, ic, h]) => `<a href="${h}" class="setup-item ${setup[k] ? "done" : ""}" data-setup="${k}"><span class="setup-ico">${icon(setup[k] ? "check" : ic, 15)}</span><span>${l}</span>${setup[k] ? "" : icon("chevron", 14)}</a>`).join("")}</div></div>` : ""}
        <a class="ai-banner rv" href="#/app/ai"><span class="ai-orb">${icon("sparkles", 18)}</span><div><b>${CONFIG.brand.ai} a repéré ${seg.risk} clients qui ne sont pas revenus depuis plus de 30 jours.</b><span>Une relance avec ${s.program.type === "stamps" ? "1 tampon offert" : "10 points offerts"} ramène en moyenne 18 % d'entre eux. ${near} clients sont aussi tout proches d'une récompense.</span></div><span class="btn btn-sm btn-white">Voir les conseils ${icon("arrow", 14, "ico-arrow")}</span></a>
        <div class="kpis">
          ${Dash.kpi("Clients", "", { icon: "users", count: s.customers.length, sub: `+${m.newC} ce mois`, delta: m.dNew, spark: [3, 5, 4, 7, 6, 9, 8, 11] })}
          ${Dash.kpi("Actifs (30 j)", "", { icon: "pulse", count: m.active, sub: Math.round((m.active / s.customers.length) * 100) + " % de la base", spark: [5, 6, 5, 7, 8, 7, 9, 9] })}
          ${Dash.kpi("Passages (30 j)", "", { icon: "scan", count: m.visits, delta: m.dVisits, spark: m.daily.slice(-10) })}
          ${Dash.kpi("Taux de retour", "", { icon: "refresh", count: Math.round(m.returning * 100), suf: " %", sub: "clients venus 2 fois ou +" })}
          ${Dash.kpi(s.program.type === "stamps" ? "Tampons distribués" : "Points distribués", "", { icon: "star", count: m.issued, sub: "sur 30 jours" })}
          ${Dash.kpi("Récompenses utilisées", "", { icon: "gift", count: m.redeemed, delta: m.dRed, sub: "sur 30 jours" })}
          ${Dash.kpi("CA fidélité", "", { icon: "trend", count: m.revenue, suf: " DH", sub: "achats scannés · 30 j" })}
          ${Dash.kpi("Nouveaux clients", "", { icon: "sparkles", count: m.newC, sub: "inscrits sur 30 jours", delta: m.dNew })}
        </div>
        <div class="grid-2-1">
          <div class="panel rv"><div class="panel-h"><div><h3>Passages en caisse</h3><p class="tiny muted">30 derniers jours · pointillés : période précédente</p></div><span class="chip ${m.dVisits >= 0 ? "chip-green" : "chip-red"}">${m.dVisits >= 0 ? "+" : ""}${m.dVisits} %</span></div>${UI.areaChart(m.daily, { labels, second: m.dailyPrev })}</div>
          <div class="panel rv"><div class="panel-h"><h3>Segments clients</h3></div>
            <div class="donut-row">${UI.donut([{ label: "VIP", value: seg.vip, color: "#F85B04" }, { label: "Actifs", value: seg.active, color: "#161514" }, { label: "Nouveaux", value: seg.new, color: "#2F6FEB" }, { label: "À relancer", value: seg.risk, color: "#F5B300" }, { label: "Inactifs", value: seg.lost, color: "#E0352B" }], { center: `<b class="display">${s.customers.length}</b><small>clients</small>` })}
            <ul class="legend">${[["VIP", seg.vip, "#F85B04", "vip"], ["Actifs", seg.active, "#161514", "active"], ["Nouveaux", seg.new, "#2F6FEB", "new"], ["À relancer", seg.risk, "#F5B300", "risk"], ["Inactifs", seg.lost, "#E0352B", "lost"]].map(([l, v, c, k]) => `<li><a href="#/app/clients?status=${k}"><i style="background:${c}"></i>${l}<b>${v}</b></a></li>`).join("")}</ul></div></div>
        </div>
        <div class="grid-3">
          <div class="panel rv span-2"><div class="panel-h"><h3>Activité récente</h3><a class="link" href="#/app/transactions">Tout voir ${icon("arrow", 13)}</a></div>${Dash.txTable(s.transactions.slice(0, 7))}</div>
          <div class="stack-col">
            <div class="panel rv"><div class="panel-h"><h3>Récompenses populaires</h3></div>${topR.map((r) => `<div class="bar-line"><span>${r.emoji} ${esc(r.title)}</span><b>${r.redeemed}</b><i style="--w:${(r.redeemed / topR[0].redeemed) * 100}%"></i></div>`).join("")}</div>
            <div class="panel rv"><div class="panel-h"><h3>Cartes par wallet</h3></div>${[["apple", "Apple Wallet", "#161514"], ["google", "Google Wallet", "#2F6FEB"], ["web", "Page web", "#F85B04"]].map(([k, l, c]) => `<div class="bar-line"><span>${l}</span><b>${Math.round((wallets[k] / s.customers.length) * 100)} %</b><i style="--w:${(wallets[k] / s.customers.length) * 100}%;background:${c}"></i></div>`).join("")}</div>
          </div>
        </div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-tx]").forEach((r) => (r.onclick = () => Dash.txModal(r.dataset.tx)));
      root.querySelectorAll("[data-setup]").forEach((a) => a.addEventListener("click", () => Dash.setupDone(a.dataset.setup)));
    },
  };

  /* =================== CUSTOMERS =================== */
  Dash.addClientModal = () => UI.modal({
    title: "Ajouter un client", sub: "Il recevra sa carte par SMS ou email (simulation) avec le bonus de bienvenue.",
    body: `<form id="ac" class="stack" novalidate><div class="field"><label>Prénom et nom</label><input class="input" name="n" autocomplete="off"><span class="err"></span></div>
      <div class="grid2"><div class="field"><label>Téléphone</label><input class="input" name="p" inputmode="tel" placeholder="06 12 34 56 78"><span class="err"></span></div><div class="field"><label>Email (facultatif)</label><input class="input" name="e" type="email"><span class="err"></span></div></div>
      <label class="row tiny"><input type="checkbox" name="c" style="accent-color:var(--orange)"> Le client accepte de recevoir des offres (consentement marketing, séparé des messages de service)</label></form>`,
    foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="ac-go">Créer la carte</button>`,
    onMount(m, close) {
      m.querySelector("#ac-go").onclick = () => {
        const f = m.querySelector("#ac");
        if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Le nom est obligatoire." : ""), p: (v) => (v && v.replace(/\D/g, "").length < 9 ? "Numéro incomplet." : !v && !f.e.value ? "Téléphone ou email requis pour envoyer la carte." : ""), e: (v) => (v && !UI.isEmail(v) ? "Email invalide." : "") })) return;
        const r = Store.addCustomer({ name: f.n.value, phone: f.p.value, email: f.e.value, consent: f.c.checked, source: "pos" });
        if (!r.ok) { const fl = f.p.closest(".field"); fl.classList.add("invalid"); fl.querySelector(".err").textContent = r.error; return; }
        close(); UI.toast("Carte créée pour " + r.customer.name, `Code ${r.customer.code} · +${S().program.welcomeBonus} ${Dash.unit(S().program.welcomeBonus)} de bienvenue`, "success"); location.hash = "#/app/clients/" + r.customer.id;
      };
    },
  });
  Dash.sections.clients = {
    title: "Clients",
    render(p) {
      if (p.id) return detail(p.id);
      return `<div class="toolbar rv"><div class="search">${icon("search", 16)}<input id="cs" placeholder="Nom, code client ou téléphone…" value="${esc(p.q || "")}"></div>
        <select class="select sm" id="cw"><option value="">Tous les wallets</option><option value="apple">Apple Wallet</option><option value="google">Google Wallet</option><option value="web">Page web</option></select>
        <select class="select sm" id="co"><option value="last">Dernière visite</option><option value="points">Solde de points</option><option value="visits">Nombre de visites</option><option value="joined">Date d'inscription</option><option value="name">Nom (A→Z)</option></select>
        <div class="row" style="margin-left:auto"><button class="btn btn-soft btn-sm" id="imp">${icon("upload", 14)} Importer</button><button class="btn btn-soft btn-sm" id="exp">${icon("download", 14)} Exporter</button><button class="btn btn-orange btn-sm" data-add-client>${icon("plus", 14)} Ajouter</button></div></div>
        <div class="filters rv" id="cf">${[["", "Tous"], ["vip", "VIP"], ["active", "Actifs"], ["new", "Nouveaux"], ["risk", "À relancer"], ["lost", "Inactifs"]].map(([k, l]) => `<button data-f="${k}" class="${(p.status || "") === k ? "on" : ""}">${l} <span></span></button>`).join("")}</div>
        <div class="panel rv" id="clist"></div>`;
    },
    mount(root, p) {
      if (p.id) return mountDetail(root, p.id);
      let status = p.status || "", page = 0;
      const list = root.querySelector("#clist"), q = root.querySelector("#cs"), w = root.querySelector("#cw"), o = root.querySelector("#co");
      const counts = () => { const seg = segments(); root.querySelectorAll("#cf [data-f]").forEach((b) => (b.querySelector("span").textContent = b.dataset.f ? seg[b.dataset.f] : S().customers.length)); };
      const draw = () => {
        const term = q.value.trim().toLowerCase();
        let rows = S().customers.filter((c) => (!status || Store.statusOf(c).id === status) && (!w.value || c.wallet === w.value) && (!term || c.name.toLowerCase().includes(term) || c.code.toLowerCase().includes(term) || c.phone.replace(/\D/g, "").includes(term.replace(/\D/g, "") || "§")));
        const so = o.value; rows.sort((a, b) => so === "points" ? b.points - a.points : so === "visits" ? b.visits - a.visits : so === "joined" ? b.joined - a.joined : so === "name" ? a.name.localeCompare(b.name) : b.lastVisit - a.lastVisit);
        const per = 15, pages = Math.max(1, Math.ceil(rows.length / per)); page = Math.min(page, pages - 1);
        const slice = rows.slice(page * per, page * per + per);
        list.innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Client</th><th>Statut</th><th class="num">${S().program.type === "stamps" ? "Tampons" : "Points"}</th><th class="num hide-sm">Visites</th><th class="hide-sm">Dernière visite</th><th class="hide-md">Wallet</th><th class="hide-md">Marketing</th><th></th></tr></thead><tbody>
          ${slice.map((c) => { const st = Store.statusOf(c); return `<tr class="clickable" data-c="${c.id}"><td><div class="row">${avatar(c.name)}<div><b>${esc(c.name)}</b><div class="tiny muted mono">${c.code}</div></div></div></td><td><span class="chip ${st.cls}">${st.label}</span></td><td class="num"><b>${num(c.points)}</b></td><td class="num hide-sm">${c.visits}</td><td class="hide-sm">${ago(c.lastVisit)}</td><td class="hide-md">${c.wallet === "apple" ? icon("apple", 15) + " Apple" : c.wallet === "google" ? icon("google", 14) + " Google" : icon("phone", 14) + " Web"}</td><td class="hide-md">${c.consentMarketing ? `<span class="chip chip-green">${icon("check", 11)} oui</span>` : `<span class="chip">non</span>`}</td><td>${icon("chevron", 16)}</td></tr>`; }).join("")}
          </tbody></table></div><div class="pager"><span class="tiny muted">${rows.length} client${rows.length > 1 ? "s" : ""} · page ${page + 1}/${pages}</span><div class="row"><button class="btn btn-soft btn-sm" data-pg="-1" ${page === 0 ? "disabled" : ""}>${icon("arrowL", 14)}</button><button class="btn btn-soft btn-sm" data-pg="1" ${page >= pages - 1 ? "disabled" : ""}>${icon("arrow", 14)}</button></div></div>`
          : Dash.empty("search", "Aucun client trouvé", "Essayez un autre nom, code ou filtre.", `<button class="btn btn-soft btn-sm" id="clr">Effacer les filtres</button>`);
        list.querySelectorAll("[data-c]").forEach((r) => (r.onclick = () => (location.hash = "#/app/clients/" + r.dataset.c)));
        list.querySelectorAll("[data-pg]").forEach((b) => (b.onclick = () => { page += +b.dataset.pg; draw(); }));
        const clr = list.querySelector("#clr"); clr && (clr.onclick = () => { q.value = ""; w.value = ""; status = ""; root.querySelectorAll("#cf button").forEach((x) => x.classList.toggle("on", !x.dataset.f)); draw(); });
      };
      q.oninput = () => { page = 0; draw(); }; w.onchange = o.onchange = () => { page = 0; draw(); };
      root.querySelectorAll("#cf [data-f]").forEach((b) => (b.onclick = () => { status = b.dataset.f; page = 0; root.querySelectorAll("#cf button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
      root.querySelector("#exp").onclick = () => Dash.csv("clients-" + new Date().toISOString().slice(0, 10) + ".csv", [["Code", "Nom", "Statut", "Points", "Visites", "Dernière visite", "Inscription", "Wallet", "Consentement marketing"], ...S().customers.map((c) => [c.code, c.name, Store.statusOf(c).label, c.points, c.visits, date(c.lastVisit), date(c.joined), c.wallet, c.consentMarketing ? "oui" : "non"])]);
      root.querySelector("#imp").onclick = importModal;
      counts(); draw();
    },
  };
  function importModal() {
    UI.modal({
      title: "Importer un fichier clients", sub: "CSV avec les colonnes : nom ; téléphone ; email. Chaque client reçoit une invitation (simulation).",
      body: `<label class="upload"><input type="file" accept=".csv,text/csv" hidden id="csv-in"><span class="up-ico">${icon("upload", 20)}</span><div><b>Choisir un fichier .csv</b><span class="tiny muted">Séparateur ; ou , · 5 000 lignes max</span></div></label>
        <button class="link tiny" id="csv-sample" style="margin-top:10px">Télécharger un modèle</button><div id="csv-prev"></div>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="csv-go" disabled>Importer</button>`,
      onMount(m, close) {
        let rows = [];
        m.querySelector("#csv-sample").onclick = () => Dash.csv("modele-import.csv", [["nom", "telephone", "email"], ["Amina Tazi", "0612345678", "amina@example.com"], ["Karim Alaoui", "0698765432", ""]]);
        m.querySelector("#csv-in").onchange = (e) => {
          const f = e.target.files[0]; if (!f) return;
          const r = new FileReader(); r.onload = () => {
            const lines = String(r.result).replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
            const sep = lines[0] && lines[0].includes(";") ? ";" : ",";
            rows = lines.slice(/nom|name/i.test(lines[0]) ? 1 : 0).map((l) => l.split(sep).map((x) => x.replace(/^"|"$/g, "").trim())).filter((x) => x[0] && x[0].length >= 2).slice(0, 5000);
            const bad = lines.length - 1 - rows.length;
            m.querySelector("#csv-prev").innerHTML = rows.length ? `<div class="alert alert-success">${icon("check", 15)} ${rows.length} client${rows.length > 1 ? "s" : ""} prêt${rows.length > 1 ? "s" : ""} à importer${bad > 0 ? ` · ${bad} ligne(s) ignorée(s)` : ""}.</div><div class="table-wrap"><table class="table"><tbody>${rows.slice(0, 4).map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1] || "")}</td><td>${esc(x[2] || "")}</td></tr>`).join("")}</tbody></table></div>` : `<div class="alert alert-error">${icon("x", 15)} Aucune ligne valide trouvée dans ce fichier.</div>`;
            m.querySelector("#csv-go").disabled = !rows.length;
          }; r.readAsText(f);
        };
        m.querySelector("#csv-go").onclick = (e) => { e.target.classList.add("loading"); setTimeout(() => { rows.forEach((x) => Store.addCustomer({ name: x[0], phone: x[1], email: x[2], consent: false, source: "import" })); close(); UI.toast(rows.length + " clients importés", "Invitations prêtes à partir (simulation).", "success"); Router.render(); }, 900); };
      },
    });
  }

  /* ---------- Customer profile ---------- */
  function detail(id) {
    const c = Store.customer(id);
    if (!c) return Dash.empty("users", "Client introuvable", "Il a peut-être été supprimé.", `<a class="btn btn-soft btn-sm" href="#/app/clients">Retour à la liste</a>`);
    const st = Store.statusOf(c), nr = Store.nextReward(c), tx = Store.txFor(c.id), p = S().program;
    return `<a class="back-link" href="#/app/clients">${icon("arrowL", 14)} Tous les clients</a>
      <div class="profile-head rv"><div class="row">${avatar(c.name, 56)}<div><h2 class="display" style="font-size:34px">${esc(c.name)}</h2><div class="row wrap"><span class="chip ${st.cls}">${st.label}</span><span class="chip mono">${c.code}</span><span class="tiny muted">Client depuis le ${date(c.joined)}</span></div></div></div>
        <div class="row wrap"><button class="btn btn-orange btn-sm" id="d-earn">${icon("plus", 14)} Ajouter un achat</button><button class="btn btn-soft btn-sm" id="d-red">${icon("gift", 14)} Récompense</button><button class="btn btn-soft btn-sm" id="d-adj">${icon("edit", 14)} Corriger</button><button class="btn btn-soft btn-sm" id="d-msg">${icon("bell", 14)} Message</button></div></div>
      <div class="grid-1-2">
        <div class="stack-col"><div class="panel center rv profile-card">${walletCard(Dash.cardData(c), { qrSize: 84, cls: c.wallet === "google" ? "wc-google" : "" })}<p class="tiny muted" style="margin:10px 0 0">${c.wallet === "apple" ? icon("apple", 12) + " Carte dans Apple Wallet" : c.wallet === "google" ? icon("google", 11) + " Carte dans Google Wallet" : icon("phone", 12) + " Carte sur la page web"}</p><a class="link tiny" href="#/c/${c.code}" style="display:inline-block;margin-top:6px">Ouvrir la carte côté client ${icon("arrow", 12)}</a></div>
          <div class="panel rv"><h3>Coordonnées</h3><div class="kv"><span>Téléphone</span><b>${esc(c.phone)}</b><span>Email</span><b>${esc(c.email)}</b><span>Anniversaire</span><b>${c.birthday ? UI.bday(c.birthday) : "—"}</b><span>Inscrit via</span><b>${({ qr: "Affiche QR", nfc: "Plaque NFC", pos: "En caisse", import: "Import CSV", link: "Lien partagé", menu: "Menu digital", ref: "Parrainage" })[c.source] || "—"}</b><span>Point de vente</span><b>${esc(c.location)}</b><span>Wallet</span><b>${c.wallet === "web" ? "Page web" : c.wallet === "apple" ? "Apple Wallet" : "Google Wallet"}</b><span>Parrainages</span><b>${c.referrals}</b><span>Avis Google</span><b>${c.reviewed ? "Invitation ouverte" : "Pas encore"}</b></div>
            <div class="consent"><span>${icon("shield", 14)} Consentement marketing</span><label class="switch"><input type="checkbox" id="d-cons" ${c.consentMarketing ? "checked" : ""}><span></span></label></div><p class="tiny muted">Les messages de service (points gagnés, récompense) restent envoyés indépendamment.</p></div></div>
        <div class="stack-col">
          <div class="kpis kpis-4">${Dash.kpi("Solde", "", { count: c.points, suf: p.type === "stamps" ? " tampons" : " pts", icon: "star" })}${Dash.kpi("Visites", "", { count: c.visits, icon: "scan" })}${Dash.kpi("Dépensé", "", { count: c.spent, suf: " DH", icon: "receipt" })}${Dash.kpi(p.type === "stamps" ? "Tampons cumulés" : "Points cumulés", "", { count: c.lifetime, icon: "trend" })}</div>
          <div class="panel rv"><div class="panel-h"><h3>Progression</h3><span class="tiny muted">Dernière visite ${ago(c.lastVisit)}</span></div>
            ${nr.next ? `<div class="prog"><div class="row between"><b>${nr.next.emoji} ${esc(nr.next.title)}</b><span class="tiny b">${num(c.points)} / ${num(nr.next.cost)}</span></div><div class="prog-bar"><i style="--w:${Math.min(100, (c.points / nr.next.cost) * 100)}%"></i></div><p class="tiny muted">Encore ${num(nr.missing)} ${Dash.unit(nr.missing)}</p></div>` : `<p class="muted">Toutes les récompenses sont débloquées 🎉</p>`}
            ${nr.available.length ? `<p class="tiny b" style="margin:14px 0 6px">Disponibles maintenant</p><div class="row wrap">${nr.available.map((r) => `<span class="chip chip-orange">${r.emoji} ${esc(r.title)}</span>`).join("")}</div>` : ""}</div>
          <div class="panel rv"><div class="panel-h"><h3>Historique</h3><span class="tiny muted">${tx.length} mouvements</span></div>${Dash.txTable(tx.slice(0, 40), false)}</div>
        </div></div>`;
  }
  Dash.earnModal = (c, after) => UI.modal({
    title: "Ajouter un achat", sub: `${esc(c.name)} · solde ${num(c.points)} ${Dash.unit(c.points)}`,
    body: `<form id="em" class="stack" novalidate><div class="field"><label>Montant du ticket (DH)</label><input class="input input-xl" name="a" type="number" inputmode="decimal" min="1" placeholder="0"><span class="hint" id="em-h">Règle : ${S().program.type === "stamps" ? "1 tampon par achat" : `1 pt / ${S().program.earnPer} DH`} · minimum ${S().program.minPurchase} DH</span><span class="err"></span></div>
      <div class="field"><label>N° de ticket (facultatif, évite les doublons)</label><input class="input" name="r" placeholder="Ex : T-48213"><span class="err"></span></div></form>`,
    foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="em-go">Créditer</button>`,
    onMount(m, close) {
      const a = m.querySelector("[name=a]"), h = m.querySelector("#em-h");
      a.oninput = () => { const pts = Store.previewEarn(a.value); h.textContent = pts > 0 ? `→ +${pts} ${S().program.type === "stamps" ? "tampon" : "pts"}` : `Minimum ${S().program.minPurchase} DH pour gagner des points`; };
      m.querySelector("#em-go").onclick = () => { const r = Store.earn(c.id, a.value, m.querySelector("[name=r]").value.trim() || null); if (!r.ok) { const f = a.closest(".field"); f.classList.add("invalid"); f.querySelector(".err").textContent = r.error; return; } close(); UI.toast(`+${r.tx.points} ${Dash.unit(r.tx.points)} pour ${c.name.split(" ")[0]}`, `Nouveau solde : ${num(r.customer.points)} ${Dash.unit(r.customer.points)}`, "success"); after && after(); };
    },
  });
  Dash.redeemModal = (c, after) => {
    const rs = S().rewards.filter((r) => r.active);
    UI.modal({
      title: "Utiliser une récompense", sub: `${esc(c.name)} · solde ${num(c.points)} ${Dash.unit(c.points)}`,
      body: `<div class="reward-pick">${rs.map((r) => `<button class="rp ${c.points >= r.cost ? "" : "locked"}" data-r="${r.id}"><span class="rp-e">${r.emoji}</span><b>${esc(r.title)}</b><span class="tiny">${num(r.cost)} ${Dash.unit(r.cost)}</span>${c.points < r.cost ? `<span class="tiny muted">manque ${num(r.cost - c.points)}</span>` : ""}</button>`).join("")}</div>`,
      foot: `<button class="btn btn-soft" data-close>Fermer</button>`,
      onMount(m, close) { m.querySelectorAll("[data-r]").forEach((b) => (b.onclick = async () => { const r = rs.find((x) => x.id === b.dataset.r); if (c.points < r.cost) return UI.toast("Solde insuffisant", `Il manque ${r.cost - c.points} ${Dash.unit(r.cost - c.points)}.`, "error"); close(); if (await UI.confirmDialog({ title: `Offrir « ${r.title} » ?`, text: `${num(r.cost)} pts seront débités du solde de ${esc(c.name)}.`, confirm: "Valider" })) { const x = Store.redeem(c.id, r.id); x.ok ? UI.toast("Récompense validée 🎁", `${r.title} · solde ${num(x.customer.points)} pts`, "success") : UI.toast("Refusé", x.error, "error"); after && after(); } })); },
    });
  };
  function mountDetail(root, id) {
    const c = Store.customer(id); if (!c) return;
    const re = () => Router.render();
    root.querySelector("#d-earn").onclick = () => Dash.earnModal(c, re);
    root.querySelector("#d-red").onclick = () => Dash.redeemModal(c, re);
    root.querySelector("#d-adj").onclick = () => UI.modal({
      title: "Corriger le solde", sub: "Toute correction est tracée dans le journal, avec son motif.",
      body: `<form id="adj" class="stack" novalidate><div class="field"><label>Points (+ pour ajouter, − pour retirer)</label><input class="input" name="p" type="number" placeholder="-5"><span class="err"></span></div><div class="field"><label>Motif</label><input class="input" name="n" placeholder="Ex : erreur de saisie du 12/12"><span class="err"></span></div></form>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="adj-go">Enregistrer</button>`,
      onMount(m, close) { m.querySelector("#adj-go").onclick = () => { const f = m.querySelector("#adj"); const r = Store.adjust(c.id, f.p.value, f.n.value); if (!r.ok) { const fld = (/motif/i.test(r.error) ? f.n : f.p).closest(".field"); fld.classList.add("invalid"); fld.querySelector(".err").textContent = r.error; return; } close(); UI.toast("Solde corrigé", `${r.tx.points > 0 ? "+" : ""}${r.tx.points} ${Dash.unit(Math.abs(r.tx.points))} · ${r.tx.note}`, "success"); re(); }; },
    });
    root.querySelector("#d-msg").onclick = () => UI.modal({
      title: "Envoyer un message", sub: c.consentMarketing ? "Notification push sur la carte wallet (simulation)." : "⚠ Ce client n'a pas donné son consentement marketing : seuls les messages de service sont autorisés.",
      body: `<div class="field"><label>Message</label><textarea class="textarea" id="msg" maxlength="140">${c.consentMarketing ? `Bonjour ${esc(c.name.split(" ")[0])}, votre café vous attend ☕` : `Bonjour ${esc(c.name.split(" ")[0])}, votre solde est de ${c.points} ${Dash.unit(c.points)}.`}</textarea><span class="hint">140 caractères max · s'affiche sur l'écran verrouillé</span></div>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="msg-go">Envoyer</button>`,
      onMount(m, close) { m.querySelector("#msg-go").onclick = () => { close(); UI.toast("Notification envoyée (simulation)", "Aucun message réel ne part depuis ce prototype.", "success"); }; },
    });
    root.querySelector("#d-cons").onchange = (e) => { Store.update(() => (c.consentMarketing = e.target.checked)); UI.toast(e.target.checked ? "Consentement marketing enregistré" : "Consentement retiré", "Horodaté dans le registre des consentements."); };
    root.querySelectorAll("[data-tx]").forEach((r) => (r.onclick = () => Dash.txModal(r.dataset.tx)));
    UI.tilt(root.querySelector(".profile-card .wcard"), 10);
  }

  /* =================== TRANSACTIONS =================== */
  Dash.sections.transactions = {
    title: "Transactions",
    render() {
      const st = [...new Set(S().transactions.map((t) => t.staff))];
      return `<div class="toolbar rv"><div class="seg" id="tt">${[["", "Tout"], ["earn", "Achats"], ["redeem", "Récompenses"], ["adjust", "Corrections"], ["refund", "Annulations"], ["bonus", "Bonus"]].map(([k, l]) => `<button data-v="${k}" class="${k ? "" : "on"}">${l}</button>`).join("")}</div>
        <select class="select sm" id="ts"><option value="">Tous les employés</option>${st.map((x) => `<option>${esc(x)}</option>`).join("")}</select>
        <select class="select sm" id="tl"><option value="">Tous les points de vente</option>${S().locations.map((l) => `<option>${esc(l.name)}</option>`).join("")}</select>
        <select class="select sm" id="td"><option value="7">7 jours</option><option value="30" selected>30 jours</option><option value="90">90 jours</option><option value="9999">Tout</option></select>
        <button class="btn btn-soft btn-sm" id="tx-exp" style="margin-left:auto">${icon("download", 14)} Exporter</button></div>
        <div class="kpis kpis-4" id="tx-k"></div><div class="panel rv" id="tx-l"></div>`;
    },
    mount(root) {
      let type = "";
      const get = () => { const s = root.querySelector("#ts").value, l = root.querySelector("#tl").value, d = +root.querySelector("#td").value, from = Date.now() - d * DAY;
        return S().transactions.filter((t) => t.at >= from && (!type || (type === "bonus" ? ["welcome", "referral", "review"].includes(t.type) : t.type === type)) && (!s || t.staff === s) && (!l || t.location === l)); };
      const draw = () => {
        const rows = get(), plus = rows.filter((t) => t.points > 0).reduce((a, t) => a + t.points, 0), minus = rows.filter((t) => t.points < 0).reduce((a, t) => a - t.points, 0);
        root.querySelector("#tx-k").innerHTML = Dash.kpi("Mouvements", num(rows.length), { icon: "receipt" }) + Dash.kpi("Points crédités", "+" + num(plus), { icon: "plus" }) + Dash.kpi("Points débités", "−" + num(minus), { icon: "minus" }) + Dash.kpi("Montant scanné", money(rows.reduce((a, t) => a + (t.type === "earn" ? t.amount : 0), 0)), { icon: "trend" });
        root.querySelectorAll("#tx-k .rv").forEach((x) => x.classList.add("in"));
        root.querySelector("#tx-l").innerHTML = Dash.txTable(rows.slice(0, 80)) + (rows.length > 80 ? `<p class="tiny muted center" style="margin:12px 0 0">80 premiers sur ${rows.length} — affinez les filtres ou exportez.</p>` : "");
        root.querySelectorAll("[data-tx]").forEach((r) => (r.onclick = () => Dash.txModal(r.dataset.tx)));
      };
      UI.seg(root.querySelector("#tt"), (v) => { type = v; draw(); });
      ["#ts", "#tl", "#td"].forEach((s) => (root.querySelector(s).onchange = draw));
      root.querySelector("#tx-exp").onclick = () => Dash.csv("transactions.csv", [["Référence", "Date", "Client", "Type", "Points", "Montant", "Employé", "Lieu", "Motif"], ...get().map((t) => [t.ref, dateTime(t.at), (Store.customer(t.customerId) || {}).name, (T[t.type] || {}).l, t.points, t.amount, t.staff, t.location, t.note])]);
      draw();
    },
  };

  /* =================== ANALYTICS =================== */
  Dash.sections.analytics = {
    title: "Statistiques",
    render() {
      const s = S(), now = Date.now();
      const weeks = 12, wl = [], growth = [], newPer = [];
      for (let i = weeks - 1; i >= 0; i--) { const end = now - i * 7 * DAY; wl.push(new Date(end).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })); growth.push(s.customers.filter((c) => c.joined <= end).length); newPer.push(s.customers.filter((c) => c.joined <= end && c.joined > end - 7 * DAY).length); }
      const earn = s.transactions.filter((t) => t.type === "earn" && t.at > now - 90 * DAY);
      const heat = Array.from({ length: 7 }, () => Array(6).fill(0)); // days × slots (8-10,10-12,...)
      earn.forEach((t) => { const d = new Date(t.at), h = d.getHours(); const slot = Math.max(0, Math.min(5, Math.floor((h - 8) / 2))); heat[(d.getDay() + 6) % 7][slot]++; });
      const hmax = Math.max(1, ...heat.flat());
      const redeemRate = Math.round((s.transactions.filter((t) => t.type === "redeem").length / Math.max(1, s.customers.filter((c) => c.lifetime >= 60).length)) * 100);
      const retByVisits = [1, 2, 3, 5, 10, 20].map((v) => s.customers.filter((c) => c.visits >= v).length);
      const locCmp = s.locations.map((l) => ({ l: l.name, v: earn.filter((t) => t.location === l.name).length }));
      return `<div class="kpis kpis-4">${Dash.kpi("Taux d'utilisation des récompenses", "", { count: Math.min(100, redeemRate), suf: " %", icon: "gift", sub: "clients éligibles qui échangent" })}${Dash.kpi("Fréquence moyenne", (s.customers.reduce((a, c) => a + c.visits, 0) / s.customers.length).toFixed(1).replace(".", ",") + " visites", { icon: "refresh", sub: "par client" })}${Dash.kpi("Panier moyen fidèle", money(earn.reduce((a, t) => a + t.amount, 0) / Math.max(1, earn.length)), { icon: "receipt", sub: "90 derniers jours" })}${Dash.kpi("Invitations à donner un avis", "", { count: s.customers.filter((c) => c.reviewed).length, icon: "star", sub: "liens Google ouverts · sans récompense" })}</div>
        <div class="grid-2">
          <div class="panel rv"><div class="panel-h"><div><h3>Croissance de la base</h3><p class="tiny muted">Clients cumulés · 12 semaines</p></div></div>${UI.areaChart(growth, { labels: wl, color: "#161514" })}</div>
          <div class="panel rv"><div class="panel-h"><div><h3>Nouveaux clients par semaine</h3><p class="tiny muted">Inscriptions via QR, NFC et import</p></div></div>${UI.barChart(newPer, { labels: wl })}</div>
        </div>
        <div class="grid-2">
          <div class="panel rv"><div class="panel-h"><div><h3>Affluence fidèle</h3><p class="tiny muted">Passages scannés par jour et créneau · 90 j</p></div></div>
            <div class="heat"><span></span>${["8h", "10h", "12h", "14h", "16h", "18h+"].map((x) => `<span class="tiny muted">${x}</span>`).join("")}${heat.map((row, d) => `<span class="tiny b">${["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"][d]}</span>${row.map((v) => `<i style="--o:${(0.08 + (v / hmax) * 0.92).toFixed(2)}" title="${v} passages"></i>`).join("")}`).join("")}</div></div>
          <div class="panel rv"><div class="panel-h"><div><h3>Rétention</h3><p class="tiny muted">Clients ayant atteint N visites</p></div></div>
            ${retByVisits.map((v, i) => `<div class="bar-line"><span>${[1, 2, 3, 5, 10, 20][i]}+ visite${i ? "s" : ""}</span><b>${v} · ${Math.round((v / s.customers.length) * 100)} %</b><i style="--w:${(v / retByVisits[0]) * 100}%"></i></div>`).join("")}</div>
        </div>
        <div class="grid-2">
          <div class="panel rv"><div class="panel-h"><h3>Performance des campagnes</h3><a class="link" href="#/app/marketing">Marketing ${icon("arrow", 13)}</a></div>
            <div class="table-wrap"><table class="table"><thead><tr><th>Campagne</th><th class="num">Envoyés</th><th class="num">Ouverture</th><th class="num">Retours</th></tr></thead><tbody>${s.campaigns.filter((c) => c.sent).map((c) => `<tr><td><b>${esc(c.name)}</b><div class="tiny muted">${c.channel === "push" ? "Push" : "Email"} · ${esc(c.audience)}</div></td><td class="num">${num(c.sent)}</td><td class="num">${Math.round((c.opened / c.sent) * 100)} %</td><td class="num"><b class="pos">${c.returned}</b></td></tr>`).join("")}</tbody></table></div></div>
          <div class="panel rv"><div class="panel-h"><h3>Comparaison des points de vente</h3></div>${UI.barChart(locCmp.map((x) => x.v), { labels: locCmp.map((x) => x.l), h: 180, accentLast: false, color: "#F85B04" })}</div>
        </div>`;
    },
  };

  /* =================== SHELL =================== */
  Pages.dashboard = {
    title: (p) => ((Dash.sections[p.section] || {}).title || "Tableau de bord") + " — " + CONFIG.brand.name,
    render(p) {
      const s = S(), sec = Dash.sections[p.section] ? p.section : "overview", D = Dash.sections[sec];
      const unread = 3, plan = s.business.plan;
      return `<div class="app">
        <aside class="side" id="side">
          <div class="side-top"><a href="#/" class="side-logo">${UI.logo()}</a><button class="icon-btn side-x" aria-label="Fermer le menu">${icon("x", 16)}</button></div>
          <button class="tenant" id="tenant"><span class="t-logo" style="background:${s.business.color}">${s.business.logoImg ? `<img src="${s.business.logoImg}" alt="">` : esc(s.business.logo)}</span><div><b>${esc(s.business.name)}</b><span>${plan.status === "free" ? "Gratuit · " + s.customers.length + "/" + CONFIG.pricing.freeCustomers + " clients" : "Abonnement " + (CONFIG.pricing.periods[plan.period] || { label: "" }).label.toLowerCase()}</span></div>${icon("chevronD", 14)}</button>
          <nav class="side-nav">${NAV.map(([k, l, ic]) => `<a href="#/app/${k}" class="${k === sec ? "on" : ""}">${icon(ic, 17)}<span>${l}</span>${k === "clients" ? `<em>${s.customers.length}</em>` : ""}</a>`).join("")}</nav>
          <a href="#/pos" class="btn btn-orange btn-block side-pos">${icon("scan", 16)} Ouvrir la caisse</a>
          <div class="side-user">${avatar(Store.me().name, 34)}<div><b>${esc(Store.me().name)}</b><span>${s.session.role === "owner" ? "Propriétaire" : "Responsable"}</span></div><button class="icon-btn" id="logout" title="Se déconnecter" aria-label="Se déconnecter">${icon("logout", 15)}</button></div>
        </aside>
        <div class="side-back" id="side-back"></div>
        <main class="main">
          <header class="top"><button class="icon-btn burger" id="burger" aria-label="Menu">${icon("menu", 18)}</button><h1 class="display top-h">${D.title}</h1>
            <div class="gsearch">${icon("search", 15)}<input id="gs" placeholder="Rechercher un client…" autocomplete="off"><div class="gs-res" id="gs-res" hidden></div></div>
            <div class="dd" id="loc-dd"><button class="btn btn-soft btn-sm dd-btn">${icon("store", 14)} <span>Tous les points de vente</span> ${icon("chevronD", 12)}</button><div class="dd-menu" hidden>${["Tous les points de vente", ...s.locations.map((l) => l.name)].map((l, i) => `<button class="${i === 0 ? "on" : ""}">${esc(l)}</button>`).join("")}<a href="#/app/locations">${icon("settings", 13)} Gérer</a></div></div>
            <div class="dd" id="notif-dd"><button class="icon-btn dd-btn" aria-label="Notifications">${icon("bell", 17)}<span class="badge">${unread}</span></button><div class="dd-menu right wide-dd" hidden><p class="dd-h">Notifications</p>
              <a href="#/app/clients?status=risk" class="dd-n"><span class="chip chip-yellow">${icon("clock", 12)}</span><div><b>${segments().risk} clients à relancer</b><span>Absents depuis plus de 30 jours</span></div></a>
              <a href="#/app/billing" class="dd-n"><span class="chip chip-red">${icon("receipt", 12)}</span><div><b>Facture pack emails à régler</b><span>200 MAD · échéance dans 6 jours</span></div></a>
              <a href="#/app/equipe" class="dd-n"><span class="chip chip-blue">${icon("users", 12)}</span><div><b>Hajar n'a pas activé son accès</b><span>Invitation envoyée il y a 3 jours</span></div></a></div></div>
          </header>
          <div class="demo-strip">${icon("sparkles", 13)} Prototype — données fictives, aucune action n'a d'effet réel. <a href="#/">Site</a> · <a href="#/pos">Caisse</a> · <a href="#/c/${s.customers[0].code}">Carte client</a> · <a href="#/admin">Super admin</a></div>
          <section class="content" id="content">${D.render(p)}</section>
        </main>
      </div>`;
    },
    mount(root, p) {
      const sec = Dash.sections[p.section] ? p.section : "overview";
      const side = root.querySelector("#side"), back = root.querySelector("#side-back");
      const openSide = (o) => { side.classList.toggle("open", o); back.classList.toggle("open", o); };
      root.querySelector("#burger").onclick = () => openSide(true); back.onclick = () => openSide(false); root.querySelector(".side-x").onclick = () => openSide(false);
      root.querySelector("#logout").onclick = async () => { if (await UI.confirmDialog({ title: "Se déconnecter ?", text: "Vous reviendrez à l'écran de connexion.", confirm: "Se déconnecter" })) { Store.logout(); location.hash = "#/login"; } };
      root.querySelector("#tenant").onclick = () => UI.modal({ title: "Changer d'espace", sub: "Un compte peut gérer plusieurs commerces. Les clients, points et équipes de chaque commerce restent séparés.", body: `<div class="stack">${Store.tenants().map((t) => `<button class="tenant ${t.current ? "on" : ""}" data-tn="${t.id}"><span class="t-logo" style="background:${t.color}">${t.logoImg ? `<img src="${t.logoImg}" alt="">` : esc(t.logo)}</span><div><b>${esc(t.name)}</b><span>${t.type === "stamps" ? "Carte à tampons" : "Carte à points"} · ${t.customers} clients${t.current ? " · espace actuel" : ""}</span></div>${t.current ? icon("check", 16) : icon("chevron", 16)}</button>`).join("")}<button class="btn btn-soft btn-block" id="nt">${icon("plus", 15)} Créer un nouveau commerce</button></div>`, onMount(m, c) { m.querySelectorAll("[data-tn]").forEach((b) => (b.onclick = () => { c(); if (Store.useTenant(b.dataset.tn)) { sessionStorage.removeItem("habitu_pos"); UI.toast("Espace : " + S().business.name, S().program.type === "stamps" ? "Carte à tampons" : "Carte à points", "success"); location.hash = "#/app"; Router.render(); } })); m.querySelector("#nt").onclick = () => { c(); Store.update((S) => (S.signup = null)); location.hash = "#/signup"; }; } });
      // dropdowns
      root.querySelectorAll(".dd").forEach((dd) => { const b = dd.querySelector(".dd-btn"), m = dd.querySelector(".dd-menu"); b.onclick = (e) => { e.stopPropagation(); const o = m.hidden; root.querySelectorAll(".dd-menu").forEach((x) => (x.hidden = true)); m.hidden = !o; }; });
      const closeDD = () => root.querySelectorAll(".dd-menu").forEach((x) => (x.hidden = true));
      document.addEventListener("click", closeDD);
      root.querySelectorAll("#loc-dd .dd-menu button").forEach((b) => (b.onclick = () => { root.querySelectorAll("#loc-dd .dd-menu button").forEach((x) => x.classList.toggle("on", x === b)); root.querySelector("#loc-dd .dd-btn span").textContent = b.textContent; UI.toast("Filtre : " + b.textContent, "Les indicateurs multi-sites seraient filtrés côté serveur en production."); }));
      // global search
      const gs = root.querySelector("#gs"), gr = root.querySelector("#gs-res");
      gs.oninput = () => { const r = gs.value.trim() ? Store.search(gs.value) : []; gr.hidden = !gs.value.trim(); gr.innerHTML = r.length ? r.map((c) => `<a href="#/app/clients/${c.id}">${avatar(c.name, 28)}<div><b>${esc(c.name)}</b><span class="mono">${c.code} · ${num(c.points)} ${Dash.unit(c.points)}</span></div></a>`).join("") : `<p class="tiny muted" style="padding:10px">Aucun client pour « ${esc(gs.value)} »</p>`; };
      gs.onkeydown = (e) => { if (e.key === "Enter") { const a = gr.querySelector("a"); a && (location.hash = a.getAttribute("href")); } if (e.key === "Escape") { gs.value = ""; gr.hidden = true; } };
      gs.onblur = () => setTimeout(() => (gr.hidden = true), 180);
      root.querySelectorAll("[data-add-client]").forEach((b) => (b.onclick = Dash.addClientModal));
      const c = root.querySelector("#content");
      const cl = Dash.sections[sec].mount ? Dash.sections[sec].mount(c, p) : null;
      return () => { document.removeEventListener("click", closeDD); cl && cl(); };
    },
  };
})();
