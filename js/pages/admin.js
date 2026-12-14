/* ============================================================
   Super admin console (#/admin/...) — platform view, dark theme.
   ============================================================ */
(function () {
  const { icon, esc, num, money, date, dateTime, ago, avatar } = UI;
  const S = () => Store.get();
  const ST = { active: ["Actif", "chip-green"], trial: ["Formule gratuite", "chip-blue"], past_due: ["Impayé", "chip-yellow"], suspended: ["Suspendu", "chip-red"] };
  const NAV = [["overview", "Vue plateforme", "pulse"], ["businesses", "Commerces", "building"], ["revenue", "Revenus", "trend"], ["support", "Support", "ticket"], ["partners", "Partenaires", "users"], ["audit", "Journal d'audit", "shield"], ["health", "État du système", "bolt"], ["settings", "Réglages plateforme", "settings"]];
  const mrrOf = (b) => (b.status === "active" || b.status === "past_due") && b.period ? priceFor(b.period, b.locations).monthly : 0;
  // The two demo businesses that have a full workspace in this prototype (platform id → store tenant id).
  const FULL = { biz_1: "biz_zellige", biz_3: "biz_barber" };
  // Live customer count for the full demo businesses, seed figure for the others.
  const tenantData = (b) => { const id = FULL[b.id], s = S(); return !id ? null : s.tenantId === id ? s : s.tenants[id] || null; };
  const custOf = (b) => { if (!FULL[b.id]) return b.customers; const t = Store.tenants().find((x) => x.id === FULL[b.id]); return t ? t.customers : b.customers; };
  const logAudit = (what, target) => Store.update((s) => s.audit.unshift({ at: Date.now(), who: s.session.email || "admin@habitu", what, target }));
  const A = {};

  A.overview = {
    t: "Vue plateforme",
    html() {
      const B = S().platformBusinesses, mrr = B.reduce((a, b) => a + mrrOf(b), 0), cust = B.reduce((a, b) => a + custOf(b), 0);
      const by = (k) => B.filter((b) => b.status === k).length;
      const growth = Array.from({ length: 12 }, (_, i) => Math.round(mrr * (0.42 + i * 0.053) + Math.sin(i) * 900));
      const labels = Array.from({ length: 12 }, (_, i) => new Date(Date.now() - (11 - i) * 30 * 864e5).toLocaleDateString("fr-FR", { month: "short" }));
      const cities = {}; B.forEach((b) => (cities[b.city] = (cities[b.city] || 0) + 1)); const topC = Object.entries(cities).sort((a, b) => b[1] - a[1]).slice(0, 6);
      return `<div class="kpis">${Dash.kpi("MRR", "", { icon: "trend", count: mrr, suf: " MAD", delta: 12, spark: growth.slice(-8) })}${Dash.kpi("Commerces actifs", "", { icon: "building", count: by("active"), sub: `${B.length} au total` })}${Dash.kpi("Formule gratuite", "", { icon: "sparkles", count: by("trial"), sub: `≤ ${CONFIG.pricing.freeCustomers} clients` })}${Dash.kpi("Cartes clients", "", { icon: "card", count: cust, sub: "toutes enseignes" })}${Dash.kpi("Impayés", "", { icon: "receipt", count: by("past_due"), sub: "relance automatique J+3" })}${Dash.kpi("Suspendus", "", { icon: "lock", count: by("suspended") })}${Dash.kpi("Tickets ouverts", "", { icon: "ticket", count: S().tickets.filter((t) => t.status === "open").length })}${Dash.kpi("Appels API (24 h)", "", { icon: "code", count: B.reduce((a, b) => a + b.apiCalls, 0) })}</div>
        <div class="grid-2-1"><div class="panel rv"><div class="panel-h"><div><h3>Revenu récurrent mensuel</h3><p class="tiny muted">12 derniers mois · données fictives</p></div></div>${UI.areaChart(growth, { labels, fmt: (v) => num(v / 1000) + "k" })}</div>
          <div class="panel rv"><div class="panel-h"><h3>Commerces par ville</h3></div>${topC.map(([c, n]) => `<div class="bar-line"><span>${esc(c)}</span><b>${n}</b><i style="--w:${(n / topC[0][1]) * 100}%"></i></div>`).join("")}</div></div>
        <div class="grid-2"><div class="panel rv"><div class="panel-h"><h3>À traiter</h3></div>${B.filter((b) => b.status === "past_due").slice(0, 4).map((b) => `<div class="auto-row"><span class="auto-ico" style="background:rgba(245,179,0,.15);color:#FFD166">${icon("receipt", 15)}</span><div class="grow"><b>${esc(b.name)}</b><p class="tiny muted">Paiement échoué · ${esc(b.city)}</p></div><a class="btn btn-soft btn-sm" href="#/admin/businesses/${b.id}">Ouvrir</a></div>`).join("") || Dash.empty("check", "Rien à signaler", "")}</div>
          <div class="panel rv"><div class="panel-h"><h3>Derniers événements</h3><a class="link" href="#/admin/audit">Journal ${icon("arrow", 12)}</a></div><div class="adm-log">${S().audit.slice(0, 5).map((a) => `<div><time>${ago(a.at)}</time><b>${esc(a.who)}</b><span>${esc(a.what)} — ${esc(a.target)}</span></div>`).join("")}</div></div></div>`;
    },
  };

  A.businesses = {
    t: "Commerces",
    html(p) {
      if (p.id) return detail(p.id);
      return `<div class="toolbar rv"><div class="search">${icon("search", 16)}<input id="bs" placeholder="Nom, ville, propriétaire, email…"></div><select class="select sm" id="bc"><option value="">Toutes les activités</option>${CONFIG.categories.map((c) => `<option value="${c.id}">${c.emoji} ${c.label}</option>`).join("")}</select></div>
        <div class="filters rv" id="bf">${[["", "Tous"], ...Object.entries(ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<button data-f="${k}" class="${k ? "" : "on"}">${l} <span>${k ? S().platformBusinesses.filter((b) => b.status === k).length : S().platformBusinesses.length}</span></button>`).join("")}</div>
        <div class="panel rv" id="bl"></div>`;
    },
    mount(root, p) {
      if (p.id) return mountDetail(root, p.id);
      let f = ""; const q = root.querySelector("#bs"), cat = root.querySelector("#bc");
      const draw = () => {
        const t = q.value.trim().toLowerCase();
        const rows = S().platformBusinesses.filter((b) => (!f || b.status === f) && (!cat.value || b.category === cat.value) && (!t || [b.name, b.city, b.owner, b.email].join(" ").toLowerCase().includes(t)));
        root.querySelector("#bl").innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Commerce</th><th>Statut</th><th class="hide-sm">Formule</th><th class="num">Clients</th><th class="num hide-sm">MRR</th><th class="hide-md">Dernière activité</th></tr></thead><tbody>${rows.map((b) => `<tr class="clickable" data-b="${b.id}"><td><div class="row"><span class="t-logo" style="background:#24242b">${(CONFIG.categories.find((c) => c.id === b.category) || {}).emoji || "★"}</span><div><b>${esc(b.name)}</b><div class="tiny muted">${esc(b.city)} · ${esc(b.owner)}</div></div></div></td><td><span class="chip ${ST[b.status][1]}">${ST[b.status][0]}</span></td><td class="hide-sm">${b.period ? CONFIG.pricing.periods[b.period].label + " · " + b.locations + " PDV" : "—"}</td><td class="num">${num(custOf(b))}</td><td class="num hide-sm">${mrrOf(b) ? num(mrrOf(b)) + " MAD" : "—"}</td><td class="hide-md tiny">${ago(b.lastActive)}</td></tr>`).join("")}</tbody></table></div>` : Dash.empty("search", "Aucun commerce", "Aucun résultat pour ces filtres.");
        root.querySelectorAll("[data-b]").forEach((r) => (r.onclick = () => (location.hash = "#/admin/businesses/" + r.dataset.b)));
      };
      q.oninput = draw; cat.onchange = draw;
      root.querySelectorAll("#bf [data-f]").forEach((b) => (b.onclick = () => { f = b.dataset.f; root.querySelectorAll("#bf button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
      draw();
    },
  };
  function detail(id) {
    const b = S().platformBusinesses.find((x) => x.id === id);
    if (!b) return Dash.empty("building", "Commerce introuvable", "", `<a class="btn btn-soft btn-sm" href="#/admin/businesses">Retour</a>`);
    const isDemo = !!FULL[b.id], td = tenantData(b);
    // Real figures for the two full demo businesses; derived demo figures for the others.
    const k = td ? { week: td.transactions.filter((t) => t.type === "earn" && Date.now() - t.at < 7 * 864e5).length, ret: Math.round((td.customers.filter((c) => c.visits >= 2).length / Math.max(1, td.customers.length)) * 100), camp: td.campaigns.length }
      : { week: Math.round(custOf(b) * .21), ret: Math.min(78, 30 + (custOf(b) % 40)), camp: custOf(b) % 7 };
    return `<a class="back-link" href="#/admin/businesses" style="color:rgba(255,255,255,.6)">${icon("arrowL", 14)} Tous les commerces</a>
      <div class="profile-head rv"><div class="row"><span class="t-logo" style="width:56px;height:56px;font-size:26px;background:#24242b">${(CONFIG.categories.find((c) => c.id === b.category) || {}).emoji || "★"}</span><div><h2 class="display" style="font-size:36px;color:#fff">${esc(b.name)}</h2><div class="row wrap"><span class="chip ${ST[b.status][1]}">${ST[b.status][0]}</span><span class="chip mono">${b.id}</span><span class="tiny muted">Inscrit le ${date(b.createdAt)}</span></div></div></div>
        <div class="row wrap">${b.status === "suspended" ? `<button class="btn btn-orange btn-sm" data-act="reactivate">${icon("refresh", 14)} Réactiver</button>` : `<button class="btn btn-danger btn-sm" data-act="suspend">${icon("lock", 14)} Suspendre</button>`}${b.period ? `<button class="btn btn-soft btn-sm" data-act="extend">${icon("gift", 14)} Offrir 1 mois</button>` : ""}<button class="btn btn-soft btn-sm" data-act="impersonate">${icon("eye", 14)} Voir comme le commerçant</button></div></div>
      <div class="grid-1-2"><div class="panel rv"><h3>Fiche</h3><div class="kv"><span>Propriétaire</span><b>${esc(b.owner)}</b><span>Email</span><b>${esc(b.email)}</b><span>Ville</span><b>${esc(b.city)}</b><span>Activité</span><b>${(CONFIG.categories.find((c) => c.id === b.category) || {}).label || ""}</b><span>Formule</span><b>${b.period ? CONFIG.pricing.periods[b.period].label : `Gratuite (≤ ${CONFIG.pricing.freeCustomers} clients)`}</b>${b.credit ? `<span>Mois offerts</span><b>${b.credit}</b>` : ""}<span>Points de vente</span><b>${b.locations}</b><span>MRR</span><b>${mrrOf(b) ? num(mrrOf(b)) + " MAD" : "—"}</b><span>Appels API (24 h)</span><b>${num(b.apiCalls)}</b></div></div>
        <div class="stack-col"><div class="kpis kpis-4">${Dash.kpi("Clients", num(custOf(b)), { icon: "users" })}${Dash.kpi("Passages / 7 j", num(k.week), { icon: "scan" })}${Dash.kpi("Taux de retour", k.ret + " %", { icon: "refresh" })}${Dash.kpi("Campagnes", String(k.camp), { icon: "megaphone" })}</div>
          <p class="tiny muted" style="margin:-4px 0 0">${isDemo ? "Chiffres calculés sur les données de démo de ce commerce." : "Chiffres fictifs : ce commerce n'a pas d'espace complet dans le prototype."}</p>
          <div class="panel rv"><h3>Historique du compte</h3><div class="adm-log">${S().audit.filter((a) => a.target === b.name).map((a) => `<div><time>${dateTime(a.at)}</time><b>${esc(a.who)}</b><span>${esc(a.what)}</span></div>`).join("") || `<p class="tiny muted">Aucun événement administrateur pour ce commerce.</p>`}</div>
          <p class="tiny muted" style="margin-top:12px">${icon("shield", 12)} En production, l'accès « voir comme » sera en lecture seule, limité dans le temps et journalisé. ${isDemo ? "Dans ce prototype, il ouvre l'espace complet du commerce (journalisé)." : "Dans ce prototype, il n'est disponible que pour « Café Zellige » et « Atlas Barber Club »."}</p></div></div></div>`;
  }
  function mountDetail(root, id) {
    const b = S().platformBusinesses.find((x) => x.id === id); if (!b) return;
    root.querySelectorAll("[data-act]").forEach((x) => (x.onclick = async () => {
      const a = x.dataset.act;
      if (a === "suspend") {
        if (!(await UI.confirmDialog({ title: `Suspendre ${b.name} ?`, text: "Le tableau de bord et la caisse du commerce seront bloqués. Les cartes de ses clients restent lisibles, sans gain de points. L'action est journalisée.", confirm: "Suspendre", danger: true }))) return;
        Store.update(() => (b.status = "suspended")); logAudit("Compte suspendu", b.name); UI.toast("Commerce suspendu", b.name, "success");
      } else if (a === "reactivate") {
        if (!(await UI.confirmDialog({ title: `Réactiver ${b.name} ?`, text: "Le commerce retrouve immédiatement l'accès à son espace.", confirm: "Réactiver" }))) return;
        Store.update(() => (b.status = "active")); logAudit("Compte réactivé", b.name); UI.toast("Commerce réactivé", b.name, "success");
      } else if (a === "extend") {
        if (!(await UI.confirmDialog({ title: `Offrir 1 mois à ${b.name} ?`, text: "Le prochain prélèvement sera décalé d'un mois (simulation). L'action est journalisée.", confirm: "Offrir 1 mois" }))) return;
        Store.update(() => (b.credit = (b.credit || 0) + 1)); logAudit("1 mois offert", b.name); UI.toast("1 mois offert", b.name, "success");
      } else if (a === "impersonate") {
        if (!FULL[b.id]) return UI.toast("Non disponible dans la démo", "Seuls « Café Zellige » et « Atlas Barber Club » ont un espace complet dans ce prototype.", "error");
        logAudit("Accès « voir comme »", b.name); Store.useTenant(FULL[b.id]); sessionStorage.removeItem("habitu_pos"); Store.login("owner", S().business.owner + " (vue admin)", "admin@habitu.ma"); location.hash = "#/app"; return;
      }
      Router.render();
    }));
  }

  A.revenue = {
    t: "Revenus",
    html() {
      const B = S().platformBusinesses, paying = B.filter((b) => mrrOf(b));
      const byP = Object.keys(CONFIG.pricing.periods).map((k) => ({ k, n: paying.filter((b) => b.period === k).length, v: paying.filter((b) => b.period === k).reduce((a, b) => a + mrrOf(b), 0) }));
      const mrr = paying.reduce((a, b) => a + mrrOf(b), 0), arpa = mrr / Math.max(1, paying.length);
      return `<div class="kpis kpis-4">${Dash.kpi("MRR", num(mrr) + " MAD", { icon: "trend" })}${Dash.kpi("ARR estimé", num(mrr * 12) + " MAD", { icon: "chart" })}${Dash.kpi("Revenu moyen / commerce", num(arpa) + " MAD", { icon: "building" })}${Dash.kpi("Packs emails", num(B.length * 41) + " MAD", { icon: "mail", sub: "ce mois (estimation démo)" })}</div>
        <div class="grid-2"><div class="panel rv"><div class="panel-h"><h3>MRR par durée d'engagement</h3></div>${UI.barChart(byP.map((x) => x.v), { labels: byP.map((x) => CONFIG.pricing.periods[x.k].label), color: "#3a3a44" })}</div>
          <div class="panel rv"><div class="panel-h"><h3>Répartition</h3></div><div class="donut-row">${UI.donut(byP.map((x, i) => ({ label: CONFIG.pricing.periods[x.k].label, value: x.n, color: ["#F85B04", "#8EB4FF", "#4ADE80"][i] })), { center: `<b class="display" style="color:#fff">${paying.length}</b><small>payants</small>` })}<ul class="legend">${byP.map((x, i) => `<li><a><i style="background:${["#F85B04", "#8EB4FF", "#4ADE80"][i]}"></i>${CONFIG.pricing.periods[x.k].label}<b>${x.n}</b></a></li>`).join("")}</ul></div></div></div>
        <div class="panel rv"><div class="panel-h"><h3>Abonnements payants</h3><button class="btn btn-soft btn-sm" id="rv-exp">${icon("download", 14)} Export CSV</button></div><div class="table-wrap"><table class="table"><thead><tr><th>Commerce</th><th>Formule</th><th class="num">PDV</th><th class="num">MRR</th><th>Statut</th></tr></thead><tbody>${paying.sort((a, b) => mrrOf(b) - mrrOf(a)).map((b) => `<tr class="clickable" data-b="${b.id}"><td><b>${esc(b.name)}</b></td><td>${CONFIG.pricing.periods[b.period].label}</td><td class="num">${b.locations}</td><td class="num">${num(mrrOf(b))} MAD</td><td><span class="chip ${ST[b.status][1]}">${ST[b.status][0]}</span></td></tr>`).join("")}</tbody></table></div></div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-b]").forEach((r) => (r.onclick = () => (location.hash = "#/admin/businesses/" + r.dataset.b)));
      root.querySelector("#rv-exp").onclick = () => Dash.csv("abonnements.csv", [["Commerce", "Formule", "PDV", "MRR"], ...S().platformBusinesses.filter((b) => mrrOf(b)).map((b) => [b.name, b.period, b.locations, mrrOf(b)])]);
    },
  };

  A.support = {
    t: "Support",
    html() {
      const P = { high: ["Haute", "chip-red"], medium: ["Moyenne", "chip-yellow"], low: ["Basse", ""] }, Z = { open: ["Ouvert", "chip-orange"], pending: ["En attente client", "chip-blue"], closed: ["Résolu", "chip-green"] };
      return `<div class="panel rv"><div class="panel-h"><h3>Tickets</h3><span class="tiny muted">Délai de première réponse cible : 2 h ouvrées</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Ticket</th><th>Commerce</th><th>Priorité</th><th>Statut</th><th class="hide-sm">Reçu</th><th></th></tr></thead><tbody>${S().tickets.map((t) => `<tr><td><b class="mono tiny">${t.id}</b><div>${esc(t.subject)}</div></td><td>${esc(t.biz)}</td><td><span class="chip ${P[t.prio][1]}">${P[t.prio][0]}</span></td><td><span class="chip ${Z[t.status][1]}">${Z[t.status][0]}</span></td><td class="hide-sm tiny">${ago(t.at)}</td><td>${t.status !== "closed" ? `<button class="btn btn-soft btn-sm" data-t="${t.id}">Répondre</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { const t = S().tickets.find((x) => x.id === b.dataset.t); UI.modal({
        title: t.id + " · " + t.subject, sub: t.biz,
        body: `<div class="field"><label>Réponse</label><textarea class="textarea" id="rep">Bonjour, merci pour votre message. </textarea><span class="err"></span></div><label class="row tiny" style="margin-top:10px"><input type="checkbox" id="cl" style="accent-color:var(--orange)"> Marquer comme résolu</label>`,
        foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="go">Envoyer (simulation)</button>`,
        onMount(m, close) { m.querySelector("#go").onclick = () => { const v = m.querySelector("#rep").value.trim(); if (v.length < 30) { const f = m.querySelector(".field"); f.classList.add("invalid"); f.querySelector(".err").textContent = "Réponse trop courte (30 caractères min.)."; return; } Store.update(() => (t.status = m.querySelector("#cl").checked ? "closed" : "pending")); close(); UI.toast("Réponse enregistrée (simulation)", "Aucun email réel n'est envoyé depuis le prototype.", "success"); Router.render(); }; },
      }); }));
    },
  };

  A.partners = {
    t: "Partenaires",
    html() {
      const s = S(), rate = CONFIG.partners.commission, T = window.PARTNER_TYPES || {};
      const rows = (s.partners || []).map((p) => { const bs = p.clients.map((n) => s.platformBusinesses.find((b) => b.name === n)).filter(Boolean), mrr = bs.reduce((a, b) => a + mrrOf(b), 0); return { p, bs, mrr, com: Math.round((mrr * rate) / 100) }; });
      const apps = (s.partnerApps || []).filter((a) => a.status === "pending");
      return `<div class="kpis kpis-4">${Dash.kpi("Partenaires actifs", "", { icon: "users", count: rows.filter((r) => r.p.status === "active").length })}${Dash.kpi("Commerces apportés", "", { icon: "building", count: rows.reduce((a, r) => a + r.bs.length, 0) })}${Dash.kpi("Commissions du mois", num(rows.reduce((a, r) => a + r.com, 0)) + " MAD", { icon: "wallet", sub: `${rate} % du MRR apporté` })}${Dash.kpi("Candidatures", "", { icon: "ticket", count: apps.length, sub: "en attente" })}</div>
        <div class="panel rv"><div class="panel-h"><div><h3>Candidatures à traiter</h3><p class="tiny muted">Envoyées depuis la page publique « Programme partenaires ».</p></div><a class="btn btn-soft btn-sm" href="#/partenaires" target="_blank" rel="noopener">${icon("eye", 14)} Voir la page publique</a></div>
          ${apps.length ? apps.map((a) => `<div class="auto-row"><span class="auto-ico" style="background:rgba(142,180,255,.15);color:#8EB4FF">${icon("users", 15)}</span><div class="grow"><b>${esc(a.name)}</b><p class="tiny muted">${esc(T[a.type] || a.type)} · ${esc(a.city)} · ${esc(a.contact)} · ${esc(a.email)} · réseau : ${esc(a.network)} · reçue ${ago(a.at)}</p></div><div class="row wrap"><button class="btn btn-orange btn-sm" data-ok="${a.id}">Accepter</button><button class="btn btn-soft btn-sm" data-no="${a.id}">Refuser</button></div></div>`).join("") : Dash.empty("check", "Aucune candidature en attente", "")}</div>
        <div class="panel rv"><div class="panel-h"><h3>Partenaires</h3><span class="tiny muted">Données fictives · commission = ${rate} % du MRR des commerces apportés, pendant ${CONFIG.partners.months} mois</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Partenaire</th><th class="hide-sm">Type</th><th class="num">Commerces</th><th class="num hide-sm">MRR apporté</th><th class="num">Commission / mois</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.p.name)}</b><div class="tiny muted">${esc(r.p.city)} · ${esc(r.p.contact)} · depuis ${date(r.p.since)}</div>${r.bs.length ? `<div class="tiny muted">${r.bs.map((b) => esc(b.name)).join(", ")}</div>` : ""}</td><td class="hide-sm">${esc(T[r.p.type] || r.p.type)}</td><td class="num">${r.bs.length}</td><td class="num hide-sm">${num(r.mrr)} MAD</td><td class="num"><b>${num(r.com)} MAD</b></td></tr>`).join("")}</tbody></table></div></div>`;
    },
    mount(root) {
      const decide = async (id, ok) => {
        const a = S().partnerApps.find((x) => x.id === id);
        if (!(await UI.confirmDialog({ title: ok ? `Accepter ${a.name} ?` : `Refuser ${a.name} ?`, text: ok ? "Le partenaire est ajouté à la liste. En production, il recevrait son lien et ses accès par email (rien n'est envoyé ici)." : "La candidature est archivée. En production, un email de réponse serait envoyé (rien n'est envoyé ici).", confirm: ok ? "Accepter" : "Refuser", danger: !ok }))) return;
        Store.update((s) => { a.status = ok ? "accepted" : "rejected"; if (ok) s.partners.push({ id: "pa_" + Date.now(), name: a.name, type: a.type, city: a.city, contact: a.contact, email: a.email, since: Date.now(), status: "active", clients: [] }); });
        logAudit(ok ? "Partenaire accepté" : "Candidature partenaire refusée", a.name); UI.toast(ok ? "Partenaire accepté" : "Candidature refusée", a.name, "success"); Router.render();
      };
      root.querySelectorAll("[data-ok]").forEach((b) => (b.onclick = () => decide(b.dataset.ok, true)));
      root.querySelectorAll("[data-no]").forEach((b) => (b.onclick = () => decide(b.dataset.no, false)));
    },
  };

  A.audit = {
    t: "Journal d'audit",
    html() { return `<div class="panel rv"><div class="panel-h"><div><h3>Actions sensibles</h3><p class="tiny muted">Ajout seul : une entrée ne peut être ni modifiée ni supprimée.</p></div></div><div class="adm-log">${S().audit.map((a) => `<div><time>${dateTime(a.at)}</time><b>${esc(a.who)}</b><span>${esc(a.what)} — <u>${esc(a.target)}</u></span></div>`).join("")}</div></div>
      <div class="panel rv"><div class="panel-h"><h3>Mouvements de points · ${esc(S().business.name)}</h3><span class="tiny muted">Corrections & annulations</span></div>${Dash.txTable(S().transactions.filter((t) => t.type === "adjust" || t.type === "refund").slice(0, 15))}</div>`; },
  };

  A.health = {
    t: "État du système",
    html() {
      const items = [["Application web", "ok", "Site statique (HTML/JS), sans serveur d'application", [9, 9, 9, 9, 9, 9, 9, 9]], ["Base de données", "na", "Non connectée — données en localStorage", null], ["Apple Wallet (pass)", "na", "Non connecté — génération .pkpass simulée", null], ["Google Wallet API", "na", "Non connecté — lien de sauvegarde simulé", null], ["Envoi d'emails", "na", "Non connecté — envois simulés", null], ["Passerelle de paiement", "na", "Non connectée — paiements simulés", null], ["File hors-ligne caisse", S().offline ? "warn" : "ok", S().offline ? `${S().transactions.filter((t) => t.status === "queued").length} opération(s) en attente` : "Vide", [2, 1, 3, 0, 1, 0, 0, 0]], ["Stockage navigateur", "ok", `${Math.round(JSON.stringify(S()).length / 1024)} Ko utilisés`, [3, 4, 4, 5, 5, 6, 6, 7]]];
      return `<div class="panel rv"><div class="panel-h"><div><h3>Services</h3><p class="tiny muted">État réel du prototype : rien d'externe n'est branché.</p></div></div><div class="health">${items.map(([n, s, d, sp]) => `<div class="hc"><div class="row"><span class="dot ${s === "ok" ? "" : s}"></span><b>${n}</b><span class="chip ${s === "ok" ? "chip-green" : s === "warn" ? "chip-yellow" : ""}">${s === "ok" ? "OK" : s === "warn" ? "Attention" : "Non connecté"}</span></div><span class="tiny muted">${d}</span>${sp ? UI.spark(sp, "#F85B04", 160, 28) : ""}</div>`).join("")}</div></div>`;
    },
  };

  A.settings = {
    t: "Réglages plateforme",
    html() {
      const p = CONFIG.pricing;
      return `<div class="grid-1-1"><div class="panel rv"><h3>Tarifs publics</h3><div class="kv"><span>Prix par point de vente</span><b>${p.monthlyPerLocation} MAD / mois</b><span>Gratuit jusqu'à</span><b>${p.freeCustomers} clients</b><span>Semestriel</span><b>${p.periods.semester.discountMonths} mois offert</b><span>Annuel</span><b>${p.periods.yearly.discountMonths} mois offerts</b><span>Promo en cours</span><b>${p.promo.active ? esc(p.promo.label) : "Aucune"}</b><span>Plaque NFC</span><b>${p.nfcPlate} MAD</b><span>Commission partenaires</span><b>${CONFIG.partners.commission} % pendant ${CONFIG.partners.months} mois</b></div><p class="tiny muted" style="margin-top:12px">Ces valeurs viennent de <span class="mono">js/config.js</span> : une seule source pour le site, l'onboarding et la facturation.</p></div>
        <div class="panel rv"><h3>Sécurité de la console</h3>${[["Double authentification obligatoire pour les admins", true], ["Accès « voir comme » en lecture seule", true], ["Expiration des sessions admin après 30 min", true], ["Alerte sur corrections > 300 pts", true]].map(([l, on]) => `<div class="auto-row"><div class="grow"><b>${l}</b></div><label class="switch"><input type="checkbox" ${on ? "checked" : ""} data-sec><span></span></label></div>`).join("")}</div></div>
        <div class="panel rv"><h3>Données de démonstration</h3><p class="tiny muted">Remet le prototype dans son état initial (clients, transactions, abonnements…). Ne touche que le stockage de ce navigateur.</p><button class="btn btn-danger btn-sm" id="reset">${icon("refresh", 14)} Réinitialiser la démo</button></div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-sec]").forEach((x) => (x.onchange = () => UI.toast("Réglage enregistré (simulation)", "")));
      root.querySelector("#reset").onclick = async () => { if (await UI.confirmDialog({ title: "Réinitialiser toutes les données de démo ?", text: "Les modifications faites dans le prototype (clients ajoutés, points, réglages) seront effacées de ce navigateur.", confirm: "Réinitialiser", danger: true })) { const ses = S().session; Store.reset(); Store.login(ses.role, ses.name, ses.email); UI.toast("Démo réinitialisée", "", "success"); Router.render(); } };
    },
  };

  Pages.admin = {
    title: (p) => ((A[p.section] || A.overview).t) + " — Admin " + CONFIG.brand.name,
    render(p) {
      const sec = A[p.section] ? p.section : "overview", s = S();
      return `<div class="adm">
        <aside class="side" id="side"><div class="side-top"><a href="#/" class="side-logo">${UI.logo(true)}</a><button class="icon-btn side-x" aria-label="Fermer">${icon("x", 16)}</button></div><span class="adm-tag">${icon("shield", 12)} Super admin</span>
          <nav class="side-nav">${NAV.map(([k, l, ic]) => `<a href="#/admin/${k}" class="${k === sec ? "on" : ""}">${icon(ic, 17)}<span>${l}</span>${k === "support" ? `<em>${s.tickets.filter((t) => t.status === "open").length}</em>` : k === "businesses" ? `<em>${s.platformBusinesses.length}</em>` : k === "partners" && (s.partnerApps || []).some((a) => a.status === "pending") ? `<em>${s.partnerApps.filter((a) => a.status === "pending").length}</em>` : ""}</a>`).join("")}</nav>
          <div class="side-user" style="margin-top:auto">${avatar(s.session.name, 34)}<div><b>${esc(s.session.name)}</b><span>${esc(s.session.email || "")}</span></div><button class="icon-btn" id="logout" aria-label="Se déconnecter" style="background:#24242b;color:#fff">${icon("logout", 15)}</button></div></aside>
        <div class="side-back" id="side-back"></div>
        <main class="main"><header class="top"><button class="icon-btn burger" id="burger" aria-label="Menu">${icon("menu", 18)}</button><h1 class="display top-h">${(A[sec]).t}</h1><div class="gsearch">${icon("search", 15)}<input id="ags" placeholder="Aller à un commerce…" list="bizlist"><datalist id="bizlist">${s.platformBusinesses.map((b) => `<option value="${esc(b.name)}">`).join("")}</datalist></div></header>
          <div class="demo-strip">${icon("shield", 13)} Console fictive — ${s.platformBusinesses.length} commerces de démonstration. « Café Zellige » et « Atlas Barber Club » ont un espace complet.</div>
          <section class="content" id="content">${A[sec].html(p)}</section></main></div>`;
    },
    mount(root, p) {
      const sec = A[p.section] ? p.section : "overview";
      const side = root.querySelector("#side"), back = root.querySelector("#side-back");
      const o = (v) => { side.classList.toggle("open", v); back.classList.toggle("open", v); };
      root.querySelector("#burger").onclick = () => o(true); back.onclick = () => o(false); root.querySelector(".side-x").onclick = () => o(false);
      root.querySelector("#logout").onclick = () => { Store.logout(); location.hash = "#/login"; };
      root.querySelector("#ags").onchange = (e) => { const b = S().platformBusinesses.find((x) => x.name === e.target.value); b ? (location.hash = "#/admin/businesses/" + b.id) : UI.toast("Aucun commerce de ce nom", "", "error"); };
      const c = root.querySelector("#content");
      return A[sec].mount ? A[sec].mount(c, p) : null;
    },
  };
})();
