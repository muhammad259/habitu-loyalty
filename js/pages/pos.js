/* ============================================================
   Staff POS / caisse (#/pos) — PIN identity, simulated QR scan,
   lookup, award, redeem, correct, cancel, offline queue.
   ============================================================ */
(function () {
  const { icon, esc, num, money, avatar, dateTime, ago } = UI;
  const S = () => Store.get();
  const KEY = "habitu_pos";
  const DEMO_PIN = "1234";
  let st = load();
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function persist() { try { sessionStorage.setItem(KEY, JSON.stringify({ staffId: st.staffId, loc: st.loc })); } catch (e) {} }
  const me = () => S().staff.find((x) => x.id === st.staffId && x.status === "active");
  const canManage = () => { const m = me(); return m && m.role !== "cashier"; };
  const opts = () => ({ staff: me().name, location: st.loc });
  const U = (n) => Store.unit(n);

  /* ---------------- PIN screen ---------------- */
  function pinView() {
    const staff = S().staff.filter((x) => x.status === "active");
    return `<div class="pin-screen"><div class="pin-box">
      <a href="#/">${UI.logo(true)}</a><p class="hand" style="font-family:var(--f-hand);font-size:26px;color:var(--orange);margin:0">Bonne journée à la caisse</p>
      <h1 class="display">Qui encaisse ?</h1>
      <div class="pin-staff">${staff.map((m, i) => `<button data-s="${m.id}" class="${i === Math.max(0, staff.findIndex((x) => x.role === "cashier")) ? "on" : ""}">${avatar(m.name, 44)}<span>${esc(m.name.split(" ")[0])}</span><small class="tiny" style="opacity:.55">${m.role === "cashier" ? "Caisse" : m.role === "manager" ? "Responsable" : "Propriétaire"}</small></button>`).join("")}</div>
      <div class="pin-dots" id="dots">${"<i></i>".repeat(4)}</div>
      <p class="tiny" id="pin-msg" style="color:rgba(255,255,255,.55);margin:0">Code PIN de démonstration : <b style="color:#fff">${DEMO_PIN}</b></p>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join("")}<button data-k="c" aria-label="Effacer">${icon("arrowL", 22)}</button><button data-k="0">0</button><button data-k="ok" style="background:var(--orange)" aria-label="Valider">${icon("check", 24)}</button></div>
      <a href="#/" class="tiny" style="color:rgba(255,255,255,.5)">Quitter la caisse</a></div></div>`;
  }
  function mountPin(root) {
    let pin = "", sel = root.querySelector(".pin-staff .on").dataset.s, fails = 0, lockUntil = 0;
    const dots = root.querySelector("#dots"), msg = root.querySelector("#pin-msg");
    const paint = () => dots.querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i < pin.length));
    root.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { sel = b.dataset.s; root.querySelectorAll("[data-s]").forEach((x) => x.classList.toggle("on", x === b)); pin = ""; paint(); }));
    const submit = () => {
      if (Date.now() < lockUntil) return;
      if (pin === DEMO_PIN) { st.staffId = sel; const m = me(); if (!S().locations.some((l) => l.name === st.loc)) st.loc = m.location === "Toutes" ? S().locations[0].name : m.location; persist(); UI.toast("Bonjour " + m.name.split(" ")[0], "Caisse ouverte · " + st.loc, "success"); Router.render(); return; }
      fails++; dots.classList.remove("err"); void dots.offsetWidth; dots.classList.add("err"); pin = ""; paint();
      if (fails >= 5) { lockUntil = Date.now() + 30000; msg.innerHTML = `<span style="color:#FF8A80">Trop d'essais. Caisse verrouillée 30 secondes.</span>`; setTimeout(() => { fails = 0; msg.innerHTML = `Code PIN de démonstration : <b style="color:#fff">${DEMO_PIN}</b>`; }, 30000); }
      else msg.innerHTML = `<span style="color:#FF8A80">Code incorrect · ${5 - fails} essai(s) restant(s)</span>`;
    };
    const key = (k) => { if (Date.now() < lockUntil) return; if (k === "c") pin = pin.slice(0, -1); else if (k === "ok") return submit(); else if (pin.length < 4) pin += k; paint(); if (pin.length === 4) setTimeout(submit, 160); };
    root.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => key(b.dataset.k)));
    const onKey = (e) => { if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("c"); else if (e.key === "Enter") key("ok"); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }

  /* ---------------- Main POS ---------------- */
  function view(p) {
    const m = me(), s = S();
    if (p.loc && s.locations.some((l) => l.name === p.loc)) { st.loc = p.loc; persist(); }
    const queued = s.transactions.filter((t) => t.status === "queued").length;
    return `<div class="pos-app">
      <header class="pos-top"><a href="#/" aria-label="Accueil">${UI.logo(true, 28)}</a>
        <div class="grow"><span class="pos-pill">${icon("store", 14)} ${esc(s.business.name)} ·
          <select id="loc" style="background:none;border:0;color:#fff;font-weight:700">${s.locations.map((l) => `<option ${l.name === st.loc ? "selected" : ""} style="color:#000">${esc(l.name)}</option>`).join("")}</select></span>
          <button class="pos-pill ${s.offline ? "off" : ""}" id="net" title="Simuler une coupure réseau"><span class="dot"></span>${s.offline ? `Hors-ligne · ${queued} en attente` : "En ligne"}</button>
          <span class="demo-flag" style="position:static">Simulation</span></div>
        <span class="pos-pill">${avatar(m.name, 24)} ${esc(m.name)}</span>
        ${canManage() ? `<a class="btn btn-sm btn-white" href="#/app">${icon("home", 14)} Tableau de bord</a>` : ""}
        <button class="btn btn-sm btn-soft" id="lock">${icon("lock", 14)} Verrouiller</button></header>
      <div class="pos-body"><main class="pos-main" id="pm"></main>
        <aside class="pos-side"><h4>Passages du jour · ${esc(st.loc)}</h4><div id="feed"></div>
          <div class="pos-card" style="padding:16px;margin-top:8px"><p class="tiny" style="margin:0 0 6px;color:rgba(255,255,255,.6)">Règle en vigueur</p><b>${s.program.type === "stamps" ? `1 tampon par achat ≥ ${s.program.minPurchase} DH` : `${s.program.earnRate} pt / ${s.program.earnPer} DH · minimum ${s.program.minPurchase} DH`}</b></div></aside></div></div>`;
  }
  function feed(root) {
    const rows = S().transactions.filter((t) => t.location === st.loc && t.at > Date.now() - 864e5).slice(0, 12);
    root.querySelector("#feed").innerHTML = rows.length ? rows.map((t) => { const c = Store.customer(t.customerId), k = Dash.T[t.type] || Dash.T.earn; return `<div class="pos-tx"><span class="tx-ico ${k.c}">${icon(k.i, 13)}</span><div><b>${esc(c ? c.name : "")}</b><span>${k.l} · ${esc(t.staff)} · ${ago(t.at)}${t.status === "queued" ? " · en attente" : ""}</span></div><b class="${t.points >= 0 ? "pos" : "neg"}">${t.points >= 0 ? "+" : ""}${t.points}</b></div>`; }).join("") : `<p class="tiny" style="color:rgba(255,255,255,.45)">Aucun passage aujourd'hui sur ce site.</p>`;
  }

  /* --- step 1: find customer --- */
  function findView() {
    return `<div class="pos-card"><div class="row between wrap"><h2 class="display">Scanner la carte</h2><button class="btn btn-orange btn-sm" id="newc">${icon("plus", 14)} Nouveau client</button></div>
      <p class="muted" style="margin:6px 0 16px">Le client présente le QR de sa carte (wallet ou page web). Ou cherchez-le par code, nom ou téléphone.</p>
      <div class="scan-zone" id="scan"><div class="scan-frame"><i></i><i></i><i></i><i></i>${UI.qr("scan-demo", 130, "#fff", "transparent")}</div><span class="scan-line"></span><p class="scan-hint">${icon("scan", 14)} Toucher pour simuler un scan — aucune caméra n'est utilisée dans le prototype</p></div></div>
      <div class="pos-card"><div class="pos-search"><input class="input" id="q" placeholder="Code (H-XXXXXX), nom ou téléphone" autocomplete="off"><button class="btn btn-orange" id="go">${icon("search", 18)}</button></div><div class="pos-res" id="res" style="margin-top:10px"></div></div>`;
  }
  function mountFind(pm, select) {
    const q = pm.querySelector("#q"), res = pm.querySelector("#res");
    const draw = () => { const r = q.value.trim() ? Store.search(q.value) : []; res.innerHTML = q.value.trim() ? (r.length ? r.map((c) => `<button data-c="${c.id}">${avatar(c.name, 36)}<div><b>${esc(c.name)}</b><span class="mono">${c.code} · ${esc(c.phone)}</span></div><b>${num(c.points)} ${U(c.points)}</b></button>`).join("") : `<p class="tiny muted">Aucun client trouvé. Vérifiez le code ou créez-le.</p>`) : ""; res.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => select(b.dataset.c))); };
    q.oninput = draw;
    const go = () => { const c = Store.customer(q.value); if (c) select(c.id); else { const r = Store.search(q.value); r.length === 1 ? select(r[0].id) : draw(); } };
    pm.querySelector("#go").onclick = go; q.onkeydown = (e) => e.key === "Enter" && go();
    pm.querySelector("#scan").onclick = (e) => {
      const z = e.currentTarget; if (z.classList.contains("scanning")) return;
      z.classList.add("scanning"); z.querySelector(".scan-hint").textContent = "Lecture du code…";
      const list = S().customers, c = list[Math.floor(Math.random() * Math.min(list.length, 40))];
      setTimeout(() => { z.classList.add("found"); z.querySelector(".scan-hint").textContent = "Carte reconnue · " + c.code; setTimeout(() => select(c.id), 450); }, 1300);
    };
    pm.querySelector("#newc").onclick = () => UI.modal({
      title: "Nouveau client", sub: "Inscription en caisse : la carte est envoyée par SMS (simulation).",
      body: `<form id="nc" class="stack" novalidate><div class="field"><label>Prénom et nom</label><input class="input" name="n"><span class="err"></span></div><div class="field"><label>Téléphone</label><input class="input" name="p" inputmode="tel"><span class="err"></span></div><label class="row tiny"><input type="checkbox" name="c" style="accent-color:var(--orange)"> Le client accepte les offres par notification</label></form>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="nc-go">Créer et sélectionner</button>`,
      onMount(m, close) { m.querySelector("#nc-go").onclick = () => { const f = m.querySelector("#nc"); if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Nom requis." : ""), p: (v) => (v.replace(/\D/g, "").length < 9 ? "Numéro incomplet." : "") })) return; const r = Store.addCustomer({ name: f.n.value, phone: f.p.value, consent: f.c.checked, location: st.loc, source: "pos" }); if (!r.ok) { const fl = f.p.closest(".field"); fl.classList.add("invalid"); fl.querySelector(".err").textContent = r.error; return; } close(); UI.toast("Carte créée", `${r.customer.code} · +${S().program.welcomeBonus} ${U(S().program.welcomeBonus)} de bienvenue`, "success"); select(r.customer.id); }; },
    });
    setTimeout(() => q.focus(), 50);
  }

  /* --- step 2: act on customer --- */
  function custView(c, tab) {
    const stt = Store.statusOf(c), unit = S().program.type === "stamps" ? "tampons" : "pts";
    const tabs = [["earn", "Achat", "plus", false], ["redeem", "Récompense", "gift", false], ["adjust", "Corriger", "edit", true], ["cancel", "Annuler un achat", "undo", true]];
    return `<div class="pos-card"><div class="pos-cust">${avatar(c.name, 60)}<div class="grow"><h2 class="display">${esc(c.name)}</h2><div class="row wrap"><span class="chip ${stt.cls}">${stt.label}</span><span class="chip mono">${c.code}</span><span class="tiny muted">${c.visits} visites · dernière ${ago(c.lastVisit)}</span></div></div>
      <div class="pos-bal"><span class="tiny muted">Solde</span><b id="bal">${num(c.points)}</b><span class="tiny muted">${unit}</span></div><button class="icon-btn" id="clear" aria-label="Changer de client" style="background:#26252a;color:#fff">${icon("x", 18)}</button></div></div>
      <div class="pos-tabs">${tabs.map(([k, l, ic, r]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${icon(r && !canManage() ? "lock" : ic, 15)} ${l}</button>`).join("")}</div>
      <div class="pos-card" id="act"></div>`;
  }
  function earnView() {
    return `<div class="grid-1-1" style="gap:24px"><div><p class="tiny muted" style="margin:0">Montant du ticket</p><div class="amount-disp"><span id="amt">0</span> <small>DH</small></div>
        <div class="earn-prev"><span>Le client gagne</span><b id="pv">0</b></div>
        <div class="field"><label>N° de ticket (facultatif — bloque les doublons)</label><input class="input" id="ref" placeholder="T-48213"></div>
        <button class="btn btn-orange btn-lg btn-block" id="ok" style="margin-top:14px" disabled>${icon("check", 18)} Valider l'achat</button></div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join("")}<button data-k=",">,</button><button data-k="0">0</button><button data-k="c" aria-label="Effacer">${icon("arrowL", 22)}</button></div></div>`;
  }
  function success(pm, { title, big, sub, c }) {
    pm.querySelector("#act").innerHTML = `<div class="pos-success"><span class="big">${icon("check", 46)}</span><h2 class="display">${big}</h2><b>${title}</b><p class="muted" style="margin:0">${sub}</p>
      <div class="row wrap" style="justify-content:center;margin-top:12px"><button class="btn btn-orange btn-lg" id="next">${icon("scan", 18)} Client suivant</button><button class="btn btn-soft" id="again">Autre opération pour ${esc(c.name.split(" ")[0])}</button></div></div>`;
    const b = pm.querySelector("#bal"); b && UI.tween(b, c.points, num, 700);
  }

  function mountMain(root, p) {
    const pm = root.querySelector("#pm");
    let cust = null, tab = "earn";
    const toFind = () => { cust = null; pm.innerHTML = findView(); mountFind(pm, pick); };
    const pick = (id) => { cust = Store.customer(id); tab = "earn"; drawCust(); };
    const drawCust = () => {
      pm.innerHTML = custView(cust, tab);
      pm.querySelector("#clear").onclick = toFind;
      pm.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => {
        if ((b.dataset.t === "adjust" || b.dataset.t === "cancel") && !canManage()) return UI.toast("Réservé aux responsables", "Demandez à un responsable de se connecter sur la caisse.", "error");
        tab = b.dataset.t; drawCust();
      }));
      ({ earn: actEarn, redeem: actRedeem, adjust: actAdjust, cancel: actCancel })[tab]();
    };
    const after = () => { feed(root); const n = pm.querySelector("#next"), a = pm.querySelector("#again"); n && (n.onclick = toFind); a && (a.onclick = () => { tab = "earn"; drawCust(); }); };

    let onKey = null;
    const actEarn = () => {
      const act = pm.querySelector("#act"); act.innerHTML = earnView();
      let v = ""; const amt = act.querySelector("#amt"), pv = act.querySelector("#pv"), ok = act.querySelector("#ok");
      const paint = () => { amt.textContent = v || "0"; const n = parseFloat(v.replace(",", ".")) || 0, pts = Store.previewEarn(n); pv.textContent = pts ? `+${pts} ${S().program.type === "stamps" ? "tampon" : "pts"}` : n ? `min. ${S().program.minPurchase} DH` : "0"; ok.disabled = !n; };
      const key = (k) => { if (k === "c") v = v.slice(0, -1); else if (k === ",") { if (!v.includes(",") && v) v += ","; } else if (v.replace(",", "").length < 7) { if (v.includes(",") && v.split(",")[1].length >= 2) return; v = v === "0" ? k : v + k; } paint(); };
      act.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => key(b.dataset.k)));
      onKey = (e) => { if (e.target.tagName === "INPUT") return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "," || e.key === ".") key(","); else if (e.key === "Backspace") key("c"); else if (e.key === "Enter" && !ok.disabled) ok.click(); };
      ok.onclick = async () => {
        const n = parseFloat(v.replace(",", ".")), ref = act.querySelector("#ref").value.trim() || null;
        if (n > 2000 && !(await UI.confirmDialog({ title: `Confirmer ${money(n)} ?`, text: "Montant élevé : vérifiez qu'il n'y a pas de zéro en trop.", confirm: "C'est correct" }))) return;
        ok.classList.add("loading");
        setTimeout(() => {
          const r = Store.earn(cust.id, n, ref, opts()); ok.classList.remove("loading"); if (r.ok) Dash.setupDone("pos");
          if (!r.ok) return UI.toast("Achat refusé", r.error, "error");
          const nr = Store.nextReward(r.customer);
          success(pm, { c: r.customer, big: `+${r.tx.points}`, title: `${r.tx.points} ${S().program.type === "stamps" ? "tampon(s)" : "points"} crédités · ${money(n)}`, sub: (S().offline ? "Enregistré hors-ligne — synchronisé au retour du réseau. " : "Carte mise à jour, notification sur l'écran verrouillé (simulation). ") + (nr.available.length ? `🎁 ${nr.available.length} récompense(s) disponible(s) !` : nr.next ? `Plus que ${nr.missing} ${U(nr.missing)} pour « ${nr.next.title} ».` : "") });
          if (Store.nextReward(r.customer).available.length) UI.confetti(60);
          after();
        }, 500);
      };
      paint();
    };
    const actRedeem = () => {
      const act = pm.querySelector("#act"), rs = S().rewards.filter((r) => r.active).sort((a, b) => a.cost - b.cost);
      act.innerHTML = `<p class="muted" style="margin:0 0 12px">Touchez la récompense choisie par le client. Les récompenses grisées ne sont pas encore atteintes.</p><div class="pos-rw">${rs.map((r) => `<button data-r="${r.id}" ${cust.points < r.cost ? "disabled" : ""}><span class="e">${r.emoji}</span><b>${esc(r.title)}</b><small>${num(r.cost)} ${U(r.cost)}${cust.points < r.cost ? ` · manque ${num(r.cost - cust.points)}` : ""}</small></button>`).join("")}</div>`;
      act.querySelectorAll("[data-r]").forEach((b) => (b.onclick = async () => {
        const r = rs.find((x) => x.id === b.dataset.r);
        if (!(await UI.confirmDialog({ title: `Offrir « ${r.title} » ?`, text: `${num(r.cost)} ${U(r.cost)} seront débités. Solde après : ${num(cust.points - r.cost)} ${U(cust.points - r.cost)}.`, confirm: "Valider la récompense" }))) return;
        const x = Store.redeem(cust.id, r.id, opts()); if (!x.ok) return UI.toast("Refusé", x.error, "error");
        UI.confetti(90); success(pm, { c: x.customer, big: r.emoji, title: `« ${r.title} » offert`, sub: `−${num(r.cost)} ${U(r.cost)} · nouveau solde ${num(x.customer.points)} ${U(x.customer.points)}` }); after();
      }));
    };
    const actAdjust = () => {
      const act = pm.querySelector("#act");
      act.innerHTML = `<form id="adj" novalidate style="max-width:520px"><div class="seg" id="sign"><button type="button" data-v="1" class="on">${icon("plus", 14)} Ajouter</button><button type="button" data-v="-1">${icon("minus", 14)} Retirer</button></div>
        <div class="grid2" style="margin-top:14px"><div class="field"><label>Points</label><input class="input" name="p" type="number" min="1" placeholder="10"><span class="err"></span></div><div class="field"><label>Motif (obligatoire)</label><select class="select" name="m"><option value="">Choisir…</option><option>Oubli de scan au passage précédent</option><option>Erreur de montant saisi</option><option>Geste commercial</option><option>Réclamation client</option><option>Autre</option></select><span class="err"></span></div></div>
        <div class="field" style="margin-top:12px"><label>Précision</label><input class="input" name="d" placeholder="Ex : ticket T-48213 du 12/12"></div>
        <button class="btn btn-orange" style="margin-top:14px">Enregistrer la correction</button><p class="tiny muted">Tracé dans le journal avec votre nom (${esc(me().name)}).</p></form>`;
      let sign = 1; UI.seg(act.querySelector("#sign"), (v) => (sign = +v));
      act.querySelector("#adj").onsubmit = (e) => {
        e.preventDefault(); const f = e.target;
        if (!UI.validate(f, { p: (v) => (!(+v > 0) ? "Nombre positif." : +v > 500 ? "Au-delà de 500 pts, passez par le tableau de bord." : ""), m: (v) => (!v ? "Choisissez un motif." : "") })) return;
        const r = Store.adjust(cust.id, sign * +f.p.value, f.m.value + (f.d.value ? " — " + f.d.value : ""), opts());
        if (!r.ok) { const fl = f.p.closest(".field"); fl.classList.add("invalid"); fl.querySelector(".err").textContent = r.error; return; }
        success(pm, { c: r.customer, big: (r.tx.points > 0 ? "+" : "") + r.tx.points, title: "Correction enregistrée", sub: r.tx.note }); after();
      };
    };
    const actCancel = () => {
      const act = pm.querySelector("#act"), tx = Store.txFor(cust.id).filter((t) => t.type === "earn").slice(0, 6);
      act.innerHTML = tx.length ? `<p class="muted" style="margin:0 0 10px">Annuler un achat retire les points qu'il a rapportés (sans jamais passer le solde sous zéro).</p>${tx.map((t) => `<div class="pos-tx"><span class="tx-ico chip-green">${icon("receipt", 13)}</span><div><b>${money(t.amount)} · +${t.points} ${U(t.points)}</b><span class="mono">${t.ref} · ${dateTime(t.at)} · ${esc(t.staff)}</span></div>${t.refunded ? `<span class="chip">Annulé</span>` : `<button class="btn btn-sm btn-danger" data-ref="${t.ref}">Annuler</button>`}</div>`).join("")}` : `<p class="muted">Aucun achat à annuler pour ce client.</p>`;
      act.querySelectorAll("[data-ref]").forEach((b) => (b.onclick = async () => {
        if (!(await UI.confirmDialog({ title: "Annuler l'achat " + b.dataset.ref + " ?", text: "Les points correspondants seront retirés du solde du client.", confirm: "Annuler l'achat", danger: true }))) return;
        const r = Store.refund(b.dataset.ref, opts()); if (!r.ok) return UI.toast("Impossible", r.error, "error");
        success(pm, { c: r.customer, big: String(r.tx.points), title: "Achat annulé", sub: r.lost ? `${r.lost} ${U(r.lost)} avaient déjà été dépensés : non repris.` : "Retiré du solde." }); after();
      }));
    };
    const keyRouter = (e) => onKey && tab === "earn" && cust && pm.querySelector("#amt") && onKey(e);
    addEventListener("keydown", keyRouter);

    root.querySelector("#lock").onclick = () => { st.staffId = null; persist(); Router.render(); };
    root.querySelector("#loc").onchange = (e) => { st.loc = e.target.value; persist(); feed(root); UI.toast("Point de vente : " + st.loc, ""); };
    root.querySelector("#net").onclick = () => {
      const goingOff = !S().offline, n = Store.setOffline(goingOff);
      UI.toast(goingOff ? "Mode hors-ligne simulé" : "Connexion rétablie", goingOff ? "Les passages sont gardés sur l'appareil et envoyés au retour du réseau." : `${n} opération(s) synchronisée(s).`, goingOff ? "info" : "success");
      const b = root.querySelector("#net"); b.classList.toggle("off", goingOff); b.innerHTML = `<span class="dot"></span>${goingOff ? "Hors-ligne · 0 en attente" : "En ligne"}`; feed(root);
    };
    const unsub = Store.subscribe(() => { const b = root.querySelector("#net"); if (b && S().offline) b.innerHTML = `<span class="dot"></span>Hors-ligne · ${S().transactions.filter((t) => t.status === "queued").length} en attente`; });
    feed(root);
    p.code && Store.customer(p.code) ? pick(Store.customer(p.code).id) : toFind();
    return () => { removeEventListener("keydown", keyRouter); unsub(); };
  }

  Pages.pos = {
    title: "Caisse — " + CONFIG.brand.name,
    render(p) { return me() ? view(p) : pinView(); },
    mount(root, p) { return me() ? mountMain(root, p) : mountPin(root); },
  };
})();
