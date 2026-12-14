/* ============================================================
   Business dashboard — programme, marketing, AI, team,
   locations, billing, API, settings.
   ============================================================ */
(function () {
  const { icon, esc, num, money, date, dateTime, ago, avatar, walletCard, qr } = UI;
  const S = () => Store.get();
  const D = Dash.sections;
  const tabsHTML = (items, on) => `<div class="tabs rv">${items.map(([k, l]) => `<button data-tab="${k}" class="${k === on ? "on" : ""}">${l}</button>`).join("")}</div>`;

  /* =================== PROGRAMME =================== */
  D.programme = {
    title: "Programme & carte",
    render(p) { return tabsHTML([["rules", "Règles"], ["rewards", "Récompenses"], ["design", "Design de la carte"], ["share", "QR, NFC & partage"]], p.tab || "rules") + `<div id="pg"></div>`; },
    mount(root, p) {
      const box = root.querySelector("#pg");
      const show = (t) => { box.innerHTML = P[t].html(); P[t].wire(box); UI.reveals(box); };
      Dash.tabs(root, show); show(p.tab || "rules");
    },
  };
  const P = {
    rules: {
      html() {
        const g = S().program;
        const n = (k, l, suf, hint = "") => `<div class="field"><label>${l}</label><div class="input-suf"><input class="input" type="number" min="0" name="${k}" value="${g[k]}"><span>${suf}</span></div>${hint ? `<span class="hint">${hint}</span>` : ""}<span class="err"></span></div>`;
        return `<div class="grid-2-1"><form class="panel rv" id="rules" novalidate>
          <div class="panel-h"><h3>Mécanique</h3><div class="seg" id="ptype"><button type="button" data-v="points" class="${g.type === "points" ? "on" : ""}">Points</button><button type="button" data-v="stamps" class="${g.type === "stamps" ? "on" : ""}">Tampons</button></div></div>
          <div class="grid2">${g.type === "points" ? n("earnRate", "Points gagnés", "pt(s)") + n("earnPer", "…tous les", "DH") : n("stampsGoal", "Tampons pour la récompense", "tampons")}${n("minPurchase", "Achat minimum", "DH", "En dessous, aucun gain")}</div>
          <h4 class="sub-h">Bonus automatiques</h4>
          <div class="grid2">${n("welcomeBonus", "Bienvenue", "pts")}${n("referralBonus", "Parrainage (chacun)", "pts")}${n("reviewBonus", "Avis Google", "pts", "Versé quel que soit l'avis")}${n("birthdayBonus", "Anniversaire", "pts")}</div>
          <h4 class="sub-h">Expiration</h4>
          <div class="grid2">${n("expiryMonths", "Les points expirent après", "mois d'inactivité", "0 = jamais")}<div class="field"><label>Statut du programme</label><select class="select" name="status"><option value="active" ${g.status === "active" ? "selected" : ""}>Actif</option><option value="paused" ${g.status === "paused" ? "selected" : ""}>En pause (les cartes restent visibles)</option></select></div></div>
          <div class="row" style="justify-content:flex-end;margin-top:18px"><button type="button" class="btn btn-soft" id="r-reset">Annuler</button><button class="btn btn-orange" id="r-save">Enregistrer</button></div></form>
          <div class="panel rv sim"><h3>Simulateur</h3><p class="tiny muted">Vérifiez la règle avant de l'appliquer.</p><div class="field"><label>Montant d'un ticket</label><div class="input-suf"><input class="input" type="number" id="sim-a" value="85"><span>DH</span></div></div><div class="sim-out"><b class="display" id="sim-o">8</b><span id="sim-u">points gagnés</span></div><p class="tiny muted" id="sim-r"></p></div></div>`;
      },
      wire(b) {
        let type = S().program.type;
        UI.seg(b.querySelector("#ptype"), async (v) => { if (v === type) return; if (await UI.confirmDialog({ title: v === "stamps" ? "Passer aux tampons ?" : "Passer aux points ?", text: "Les soldes actuels sont conservés. Les prochains passages suivront la nouvelle règle. Vos clients seront prévenus par notification.", confirm: "Changer de mécanique" })) { Store.update((s) => (s.program.type = v)); UI.toast("Mécanique mise à jour", "", "success"); D.programme.mount(document.getElementById("content"), { tab: "rules" }); } else { D.programme.mount(document.getElementById("content"), { tab: "rules" }); } });
        const sim = () => { const a = +b.querySelector("#sim-a").value, g = S().program, f = b.querySelector("#rules"); const per = +(f.earnPer || { value: g.earnPer }).value || g.earnPer, rate = +(f.earnRate || { value: g.earnRate }).value || 1, min = +f.minPurchase.value; const pts = a < min ? 0 : g.type === "stamps" ? 1 : Math.floor(a / per) * rate; b.querySelector("#sim-o").textContent = pts; b.querySelector("#sim-u").textContent = g.type === "stamps" ? (pts ? "tampon" : "tampon (achat trop petit)") : "points gagnés"; const r0 = S().rewards.filter((r) => r.active).sort((x, y) => x.cost - y.cost)[0]; b.querySelector("#sim-r").textContent = r0 && pts ? `≈ ${Math.ceil(r0.cost / pts)} passages comme celui-ci pour « ${r0.title} ».` : ""; };
        b.querySelectorAll("input").forEach((i) => i.addEventListener("input", sim)); sim();
        b.querySelector("#r-reset").onclick = () => D.programme.mount(document.getElementById("content"), { tab: "rules" });
        b.querySelector("#rules").onsubmit = (e) => {
          e.preventDefault(); const f = e.target, rules = {};
          f.querySelectorAll("input[type=number]").forEach((i) => (rules[i.name] = (v) => (v === "" || +v < 0 ? "Valeur positive requise." : i.name === "earnPer" && +v < 1 ? "Au moins 1 DH." : i.name === "stampsGoal" && (+v < 3 || +v > 30) ? "Entre 3 et 30 tampons." : "")));
          if (!UI.validate(f, rules)) return;
          Store.update((s) => { f.querySelectorAll("input[type=number]").forEach((i) => (s.program[i.name] = +i.value)); s.program.status = f.status.value; });
          UI.toast("Règles enregistrées", "Appliquées aux prochains passages.", "success");
        };
      },
    },
    rewards: {
      html() {
        const unit = S().program.type === "stamps" ? "tampons" : "pts";
        return `<div class="row between rv" style="margin-bottom:14px"><p class="muted" style="margin:0">Un menu de récompenses : vos clients choisissent ou économisent pour la plus belle.</p><button class="btn btn-orange btn-sm" id="rw-new">${icon("plus", 14)} Nouvelle récompense</button></div>
          <div class="rw-grid">${S().rewards.map((r) => `<div class="rw rv ${r.active ? "" : "off"}"><div class="row between"><span class="rw-e">${r.emoji}</span><label class="switch" title="Activer / désactiver"><input type="checkbox" data-tg="${r.id}" ${r.active ? "checked" : ""}><span></span></label></div>
            <h4>${esc(r.title)}</h4><p class="tiny muted">${esc(r.desc)}</p><div class="row between"><b class="display rw-c">${num(r.cost)} <small>${unit}</small></b><span class="tiny muted">${esc(r.limit)}</span></div>
            <div class="rw-f"><span class="tiny">${icon("gift", 12)} ${r.redeemed} utilisée${r.redeemed > 1 ? "s" : ""}</span><div class="row"><button class="icon-btn sm" data-ed="${r.id}" aria-label="Modifier">${icon("edit", 14)}</button><button class="icon-btn sm" data-del="${r.id}" aria-label="Supprimer">${icon("trash", 14)}</button></div></div></div>`).join("")}</div>`;
      },
      wire(b) {
        const re = () => { b.innerHTML = P.rewards.html(); P.rewards.wire(b); b.querySelectorAll(".rv").forEach((x) => x.classList.add("in")); };
        b.querySelectorAll("[data-tg]").forEach((t) => (t.onchange = () => { Store.update((s) => (s.rewards.find((r) => r.id === t.dataset.tg).active = t.checked)); UI.toast(t.checked ? "Récompense activée" : "Récompense masquée", "Les cartes clients sont mises à jour."); re(); }));
        b.querySelectorAll("[data-del]").forEach((x) => (x.onclick = async () => { const r = S().rewards.find((y) => y.id === x.dataset.del); if (await UI.confirmDialog({ title: `Supprimer « ${r.title} » ?`, text: "Elle disparaît des cartes. L'historique des échanges passés est conservé.", confirm: "Supprimer", danger: true })) { Store.update((s) => (s.rewards = s.rewards.filter((y) => y.id !== r.id))); UI.toast("Récompense supprimée", "", "success"); re(); } }));
        const edit = (r) => UI.modal({
          title: r ? "Modifier la récompense" : "Nouvelle récompense",
          body: `<form id="rwf" class="stack" novalidate><div class="row"><div class="field" style="width:90px"><label>Icône</label><input class="input center" name="e" value="${r ? r.emoji : "🎁"}" maxlength="2"></div><div class="field grow"><label>Titre</label><input class="input" name="t" value="${esc(r ? r.title : "")}" maxlength="40"><span class="err"></span></div></div>
            <div class="field"><label>Description</label><input class="input" name="d" value="${esc(r ? r.desc : "")}" maxlength="90"></div>
            <div class="grid2"><div class="field"><label>Coût (${S().program.type === "stamps" ? "tampons" : "points"})</label><input class="input" type="number" name="c" value="${r ? r.cost : 100}"><span class="err"></span></div><div class="field"><label>Limite</label><select class="select" name="l">${["Illimitée", "1 / visite", "1 / semaine", "1 / mois", "Stock : 20"].map((x) => `<option ${r && r.limit === x ? "selected" : ""}>${x}</option>`).join("")}</select></div></div></form>`,
          foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="rw-s">${r ? "Enregistrer" : "Créer"}</button>`,
          onMount(m, close) { m.querySelector("#rw-s").onclick = () => { const f = m.querySelector("#rwf"); if (!UI.validate(f, { t: (v) => (v.length < 3 ? "Titre trop court." : ""), c: (v) => (!(+v > 0) ? "Coût supérieur à 0." : "") })) return; Store.update((s) => { const d = { title: f.t.value.trim(), desc: f.d.value.trim(), cost: +f.c.value, emoji: f.e.value || "🎁", limit: f.l.value }; if (r) Object.assign(s.rewards.find((y) => y.id === r.id), d); else s.rewards.push({ id: "rw_" + Date.now(), active: true, redeemed: 0, ...d }); }); close(); UI.toast(r ? "Récompense mise à jour" : "Récompense créée", "", "success"); re(); }; },
        });
        b.querySelector("#rw-new").onclick = () => edit(null);
        b.querySelectorAll("[data-ed]").forEach((x) => (x.onclick = () => edit(S().rewards.find((y) => y.id === x.dataset.ed))));
      },
    },
    design: {
      html() {
        const bz = S().business, c0 = S().customers[0];
        return `<div class="grid-1-1"><div class="panel rv"><h3>Identité de la carte</h3>
          <div class="field"><label>Nom affiché</label><input class="input" id="ds-n" value="${esc(bz.name)}" maxlength="32"></div>
          <div class="field" style="margin-top:14px"><label>Icône / logo</label><div class="row"><input class="input center" id="ds-e" value="${esc(bz.logo)}" maxlength="2" style="width:70px"><label class="btn btn-soft btn-sm">${icon("upload", 14)} Importer un logo<input type="file" accept="image/*" hidden id="ds-f"></label>${bz.logoImg ? `<button class="link tiny" id="ds-rm">Retirer le logo</button>` : ""}</div></div>
          <p class="label" style="margin:16px 0 8px">Couleur principale</p><div class="swatches">${CONFIG.cardColors.map((c) => `<button style="background:${c}" data-c="${c}" class="${bz.color === c ? "on" : ""}"></button>`).join("")}<label class="sw-custom">${icon("palette", 14)}<input type="color" id="ds-c" value="${bz.color}"></label></div>
          <p class="label" style="margin:16px 0 8px">Couleur d'accent</p><div class="swatches">${["#F6C27A", "#FFD166", "#9BE7C4", "#F4B6D2", "#8EC5FF", "#FFFFFF"].map((c) => `<button style="background:${c}" data-a="${c}" class="${bz.accent === c ? "on" : ""}"></button>`).join("")}</div>
          <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn btn-orange" id="ds-save">Publier sur les cartes</button></div></div>
          <div class="panel rv center ds-prev"><div class="seg" id="ds-w"><button data-v="apple" class="on">${icon("apple", 13)} Apple</button><button data-v="google">${icon("google", 13)} Google</button></div><div id="ds-card" class="ds-card"></div><p class="tiny muted">Aperçu avec un client de démonstration (${esc(c0.name)}).</p></div></div>`;
      },
      wire(b) {
        const draft = { ...S().business };
        const draw = () => { const c = S().customers[0]; const d = { ...Dash.cardData(c), name: draft.name, logo: draft.logo, logoImg: draft.logoImg, color: draft.color, accent: draft.accent }; b.querySelector("#ds-card").innerHTML = walletCard(d, { qrSize: 84, cls: b.querySelector("#ds-w .on").dataset.v === "google" ? "wc-google" : "" }); UI.tilt(b.querySelector("#ds-card .wcard"), 12); };
        UI.seg(b.querySelector("#ds-w"), draw);
        b.querySelector("#ds-n").oninput = (e) => { draft.name = e.target.value || "Votre commerce"; draw(); };
        b.querySelector("#ds-e").oninput = (e) => { draft.logo = e.target.value || "★"; draw(); };
        b.querySelectorAll("[data-c]").forEach((x) => (x.onclick = () => { draft.color = x.dataset.c; b.querySelectorAll("[data-c]").forEach((y) => y.classList.toggle("on", y === x)); draw(); }));
        b.querySelectorAll("[data-a]").forEach((x) => (x.onclick = () => { draft.accent = x.dataset.a; b.querySelectorAll("[data-a]").forEach((y) => y.classList.toggle("on", y === x)); draw(); }));
        b.querySelector("#ds-c").oninput = (e) => { draft.color = e.target.value; draw(); };
        b.querySelector("#ds-f").onchange = (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 2097152) return UI.toast("Logo trop lourd", "2 Mo maximum.", "error"); const r = new FileReader(); r.onload = () => { draft.logoImg = r.result; draw(); }; r.readAsDataURL(f); };
        const rm = b.querySelector("#ds-rm"); rm && (rm.onclick = () => { draft.logoImg = ""; draw(); });
        b.querySelector("#ds-save").onclick = (e) => { e.target.classList.add("loading"); setTimeout(() => { e.target.classList.remove("loading"); Store.update((s) => Object.assign(s.business, { name: draft.name, logo: draft.logo, logoImg: draft.logoImg, color: draft.color, accent: draft.accent })); UI.toast("Design publié", `Les ${S().customers.length} cartes seraient mises à jour via les wallets (simulation).`, "success"); }, 800); };
        draw();
      },
    },
    share: {
      html() {
        const bz = S().business, slug = bz.name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), link = `https://habitu.demo/j/${slug}`;
        return `<div class="grid-1-1"><div class="panel rv"><h3>Affiche QR d'inscription</h3><p class="tiny muted">À poser sur le comptoir ou en vitrine. Le client scanne et obtient sa carte.</p>
            <div class="poster" id="poster" style="--c:${bz.color}"><p class="hand">Rejoignez le club</p><h4 class="display">${esc(bz.name)}</h4>${qr(link, 150)}<p><b>Scannez · ${S().program.welcomeBonus} pts offerts</b></p><small>Sans appli · Apple Wallet & Google Wallet</small></div>
            <div class="row wrap" style="margin-top:14px"><button class="btn btn-ink btn-sm" id="sh-print">${icon("download", 14)} Imprimer / PDF</button><button class="btn btn-soft btn-sm" id="sh-copy">${icon("copy", 14)} Copier le lien</button></div><p class="mono tiny muted" style="margin-top:8px">${link}</p></div>
          <div class="stack-col"><div class="panel rv"><h3>Plaques NFC</h3><p class="tiny muted">La plaque contient simplement le lien d'inscription ci-contre : le téléphone l'ouvre au contact. Elle n'écrit rien dans le wallet.</p>
            ${S().locations.map((l) => `<div class="nfc-row"><span class="chip ${l.nfc ? "chip-green" : ""}">${icon("nfc", 12)} ${l.nfc ? "Plaque active" : "Pas de plaque"}</span><b>${esc(l.name)}</b><button class="btn btn-soft btn-sm" data-nfc="${l.id}">${l.nfc ? "Tester le lien" : "Commander · " + CONFIG.pricing.nfcPlate + " MAD"}</button></div>`).join("")}</div>
            <div class="panel rv"><h3>Page récompenses publique</h3><p class="tiny muted">À partager en story Instagram ou sur WhatsApp.</p><div class="pub-prev" style="--c:${bz.color}"><b>${esc(bz.name)}</b>${S().rewards.filter((r) => r.active).slice(0, 3).map((r) => `<span>${r.emoji} ${esc(r.title)} · ${r.cost} pts</span>`).join("")}</div><div class="row wrap" style="margin-top:12px"><button class="btn btn-soft btn-sm" data-share="Instagram">Story Instagram</button><button class="btn btn-soft btn-sm" data-share="WhatsApp">${icon("whatsapp", 14)} WhatsApp</button></div></div></div></div>`;
      },
      wire(b) {
        const link = b.querySelector(".mono").textContent;
        b.querySelector("#sh-copy").onclick = async () => { try { await navigator.clipboard.writeText(link); UI.toast("Lien copié", link, "success"); } catch (e) { UI.toast("Copie impossible", "Sélectionnez le lien manuellement.", "error"); } };
        b.querySelector("#sh-print").onclick = () => { const w = window.open("", "_blank"); if (!w) return UI.toast("Fenêtre bloquée", "Autorisez les pop-ups pour imprimer.", "error"); w.document.write(`<html><head><title>Affiche</title><link href="https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@700&family=Inter:wght@600;800&display=swap" rel="stylesheet"><style>body{margin:0;display:grid;place-items:center;min-height:100vh;font-family:Inter}.p{text-align:center;padding:60px;border-radius:40px;background:${S().business.color};color:#fff;width:520px}.p svg{margin:20px auto;border-radius:20px}h4{font-family:Anton;font-size:64px;margin:0;text-transform:uppercase;font-weight:400}.h{font-family:Caveat;font-size:36px;margin:0}</style></head><body><div class="p"><p class="h">Rejoignez le club</p><h4>${esc(S().business.name)}</h4>${qr(link, 300)}<p><b>Scannez · ${S().program.welcomeBonus} points offerts</b></p><small>Sans appli · Apple Wallet & Google Wallet</small></div><script>setTimeout(()=>print(),600)<\/script></body></html>`); w.document.close(); };
        b.querySelectorAll("[data-nfc]").forEach((x) => (x.onclick = () => { const l = S().locations.find((y) => y.id === x.dataset.nfc); l.nfc ? UI.toast("Lien NFC vérifié", "La plaque ouvrirait : " + link, "success") : SiteModals.nfcModal(); }));
        b.querySelectorAll("[data-share]").forEach((x) => (x.onclick = () => UI.toast("Partage " + x.dataset.share + " (simulation)", "En production, l'image de la page serait générée et partagée.")));
      },
    },
  };

  /* =================== MARKETING =================== */
  D.marketing = {
    title: "Marketing",
    render(p) { return tabsHTML([["campaigns", "Campagnes"], ["auto", "Automatisations"], ["reviews", "Avis & parrainage"]], p.tab || "campaigns") + `<div id="mk"></div>`; },
    mount(root, p) { const box = root.querySelector("#mk"); const show = (t) => { box.innerHTML = M[t].html(); M[t].wire(box); UI.reveals(box); }; Dash.tabs(root, show); show(p.tab || "campaigns"); if (p.new) setTimeout(() => campaignModal(p.new), 200); },
  };
  const audiences = () => { const cs = S().customers, consent = cs.filter((c) => c.consentMarketing); const st = (id) => consent.filter((c) => Store.statusOf(c).id === id).length; return [["all", "Tous les clients (avec consentement)", consent.length], ["risk", "À relancer (30–60 j)", st("risk")], ["lost", "Inactifs (60 j +)", st("lost")], ["vip", "VIP", st("vip")], ["near", "Proches d'une récompense", consent.filter((c) => { const n = Store.nextReward(c); return n.next && n.missing <= n.next.cost * .2; }).length], ["new", "Nouveaux (14 j)", st("new")]]; };
  function campaignModal(pre) {
    const au = audiences(), emails = S().business.plan.emailPack ? (CONFIG.pricing.emailPacks.find((k) => k.id === S().business.plan.emailPack) || { emails: 0 }).emails : 0;
    UI.modal({
      wide: true, title: "Nouvelle campagne", sub: "Seuls les clients ayant donné leur consentement marketing sont ciblés.",
      body: `<div class="camp"><form id="cp" class="stack" novalidate>
        <div class="field"><label>Nom interne</label><input class="input" name="n" value="${pre === "risk" ? "On ne vous a pas vu depuis un moment" : ""}" placeholder="Ex : Relance de décembre"><span class="err"></span></div>
        <div class="field"><label>Canal</label><div class="seg" id="ch"><button type="button" data-v="push" class="on">${icon("bell", 13)} Notification wallet</button><button type="button" data-v="email">${icon("mail", 13)} Email</button></div></div>
        <div class="field"><label>Audience</label><select class="select" name="a">${au.map(([k, l, n]) => `<option value="${k}" ${k === pre ? "selected" : ""}>${l} — ${n} clients</option>`).join("")}</select></div>
        <div class="field"><label>Message</label><textarea class="textarea" name="m" maxlength="160">${pre === "risk" ? "Ça fait un moment ! 10 points vous attendent sur votre carte cette semaine ☕" : "Bonjour {prénom}, une surprise vous attend chez nous cette semaine 🎁"}</textarea><span class="hint">{prénom} est remplacé automatiquement · 160 caractères max</span><span class="err"></span></div>
        <div class="field"><label>Bonus joint (facultatif)</label><div class="input-suf"><input class="input" type="number" name="b" value="${pre === "risk" ? 10 : 0}" min="0"><span>pts</span></div></div>
        <div class="field"><label>Envoi</label><select class="select" name="w"><option value="now">Maintenant</option><option value="tomorrow">Demain 10:00</option><option value="weekend">Samedi 11:00</option></select></div>
        <p class="alert alert-info tiny" id="cp-q" hidden></p></form>
        <div class="lock"><div class="lock-phone"><span class="lock-time">09:41</span><span class="lock-date">${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span><div class="lock-n"><span class="t-logo" style="background:${S().business.color}">${esc(S().business.logo)}</span><div><b>${esc(S().business.name)}</b><span id="lk-m"></span></div></div></div></div></div>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="cp-go">Programmer l'envoi</button>`,
      onMount(m, close) {
        let ch = "push"; const f = m.querySelector("#cp"), q = m.querySelector("#cp-q");
        const upd = () => { m.querySelector("#lk-m").textContent = f.m.value.replace("{prénom}", "Yasmine"); const n = au.find((x) => x[0] === f.a.value)[2]; q.hidden = ch !== "email"; q.innerHTML = emails ? `${icon("mail", 13)} ${n} emails seront décomptés de votre pack (${num(emails)} / mois).` : `${icon("lock", 13)} Les campagnes email nécessitent un pack (dès 200 MAD / mois). <a href="#/app/billing" data-close>Ajouter un pack</a>`; };
        UI.seg(m.querySelector("#ch"), (v) => { ch = v; upd(); }); f.m.oninput = f.a.onchange = upd; upd();
        m.querySelector("#cp-go").onclick = async () => {
          if (!UI.validate(f, { n: (v) => (v.length < 3 ? "Donnez un nom à la campagne." : ""), m: (v) => (v.length < 10 ? "Message trop court." : "") })) return;
          if (ch === "email" && !emails) return UI.toast("Pack email requis", "Ajoutez un pack depuis Abonnement.", "error");
          const n = au.find((x) => x[0] === f.a.value);
          if (!n[2]) return UI.toast("Audience vide", "Aucun client avec consentement dans ce segment.", "error");
          close();
          if (await UI.confirmDialog({ title: `${f.w.value === "now" ? "Envoyer" : "Programmer"} à ${n[2]} clients ?`, text: `Canal : ${ch === "push" ? "notification wallet" : "email"}. Envoi simulé — aucun message réel ne part du prototype.`, confirm: f.w.value === "now" ? "Envoyer" : "Programmer" })) {
            Store.update((s) => s.campaigns.unshift({ id: "cp_" + Date.now(), name: f.n.value, channel: ch, audience: n[1].split(" (")[0], sent: f.w.value === "now" ? n[2] : 0, opened: 0, returned: 0, status: f.w.value === "now" ? "sent" : "scheduled", at: Date.now() + (f.w.value === "now" ? 0 : 864e5) }));
            UI.toast(f.w.value === "now" ? "Campagne envoyée (simulation)" : "Campagne programmée", `${n[2]} destinataires`, "success"); Router.render();
          }
        };
      },
    });
  }
  const M = {
    campaigns: {
      html() {
        const cs = S().campaigns, st = { sent: ["Envoyée", "chip-green"], scheduled: ["Programmée", "chip-blue"], automatic: ["Automatique", "chip-orange"], draft: ["Brouillon", ""] };
        return `<div class="kpis kpis-4">${Dash.kpi("Campagnes envoyées", num(cs.filter((c) => c.status === "sent").length), { icon: "megaphone" })}${Dash.kpi("Taux d'ouverture moyen", Math.round((cs.reduce((a, c) => a + c.opened, 0) / Math.max(1, cs.reduce((a, c) => a + c.sent, 0))) * 100) + " %", { icon: "eye" })}${Dash.kpi("Clients revenus", num(cs.reduce((a, c) => a + c.returned, 0)), { icon: "refresh", sub: "dans les 7 j suivant l'envoi" })}${Dash.kpi("Emails restants", S().business.plan.emailPack ? "8 420" : "Pack requis", { icon: "mail", sub: "ce mois-ci" })}</div>
          <div class="panel rv"><div class="panel-h"><h3>Campagnes</h3><button class="btn btn-orange btn-sm" id="cp-new">${icon("plus", 14)} Nouvelle campagne</button></div>
          <div class="table-wrap"><table class="table"><thead><tr><th>Campagne</th><th>Statut</th><th class="hide-sm">Canal</th><th class="num">Envoyés</th><th class="num hide-sm">Ouverts</th><th class="num">Retours</th><th class="hide-md">Date</th></tr></thead><tbody>${cs.map((c) => `<tr><td><b>${esc(c.name)}</b><div class="tiny muted">${esc(c.audience)}</div></td><td><span class="chip ${st[c.status][1]}">${st[c.status][0]}</span></td><td class="hide-sm">${c.channel === "push" ? icon("bell", 14) + " Push" : icon("mail", 14) + " Email"}</td><td class="num">${c.sent ? num(c.sent) : "—"}</td><td class="num hide-sm">${c.sent ? Math.round((c.opened / c.sent) * 100) + " %" : "—"}</td><td class="num"><b>${c.returned || "—"}</b></td><td class="hide-md tiny">${c.status === "automatic" ? "En continu" : date(c.at)}</td></tr>`).join("")}</tbody></table></div></div>`;
      },
      wire(b) { b.querySelector("#cp-new").onclick = () => campaignModal(""); },
    },
    auto: {
      html() { return `<div class="panel rv"><div class="panel-h"><div><h3>Automatisations</h3><p class="tiny muted">Elles tournent toutes seules. Les messages de service ne nécessitent pas de consentement marketing ; les offres, si.</p></div></div>${S().automations.map((a) => `<div class="auto-row"><span class="auto-ico">${icon(a.id === "au_nearby" ? "pin" : a.id === "au_review" ? "star" : a.id === "au_birthday" ? "gift" : a.id === "au_inactive" ? "clock" : a.id === "au_near" ? "trend" : "sparkles", 16)}</span><div class="grow"><b>${esc(a.name)}</b><p class="tiny muted">${esc(a.desc)}</p><span class="chip">${esc(a.channel)}</span> <span class="tiny muted">${esc(a.stat)}</span></div><label class="switch"><input type="checkbox" data-au="${a.id}" ${a.on ? "checked" : ""}><span></span></label></div>`).join("")}</div>`; },
      wire(b) { b.querySelectorAll("[data-au]").forEach((t) => (t.onchange = () => { Store.update((s) => (s.automations.find((a) => a.id === t.dataset.au).on = t.checked)); UI.toast(t.checked ? "Automatisation activée" : "Automatisation désactivée", S().automations.find((a) => a.id === t.dataset.au).name); })); },
    },
    reviews: {
      html() {
        const bz = S().business, g = S().program, top = [...S().customers].filter((c) => c.referrals).sort((a, b) => b.referrals - a.referrals).slice(0, 5);
        return `<div class="grid-1-1"><form class="panel rv" id="rv-f" novalidate><h3>${icon("star", 16)} Bonus avis Google</h3>
            <div class="field"><label>Lien vers votre fiche Google (avis)</label><input class="input" name="u" value="${esc(bz.googleReviewUrl || "")}" placeholder="https://g.page/r/…/review"><span class="err"></span></div>
            <div class="field" style="margin-top:12px"><label>Bonus versé</label><div class="input-suf"><input class="input" type="number" name="b" value="${g.reviewBonus}"><span>pts</span></div></div>
            <div class="alert alert-info tiny" style="margin-top:14px">${icon("shield", 14)} Conforme aux règles Google : le bonus remercie le fait de laisser un avis, quel que soit le nombre d'étoiles. Pas de filtrage des avis négatifs, pas d'avis rédigés à la place du client.</div>
            <button class="btn btn-orange btn-sm">Enregistrer</button></form>
          <div class="panel rv"><h3>${icon("users", 16)} Parrainage</h3><p class="tiny muted">Chaque client a un lien personnel. Le filleul et le parrain reçoivent ${g.referralBonus} pts après le premier achat du filleul (anti-fraude : 1 bonus par nouveau téléphone, pas d'auto-parrainage).</p>
            <p class="tiny b" style="margin:14px 0 6px">Meilleurs parrains</p>${top.length ? top.map((c) => `<div class="bar-line"><span>${esc(c.name)}</span><b>${c.referrals} filleul${c.referrals > 1 ? "s" : ""}</b><i style="--w:${(c.referrals / top[0].referrals) * 100}%"></i></div>`).join("") : Dash.empty("users", "Aucun parrainage", "Ils apparaîtront ici.")}</div></div>`;
      },
      wire(b) { b.querySelector("#rv-f").onsubmit = (e) => { e.preventDefault(); const f = e.target; if (!UI.validate(f, { u: (v) => (v && !/^https:\/\//.test(v) ? "Le lien doit commencer par https://" : "") })) return; Store.update((s) => { s.business.googleReviewUrl = f.u.value; s.program.reviewBonus = +f.b.value; }); UI.toast("Réglages avis enregistrés", "", "success"); }; },
    },
  };

  /* =================== AI ADVISER =================== */
  D.ai = {
    title: CONFIG.brand.ai + " · conseiller IA",
    render() {
      const s = S(), seg = Dash.segments(), near = s.customers.filter((c) => { const n = Store.nextReward(c); return n.next && n.missing <= n.next.cost * .2; });
      const topR = [...s.rewards].sort((a, b) => b.redeemed - a.redeemed)[0], cold = s.rewards.filter((r) => r.active).sort((a, b) => a.redeemed - b.redeemed)[0];
      const days = [0, 0, 0, 0, 0, 0, 0]; s.transactions.filter((t) => t.type === "earn" && t.at > Date.now() - 60 * 864e5).forEach((t) => days[(new Date(t.at).getDay() + 6) % 7]++);
      const dn = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], low = days.indexOf(Math.min(...days)), high = days.indexOf(Math.max(...days));
      const cards = [
        ["clock", "Relancer les absents", `${seg.risk} clients ne sont pas revenus depuis 30 à 60 jours. Une notification avec 10 pts offerts est la relance la plus efficace pour un ${CONFIG.categories.find((c) => c.id === s.business.category)?.label.toLowerCase() || "commerce"}.`, "Créer la relance", "#/app/marketing?new=risk"],
        ["trend", "Pousser ceux qui sont tout près", `${near.length} clients sont à moins de 20 % d'une récompense. Un rappel « plus que X pts » les fait revenir plus vite.`, "Cibler ces clients", "#/app/marketing?new=near"],
        ["gift", "Ajuster une récompense", `« ${cold.title} » n'a été utilisée que ${cold.redeemed} fois, contre ${topR.redeemed} pour « ${topR.title} ». Baisser son coût de 20 % ou la remplacer pourrait relancer l'intérêt.`, "Modifier les récompenses", "#/app/programme?tab=rewards"],
        ["chart", "Remplir le jour creux", `Le ${dn[low]} est votre jour le plus calme (${days[low]} passages fidèles sur 60 j, contre ${days[high]} le ${dn[high]}). Testez « points doublés le ${dn[low]} ».`, "Programmer une offre", "#/app/marketing?new=all"],
      ];
      return `<div class="ai-hero rv"><span class="ai-orb big">${icon("sparkles", 26)}</span><div><h2 class="display">Vos 4 actions de la semaine</h2><p>Calculées à partir des passages, récompenses et segments de votre programme.</p><span class="demo-flag">Analyse locale des données de démo — aucun service d'IA externe n'est connecté</span></div></div>
        <div class="ai-grid">${cards.map(([ic, t, d, cta, h], i) => `<div class="ai-card rv" style="--d:${i * .08}s"><span class="ai-n display">0${i + 1}</span><span class="ai-i">${icon(ic, 18)}</span><h3>${t}</h3><p>${d}</p><a class="btn btn-ink btn-sm" href="${h}">${cta} ${icon("arrow", 14, "ico-arrow")}</a></div>`).join("")}</div>
        <div class="panel rv chat"><div class="panel-h"><h3>Posez une question à ${CONFIG.brand.ai}</h3></div><div class="chat-log" id="chat-log"><div class="msg bot">Bonjour ! Demandez-moi par exemple : « qui sont mes meilleurs clients ? », « quel est mon jour le plus calme ? » ou « combien de clients à relancer ? »</div></div>
          <form class="chat-in" id="chat-f"><input class="input" id="chat-q" placeholder="Votre question…" autocomplete="off"><button class="btn btn-orange">${icon("arrow", 16)}</button></form>
          <div class="row wrap" style="margin-top:10px">${["Mes meilleurs clients", "Jour le plus calme", "Clients à relancer", "Récompense la plus populaire"].map((x) => `<button class="chip" data-q="${x}">${x}</button>`).join("")}</div></div>`;
    },
    mount(root) {
      const log = root.querySelector("#chat-log"), s = S();
      const answer = (q) => {
        q = q.toLowerCase();
        if (/meilleur|top|vip/.test(q)) { const t = [...s.customers].sort((a, b) => b.spent - a.spent).slice(0, 3); return "Vos 3 meilleurs clients (dépenses scannées) : " + t.map((c) => `${c.name} (${num(c.spent)} DH, ${c.visits} visites)`).join(", ") + "."; }
        if (/calme|creux|jour/.test(q)) { const d = [0, 0, 0, 0, 0, 0, 0]; s.transactions.filter((t) => t.type === "earn").forEach((t) => d[(new Date(t.at).getDay() + 6) % 7]++); const n = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]; return `Le ${n[d.indexOf(Math.min(...d))]} est le plus calme, le ${n[d.indexOf(Math.max(...d))]} le plus chargé.`; }
        if (/relanc|absent|inactif/.test(q)) { const g = Dash.segments(); return `${g.risk} clients à relancer (30–60 j) et ${g.lost} inactifs (60 j +). Je vous conseille de commencer par les premiers : ils reviennent plus facilement.`; }
        if (/récompense|recompense|populaire/.test(q)) { const r = [...s.rewards].sort((a, b) => b.redeemed - a.redeemed)[0]; return `« ${r.title} » est la plus échangée (${r.redeemed} fois).`; }
        if (/combien|clients/.test(q)) return `Vous avez ${s.customers.length} clients, dont ${s.customers.filter((c) => c.visits >= 2).length} sont revenus au moins deux fois.`;
        return "Je ne sais répondre qu'à des questions sur vos clients, visites et récompenses dans ce prototype. Essayez une des suggestions ci-dessous.";
      };
      const ask = (q) => { if (!q.trim()) return; log.insertAdjacentHTML("beforeend", `<div class="msg me">${esc(q)}</div><div class="msg bot typing"><i></i><i></i><i></i></div>`); log.scrollTop = log.scrollHeight; setTimeout(() => { const t = log.querySelector(".typing"); t.classList.remove("typing"); t.textContent = answer(q); log.scrollTop = log.scrollHeight; }, 700); };
      root.querySelector("#chat-f").onsubmit = (e) => { e.preventDefault(); const i = root.querySelector("#chat-q"); ask(i.value); i.value = ""; };
      root.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => ask(b.dataset.q)));
    },
  };

  /* =================== TEAM =================== */
  const ROLES = { owner: ["Propriétaire", "chip-ink"], manager: ["Responsable", "chip-orange"], cashier: ["Caisse", "chip-blue"] };
  D.equipe = {
    title: "Équipe",
    render() {
      const st = S().staff, perms = [["Scanner et créditer des points", 1, 1, 1], ["Valider une récompense", 1, 1, 1], ["Corriger un solde", 1, 1, 0], ["Annuler un achat", 1, 1, 0], ["Voir la liste des clients", 1, 1, 0], ["Voir le chiffre d'affaires et les statistiques", 1, 1, 0], ["Envoyer des campagnes", 1, 1, 0], ["Gérer l'équipe", 1, 0, 0], ["Abonnement, factures, clés API", 1, 0, 0]];
      const recent = S().transactions.filter((t) => t.staff !== "Automatique").slice(0, 8);
      return `<div class="panel rv"><div class="panel-h"><div><h3>Membres</h3><p class="tiny muted">Chaque employé a son propre accès : on sait qui a fait quoi.</p></div><button class="btn btn-orange btn-sm" id="inv">${icon("plus", 14)} Inviter</button></div>
          <div class="table-wrap"><table class="table"><thead><tr><th>Membre</th><th>Rôle</th><th class="hide-sm">Point de vente</th><th class="hide-md">Dernière activité</th><th>Statut</th><th></th></tr></thead><tbody>${st.map((m) => `<tr><td><div class="row">${avatar(m.name)}<div><b>${esc(m.name)}</b><div class="tiny muted">${esc(m.email)}</div></div></div></td><td><span class="chip ${ROLES[m.role][1]}">${ROLES[m.role][0]}</span></td><td class="hide-sm">${esc(m.location)}</td><td class="hide-md tiny">${m.lastSeen ? ago(m.lastSeen) : "—"}</td>
            <td>${m.status === "active" ? `<span class="chip chip-green">Actif</span>` : m.status === "invited" ? `<span class="chip chip-yellow">Invité</span>` : `<span class="chip chip-red">Révoqué</span>`}</td>
            <td class="num">${m.role === "owner" ? "" : m.status === "revoked" ? `<button class="btn btn-soft btn-sm" data-re="${m.id}">Réactiver</button>` : `<button class="btn btn-soft btn-sm" data-rv="${m.id}">${m.status === "invited" ? "Annuler" : "Révoquer"}</button>`}</td></tr>`).join("")}</tbody></table></div></div>
        <div class="grid-1-1"><div class="panel rv"><h3>Qui peut faire quoi</h3><div class="table-wrap"><table class="table perm"><thead><tr><th></th><th>Propr.</th><th>Resp.</th><th>Caisse</th></tr></thead><tbody>${perms.map(([l, ...v]) => `<tr><td>${l}</td>${v.map((x) => `<td class="center">${x ? `<span class="ok">${icon("check", 13)}</span>` : `<span class="no">${icon("x", 12)}</span>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="tiny muted">${icon("shield", 12)} En production, ces droits sont vérifiés côté serveur (et non simplement masqués dans l'interface).</p></div>
          <div class="panel rv"><h3>Activité de l'équipe</h3>${recent.map((t) => { const c = Store.customer(t.customerId); return `<div class="act">${avatar(t.staff, 28)}<div><b>${esc(t.staff)}</b> · ${(Dash.T[t.type] || {}).l} <span class="${t.points >= 0 ? "pos" : "neg"}">${t.points >= 0 ? "+" : ""}${t.points} pts</span> pour ${esc(c ? c.name : "")}<div class="tiny muted">${dateTime(t.at)} · ${esc(t.location)}</div></div></div>`; }).join("")}</div></div>`;
    },
    mount(root) {
      root.querySelector("#inv").onclick = () => UI.modal({
        title: "Inviter un membre", sub: "Il reçoit un lien pour créer son code PIN de caisse (simulation).",
        body: `<form id="iv" class="stack" novalidate><div class="field"><label>Nom</label><input class="input" name="n"><span class="err"></span></div><div class="field"><label>Email ou téléphone</label><input class="input" name="e"><span class="err"></span></div>
          <div class="grid2"><div class="field"><label>Rôle</label><select class="select" name="r"><option value="cashier">Caisse (encaissement uniquement)</option><option value="manager">Responsable</option></select></div><div class="field"><label>Point de vente</label><select class="select" name="l">${S().locations.map((l) => `<option>${esc(l.name)}</option>`).join("")}</select></div></div>
          <label class="row tiny"><input type="checkbox" name="t" checked style="accent-color:var(--orange)"> Planifier la formation incluse (30 min, en boutique ou en visio)</label></form>`,
        foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="iv-go">Envoyer l'invitation</button>`,
        onMount(m, close) { m.querySelector("#iv-go").onclick = () => { const f = m.querySelector("#iv"); if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Nom requis." : ""), e: (v) => (!UI.isEmail(v) && v.replace(/\D/g, "").length < 9 ? "Email ou téléphone valide requis." : S().staff.some((x) => x.email === v) ? "Cette personne fait déjà partie de l'équipe." : "") })) return; Store.update((s) => s.staff.push({ id: "st_" + Date.now(), name: f.n.value.trim(), email: f.e.value.trim(), role: f.r.value, location: f.l.value, status: "invited", lastSeen: null, avatar: UI.initials(f.n.value) })); close(); UI.toast("Invitation envoyée (simulation)", f.n.value + (f.t.checked ? " · formation à planifier" : ""), "success"); Router.render(); }; },
      });
      root.querySelectorAll("[data-rv]").forEach((b) => (b.onclick = async () => { const m = S().staff.find((x) => x.id === b.dataset.rv); if (await UI.confirmDialog({ title: `Révoquer l'accès de ${m.name} ?`, text: "Son code de caisse cesse de fonctionner immédiatement, sur tous les appareils. L'historique de ses actions est conservé.", confirm: "Révoquer", danger: true })) { Store.update(() => (m.status = m.status === "invited" ? "revoked" : "revoked")); UI.toast("Accès révoqué", m.name, "success"); Router.render(); } }));
      root.querySelectorAll("[data-re]").forEach((b) => (b.onclick = () => { Store.update((s) => (s.staff.find((x) => x.id === b.dataset.re).status = "active")); UI.toast("Accès réactivé", "", "success"); Router.render(); }));
    },
  };

  /* =================== LOCATIONS =================== */
  D.locations = {
    title: "Points de vente",
    render() {
      const earn = S().transactions.filter((t) => t.type === "earn" && t.at > Date.now() - 30 * 864e5);
      return `<div class="row between rv" style="margin-bottom:14px"><p class="muted" style="margin:0">Chaque adresse a son équipe, sa plaque NFC et ses statistiques. Les clients et leurs points sont communs à toutes vos adresses.</p><button class="btn btn-orange btn-sm" id="loc-add">${icon("plus", 14)} Ajouter</button></div>
        <div class="loc-grid">${S().locations.map((l) => { const v = earn.filter((t) => t.location === l.name); return `<div class="panel rv loc-card"><div class="row between"><h3>${icon("store", 16)} ${esc(l.name)}</h3><span class="chip ${l.active ? "chip-green" : ""}">${l.active ? "Ouvert" : "Fermé"}</span></div><p class="tiny muted">${esc(l.address)}</p>
          <div class="kv"><span>Passages (30 j)</span><b>${v.length}</b><span>Montant scanné</span><b>${money(v.reduce((a, t) => a + t.amount, 0))}</b><span>Équipe</span><b>${S().staff.filter((s) => s.location === l.name).length} personne(s)</b><span>Plaque NFC</span><b>${l.nfc ? "Active" : "—"}</b></div>
          <div class="row wrap" style="margin-top:12px"><a class="btn btn-soft btn-sm" href="#/pos?loc=${encodeURIComponent(l.name)}">${icon("scan", 14)} Caisse de ce site</a><a class="btn btn-soft btn-sm" href="#/app/equipe">${icon("users", 14)} Équipe</a></div></div>`; }).join("")}</div>`;
    },
    mount(root) {
      root.querySelector("#loc-add").onclick = () => UI.modal({
        title: "Nouveau point de vente", sub: `Chaque adresse ajoute ${CONFIG.pricing.monthlyPerLocation} MAD / mois à l'abonnement.`,
        body: `<form id="lf" class="stack" novalidate><div class="field"><label>Nom</label><input class="input" name="n" placeholder="Ex : Anfa Place"><span class="err"></span></div><div class="field"><label>Adresse</label><input class="input" name="a"><span class="err"></span></div></form>`,
        foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="lf-go">Ajouter</button>`,
        onMount(m, close) { m.querySelector("#lf-go").onclick = async () => { const f = m.querySelector("#lf"); if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Nom requis." : S().locations.some((l) => l.name.toLowerCase() === v.toLowerCase()) ? "Ce nom existe déjà." : ""), a: (v) => (v.length < 5 ? "Adresse requise." : "") })) return; close(); if (await UI.confirmDialog({ title: "Confirmer l'ajout ?", text: `Votre abonnement passera à ${S().business.plan.locations + 1} points de vente (+${CONFIG.pricing.monthlyPerLocation} MAD / mois, au prorata). Simulation : rien n'est facturé.`, confirm: "Ajouter le point de vente" })) { Store.update((s) => { s.locations.push({ id: "loc_" + Date.now(), name: f.n.value.trim(), address: f.a.value.trim(), staff: 0, active: true, nfc: false }); s.business.plan.locations++; }); UI.toast("Point de vente ajouté", f.n.value, "success"); Router.render(); } }; },
      });
    },
  };

  /* =================== BILLING =================== */
  D.billing = {
    title: "Abonnement",
    render() {
      const bz = S().business, pl = bz.plan, cfg = CONFIG.pricing, n = S().customers.length, free = pl.status === "free";
      const r = priceFor(pl.period || "monthly", pl.locations), pack = cfg.emailPacks.find((k) => k.id === pl.emailPack);
      const stMap = { active: ["Active", "chip-green"], free: ["Gratuite", "chip-blue"], canceled: ["Résiliée en fin de période", "chip-red"], past_due: ["Paiement en retard", "chip-red"] };
      return `<div class="grid-2-1"><div class="panel rv plan-now"><div class="row between"><div><p class="tiny b muted">FORMULE ACTUELLE</p><h2 class="display" style="font-size:40px;margin:4px 0">${free ? "Gratuit" : CONFIG.brand.name + " · " + cfg.periods[pl.period].label}</h2></div><span class="chip ${stMap[pl.status][1]}">${stMap[pl.status][0]}</span></div>
          <div class="kv"><span>Points de vente</span><b>${pl.locations}</b><span>Montant</span><b>${free ? "0 MAD" : num(r.total) + " MAD / " + (r.months === 1 ? "mois" : r.months + " mois")}</b><span>${pl.status === "canceled" ? "Fin d'accès" : "Prochain prélèvement"}</span><b>${pl.renews ? date(pl.renews) : "—"}</b><span>Pack emails</span><b>${pack ? "+" + num(pack.emails) + " / mois (" + pack.price + " MAD)" : "Aucun"}</b></div>
          <div class="usage"><div class="row between"><span class="tiny b">Clients</span><span class="tiny">${num(n)} ${free ? "/ " + cfg.freeCustomers : "· illimité"}</span></div><div class="prog-bar ${free && n >= cfg.freeCustomers ? "over" : ""}"><i style="--w:${free ? Math.min(100, (n / cfg.freeCustomers) * 100) : 100}%"></i></div>
            ${free && n >= cfg.freeCustomers ? `<p class="alert alert-error tiny" style="margin-top:10px">${icon("lock", 13)} Vous avez dépassé ${cfg.freeCustomers} clients : choisissez une formule pour continuer à inscrire de nouveaux clients.</p>` : ""}
            <div class="row between" style="margin-top:12px"><span class="tiny b">Emails ce mois</span><span class="tiny">${num(3420)} / ${num(cfg.includedEmails * pl.locations + (pack ? pack.emails : 0))}</span></div><div class="prog-bar"><i style="--w:${(3420 / (cfg.includedEmails * pl.locations + (pack ? pack.emails : 0))) * 100}%"></i></div></div>
          <div class="row wrap" style="margin-top:16px">${pl.status === "canceled" ? `<button class="btn btn-orange btn-sm" id="b-resume">Réactiver l'abonnement</button>` : !free ? `<button class="btn btn-soft btn-sm" id="b-cancel">Résilier</button>` : ""}</div></div>
        <div class="panel rv"><h3>Paiement</h3><div class="pay-m">${icon("card", 18)}<div><b>Carte bancaire (via passerelle CMI)</b><span class="tiny muted">Non connectée dans le prototype</span></div></div><p class="tiny muted">En production : paiement sécurisé 3-D Secure via un prestataire marocain. Aucun numéro de carte n'est stocké par ${CONFIG.brand.name}.</p><button class="btn btn-soft btn-sm" id="b-pm">Mettre à jour</button></div></div>
        <div class="panel rv"><div class="panel-h"><div><h3>Changer de formule</h3><p class="tiny muted">Toutes les fonctionnalités dans chaque formule — seule la durée change.</p></div><div class="row wrap"><div class="seg" id="b-per">${Object.entries(cfg.periods).map(([k, v]) => `<button data-v="${k}" class="${k === (pl.period || "yearly") ? "on" : ""}">${v.label}</button>`).join("")}</div><div class="stepper sm"><button data-bl="-1">${icon("minus", 13)}</button><output id="b-loc">${pl.locations}</output><button data-bl="1">${icon("plus", 13)}</button></div></div></div>
          <div class="cmp" id="b-cmp"></div></div>
        <div class="grid-1-1"><div class="panel rv"><h3>Packs emails</h3><p class="tiny muted">Pour envoyer des campagnes. Monter de pack est immédiat ; descendre prend effet au prochain prélèvement.</p>${cfg.emailPacks.map((k) => `<label class="pack"><input type="radio" name="bpack" value="${k.id}" ${pl.emailPack === k.id ? "checked" : ""}><span>+${num(k.emails)} emails / mois</span><b>+${k.price} MAD</b></label>`).join("")}<label class="pack"><input type="radio" name="bpack" value="" ${!pl.emailPack ? "checked" : ""}><span>Aucun pack</span><b>0 MAD</b></label></div>
          <div class="panel rv"><div class="panel-h"><h3>Factures</h3></div><div class="table-wrap"><table class="table"><tbody>${S().invoices.slice().reverse().map((iv) => `<tr><td><b class="mono tiny">${iv.id}</b><div class="tiny muted">${esc(iv.label)}</div></td><td class="tiny">${date(iv.date)}</td><td class="num"><b>${num(iv.amount)} MAD</b></td><td>${iv.status === "paid" ? `<span class="chip chip-green">Payée</span>` : `<button class="btn btn-orange btn-sm" data-pay="${iv.id}">Payer</button>`}</td><td><button class="icon-btn sm" data-inv="${iv.id}" aria-label="Télécharger">${icon("download", 14)}</button></td></tr>`).join("")}</tbody></table></div></div></div>`;
    },
    mount(root) {
      const pl = S().business.plan; let per = pl.period || "yearly", locs = pl.locations;
      const cmp = () => {
        root.querySelector("#b-loc").textContent = locs;
        root.querySelector("#b-cmp").innerHTML = Object.entries(CONFIG.pricing.periods).map(([k, v]) => { const r = priceFor(k, locs), cur = pl.status !== "free" && k === pl.period && locs === pl.locations; return `<div class="cmp-c ${k === per ? "sel" : ""}" data-p="${k}"><b>${v.label}</b><p class="display">${num(r.monthly)} <small>MAD/mois</small></p><span class="tiny">${num(r.total)} MAD ${r.months > 1 ? "tous les " + r.months + " mois" : "par mois"}</span>${r.saved ? `<span class="chip chip-orange">−${num(r.saved)} MAD</span>` : `<span class="chip">Sans engagement</span>`}<span class="tiny muted">${v.note}</span><button class="btn ${cur ? "btn-soft" : "btn-ink"} btn-sm btn-block" ${cur ? "disabled" : ""} data-choose="${k}">${cur ? "Formule actuelle" : "Choisir"}</button></div>`; }).join("");
        root.querySelectorAll("[data-choose]").forEach((b) => (b.onclick = () => checkout(b.dataset.choose, locs)));
      };
      UI.seg(root.querySelector("#b-per"), (v) => { per = v; cmp(); });
      root.querySelectorAll("[data-bl]").forEach((b) => (b.onclick = () => { locs = Math.max(1, Math.min(20, locs + +b.dataset.bl)); cmp(); }));
      cmp();
      root.querySelectorAll("input[name=bpack]").forEach((r) => (r.onchange = () => { Store.update((s) => (s.business.plan.emailPack = r.value)); const k = CONFIG.pricing.emailPacks.find((x) => x.id === r.value); UI.toast(k ? `Pack +${num(k.emails)} activé` : "Pack retiré", k ? `+${k.price} MAD ajoutés au prochain prélèvement (simulation).` : "Effectif au prochain prélèvement.", "success"); Router.render(); }));
      root.querySelectorAll("[data-inv]").forEach((b) => (b.onclick = () => { const iv = S().invoices.find((x) => x.id === b.dataset.inv), bz = S().business; const html = `<html><head><meta charset="utf-8"><title>${iv.id}</title></head><body style="font-family:Inter,Arial;padding:40px;max-width:640px"><h1 style="color:#F85B04">${CONFIG.brand.name}</h1><p><b>Facture ${iv.id}</b> — ${date(iv.date)}</p><p>${esc(bz.name)}<br>${esc(bz.address)}</p><table width="100%" style="border-collapse:collapse;margin:20px 0"><tr style="background:#eee"><td style="padding:8px">${esc(iv.label)}</td><td style="padding:8px;text-align:right">${num(iv.amount)} MAD TTC</td></tr></table><p style="color:#888;font-size:12px">Document de démonstration généré par le prototype — sans valeur comptable.</p></body></html>`; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = iv.id + ".html"; a.click(); UI.toast("Facture téléchargée", iv.id, "success"); }));
      root.querySelectorAll("[data-pay]").forEach((b) => (b.onclick = () => payModal(S().invoices.find((x) => x.id === b.dataset.pay))));
      const c = root.querySelector("#b-cancel"); c && (c.onclick = () => UI.modal({
        title: "Résilier l'abonnement", sub: "Vous gardez l'accès jusqu'à la fin de la période payée.",
        body: `<div class="stack"><p class="muted" style="margin:0">Pourquoi partez-vous ? (facultatif)</p>${["Trop cher pour moi", "Mes clients ne l'utilisent pas", "Il me manque une fonctionnalité", "Fermeture du commerce", "Autre"].map((x) => `<label class="pack"><input type="radio" name="why"><span>${x}</span></label>`).join("")}<div class="alert alert-info tiny">${icon("gift", 14)} Vos ${S().customers.length} clients gardent leurs points pendant 90 jours si vous revenez.</div></div>`,
        foot: `<button class="btn btn-soft" data-close>Garder mon abonnement</button><button class="btn btn-danger" id="cx">Résilier</button>`,
        onMount(m, close) { m.querySelector("#cx").onclick = () => { Store.update((s) => (s.business.plan.status = "canceled")); close(); UI.toast("Résiliation enregistrée", "Accès maintenu jusqu'au " + date(S().business.plan.renews), "success"); Router.render(); }; },
      }));
      const rs = root.querySelector("#b-resume"); rs && (rs.onclick = () => { Store.update((s) => (s.business.plan.status = "active")); UI.toast("Abonnement réactivé", "", "success"); Router.render(); });
      root.querySelector("#b-pm").onclick = () => UI.toast("Passerelle de paiement non connectée", "Le formulaire sécurisé du prestataire s'ouvrirait ici.");
    },
  };
  function checkout(period, locs) {
    const r = priceFor(period, locs), per = CONFIG.pricing.periods[period];
    UI.modal({
      title: "Récapitulatif", sub: "Paiement simulé — aucune transaction réelle.",
      body: `<div class="kv"><span>Formule</span><b>${CONFIG.brand.name} · ${per.label}</b><span>Points de vente</span><b>${locs}</b><span>Prix de base</span><b>${num(r.full)} MAD</b>${r.saved ? `<span>Mois offerts</span><b class="pos">−${num(r.saved)} MAD</b>` : ""}<span>Total TTC</span><b class="display" style="font-size:28px">${num(r.total)} MAD</b><span>Soit</span><b>${num(r.monthly)} MAD / mois</b></div>
        <div class="pay-m" style="margin-top:16px">${icon("lock", 16)}<div><b>Paiement sécurisé 3-D Secure</b><span class="tiny muted">Vous seriez redirigé vers la page du prestataire bancaire. Ce prototype ne collecte aucune donnée de carte.</span></div></div>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="co-go">Confirmer (simulation)</button>`,
      onMount(m, close) { m.querySelector("#co-go").onclick = (e) => { e.target.classList.add("loading"); setTimeout(() => { Store.update((s) => { s.business.plan = { ...s.business.plan, status: "active", period, locations: locs, renews: Date.now() + per.months * 30 * 864e5 }; s.invoices.push({ id: "FAC-2026-0" + (300 + s.invoices.length), date: Date.now(), label: `${per.label} · ${locs} point(s) de vente`, amount: r.total, status: "paid" }); }); close(); UI.confetti(80); UI.toast("Formule activée", `${per.label} · ${locs} point(s) de vente`, "success"); Router.render(); }, 1200); }; },
    });
  }
  function payModal(iv) {
    UI.modal({ title: "Régler " + iv.id, body: `<div class="kv"><span>Objet</span><b>${esc(iv.label)}</b><span>Montant</span><b class="display" style="font-size:26px">${num(iv.amount)} MAD</b></div><p class="tiny muted" style="margin-top:12px">Paiement simulé : aucune donnée bancaire n'est demandée ni transmise.</p>`, foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="pay-go">Payer (simulation)</button>`, onMount(m, close) { m.querySelector("#pay-go").onclick = (e) => { e.target.classList.add("loading"); setTimeout(() => { Store.update(() => (iv.status = "paid")); close(); UI.toast("Facture réglée", iv.id, "success"); Router.render(); }, 1000); }; } });
  }

  /* =================== API =================== */
  D.api = {
    title: "API & intégrations",
    render() {
      const keys = S().apiKeys;
      return `<div class="grid-2-1"><div class="panel rv"><div class="panel-h"><div><h3>Clés API</h3><p class="tiny muted">Une clé par logiciel connecté. Elle n'est affichée qu'une fois, puis seule son empreinte est conservée.</p></div><button class="btn btn-orange btn-sm" id="k-new">${icon("key", 14)} Nouvelle clé</button></div>
          <div class="table-wrap"><table class="table"><thead><tr><th>Nom</th><th>Clé</th><th class="hide-sm">Dernière utilisation</th><th>Statut</th><th></th></tr></thead><tbody>${keys.map((k) => `<tr><td><b>${esc(k.name)}</b><div class="tiny muted">créée ${ago(k.created)}</div></td><td class="mono tiny">${k.prefix}••••••••</td><td class="hide-sm tiny">${ago(k.lastUsed)}</td><td>${k.status === "active" ? `<span class="chip chip-green">Active</span>` : `<span class="chip chip-red">Révoquée</span>`}</td><td>${k.status === "active" ? `<button class="btn btn-soft btn-sm" data-rk="${k.id}">Révoquer</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>
        <div class="panel rv"><h3>Intégrations</h3>${[["Shopify", "Points sur les commandes en ligne"], ["WooCommerce", "Plugin WordPress"], ["YouCan", "Boutiques marocaines"], ["Logiciel de caisse", "Via l'API ci-dessous"]].map(([n, d]) => `<div class="intg"><b>${n}</b><span class="tiny muted">${d}</span><span class="chip">Prévu</span></div>`).join("")}<p class="tiny muted">Aucune intégration tierce n'est connectée dans ce prototype.</p></div></div>
        <div class="panel rv"><div class="panel-h"><div><h3>Bac à sable</h3><p class="tiny muted">Testez l'API contre les données de démo (exécuté localement dans le navigateur, aucun serveur).</p></div></div>
          <div class="sandbox"><div><div class="row wrap"><select class="select sm" id="sb-ep"><option value="get">GET /v1/customers/{code}</option><option value="create">POST /v1/customers</option><option value="purchase">POST /v1/purchases</option><option value="redeem">POST /v1/redemptions</option><option value="cancel">POST /v1/purchases/{ref}/cancel</option></select><button class="btn btn-orange btn-sm" id="sb-run">${icon("bolt", 14)} Envoyer</button></div>
            <textarea class="textarea mono code-in" id="sb-body" spellcheck="false"></textarea><p class="tiny muted">En-têtes : <span class="mono">Authorization: Bearer hb_live_…</span> · <span class="mono">Idempotency-Key</span> obligatoire sur les POST · 120 requêtes / min.</p></div>
            <pre class="code-out" id="sb-out">// La réponse apparaîtra ici</pre></div></div>`;
    },
    mount(root) {
      const c0 = S().customers[0];
      const tpl = { get: `{ "code": "${c0.code}" }`, create: `{\n  "name": "Amina Tazi",\n  "phone": "+212612345678",\n  "marketing_consent": true\n}`, purchase: `{\n  "customer_code": "${c0.code}",\n  "amount": 120,\n  "reference": "CMD-${Math.floor(Math.random() * 9e4 + 1e4)}"\n}`, redeem: `{\n  "customer_code": "${c0.code}",\n  "reward_id": "rw_1"\n}`, cancel: `{ "reference": "${(S().transactions.find((t) => t.type === "earn" && !t.refunded) || {}).ref}" }` };
      const ep = root.querySelector("#sb-ep"), body = root.querySelector("#sb-body"), out = root.querySelector("#sb-out");
      ep.onchange = () => (body.value = tpl[ep.value]); body.value = tpl.get;
      const show = (code, obj) => { out.innerHTML = `<span class="${code < 300 ? "pos" : "neg"}">HTTP ${code}</span>\n` + esc(JSON.stringify(obj, null, 2)); out.classList.remove("flash"); void out.offsetWidth; out.classList.add("flash"); };
      root.querySelector("#sb-run").onclick = () => {
        let j; try { j = JSON.parse(body.value); } catch (e) { return show(400, { error: { code: "invalid_json", message: "Corps JSON invalide." } }); }
        const cust = (c) => c && { code: c.code, name: c.name, balance: c.points, visits: c.visits, member_since: new Date(c.joined).toISOString().slice(0, 10), wallet: { apple_url: `https://habitu.demo/w/apple/${c.code}`, google_url: `https://habitu.demo/w/google/${c.code}` } };
        if (ep.value === "get") { const c = Store.customer(j.code); return c ? show(200, cust(c)) : show(404, { error: { code: "customer_not_found", message: "Aucun client avec ce code." } }); }
        if (ep.value === "create") { const r = Store.addCustomer({ name: j.name, phone: j.phone, consent: j.marketing_consent }); return r.ok ? show(201, cust(r.customer)) : show(422, { error: { code: "validation_error", message: r.error } }); }
        if (ep.value === "purchase") { if (!j.reference) return show(422, { error: { code: "missing_reference", message: "reference est obligatoire (idempotence)." } }); const r = Store.earn(j.customer_code, j.amount, j.reference); return r.ok ? show(201, { transaction: { ref: r.tx.ref, points: r.tx.points }, customer: cust(r.customer) }) : show(/déjà/.test(r.error) ? 409 : /introuvable/.test(r.error) ? 404 : 422, { error: { code: /déjà/.test(r.error) ? "duplicate_reference" : "rejected", message: r.error } }); }
        if (ep.value === "redeem") { const r = Store.redeem(j.customer_code, j.reward_id); return r.ok ? show(201, { transaction: { ref: r.tx.ref, points: r.tx.points }, customer: cust(r.customer) }) : show(422, { error: { code: "insufficient_balance", message: r.error } }); }
        if (ep.value === "cancel") { const r = Store.refund(j.reference); return r.ok ? show(200, { cancelled: j.reference, points_reversed: -r.tx.points, points_not_recovered: r.lost, customer: cust(r.customer) }) : show(409, { error: { code: "cannot_cancel", message: r.error } }); }
      };
      root.querySelector("#k-new").onclick = () => UI.modal({
        title: "Nouvelle clé API", body: `<form id="kf" novalidate><div class="field"><label>Nom (logiciel connecté)</label><input class="input" name="n" placeholder="Ex : Caisse Gauthier"><span class="err"></span></div></form>`,
        foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="kf-go">Générer</button>`,
        onMount(m, close) { m.querySelector("#kf-go").onclick = () => { const f = m.querySelector("#kf"); if (!UI.validate(f, { n: (v) => (v.length < 3 ? "Nom requis." : "") })) return; const a = new Uint8Array(18); crypto.getRandomValues(a); const secret = "hb_live_" + Array.from(a, (x) => x.toString(36).padStart(2, "0")).join("").slice(0, 32); Store.update((s) => s.apiKeys.unshift({ id: "key_" + Date.now(), name: f.n.value, prefix: secret.slice(0, 12), created: Date.now(), lastUsed: null, status: "active" })); close();
          UI.modal({ title: "Copiez votre clé maintenant", sub: "Elle ne sera plus jamais affichée. Ne la mettez jamais dans du code côté navigateur.", body: `<pre class="code-out">${secret}</pre><p class="tiny muted">Clé de démonstration générée localement — elle ne donne accès à rien.</p>`, foot: `<button class="btn btn-ink" id="cp-k">${icon("copy", 14)} Copier</button><button class="btn btn-soft" data-close>J'ai copié la clé</button>`, onMount(mm) { mm.querySelector("#cp-k").onclick = async () => { try { await navigator.clipboard.writeText(secret); UI.toast("Clé copiée", "", "success"); } catch (e) { UI.toast("Copie impossible", "Sélectionnez-la manuellement.", "error"); } }; }, onClose: () => Router.render() }); }; },
      });
      root.querySelectorAll("[data-rk]").forEach((b) => (b.onclick = async () => { const k = S().apiKeys.find((x) => x.id === b.dataset.rk); if (await UI.confirmDialog({ title: `Révoquer « ${k.name} » ?`, text: "Toutes les requêtes utilisant cette clé seront refusées immédiatement (HTTP 401).", confirm: "Révoquer", danger: true })) { Store.update(() => (k.status = "revoked")); UI.toast("Clé révoquée", k.name, "success"); Router.render(); } }));
    },
  };

  /* =================== SETTINGS =================== */
  D.settings = {
    title: "Paramètres",
    render(p) { return tabsHTML([["biz", "Commerce"], ["notif", "Notifications"], ["sec", "Sécurité"], ["data", "Données"]], p.tab || "biz") + `<div id="st"></div>`; },
    mount(root, p) { const box = root.querySelector("#st"); const show = (t) => { box.innerHTML = ST[t].html(); ST[t].wire && ST[t].wire(box); UI.reveals(box); }; Dash.tabs(root, show); show(p.tab || "biz"); },
  };
  const ST = {
    biz: {
      html() { const b = S().business; return `<form class="panel rv" id="bf" novalidate><div class="grid2"><div class="field"><label>Nom commercial</label><input class="input" name="n" value="${esc(b.name)}"><span class="err"></span></div><div class="field"><label>Activité</label><select class="select" name="c">${CONFIG.categories.map((c) => `<option value="${c.id}" ${b.category === c.id ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
        <div class="field"><label>Email de contact</label><input class="input" name="e" value="${esc(b.email)}"><span class="err"></span></div><div class="field"><label>Téléphone</label><input class="input" name="p" value="${esc(b.phone)}"><span class="err"></span></div></div>
        <div class="field" style="margin-top:12px"><label>Adresse principale</label><input class="input" name="a" value="${esc(b.address)}"></div>
        <div class="grid2" style="margin-top:12px"><div class="field"><label>Pays</label><input class="input" value="Maroc" readonly></div><div class="field"><label>Devise</label><input class="input" value="MAD — dirham marocain" readonly></div></div>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn btn-orange">Enregistrer</button></div></form>`; },
      wire(b) { b.querySelector("#bf").onsubmit = (e) => { e.preventDefault(); const f = e.target; if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Nom requis." : ""), e: (v) => (!UI.isEmail(v) ? "Email invalide." : ""), p: (v) => (v.replace(/\D/g, "").length < 9 ? "Téléphone incomplet." : "") })) return; Store.update((s) => Object.assign(s.business, { name: f.n.value.trim(), category: f.c.value, email: f.e.value.trim(), phone: f.p.value.trim(), address: f.a.value.trim() })); UI.toast("Informations enregistrées", "", "success"); Router.render(); }; },
    },
    notif: {
      html() { return `<div class="panel rv">${[["Résumé quotidien par email", "Passages, nouveaux clients, récompenses de la veille", true], ["Alerte nouvel avis Google", "Quand un client laisse un avis après le bonus", true], ["Alerte transaction inhabituelle", "Plus de 300 pts en une fois, corrections répétées", true], ["Rapport hebdomadaire de " + CONFIG.brand.ai, "Les 4 actions de la semaine, chaque lundi", true], ["Notifications de facturation", "Factures et échéances", true], ["Nouveautés produit", "Une fois par mois maximum", false]].map(([t, d, on], i) => `<div class="auto-row"><div class="grow"><b>${t}</b><p class="tiny muted">${d}</p></div><label class="switch"><input type="checkbox" data-n="${i}" ${on ? "checked" : ""}><span></span></label></div>`).join("")}</div>`; },
      wire(b) { b.querySelectorAll("[data-n]").forEach((x) => (x.onchange = () => UI.toast("Préférence enregistrée", ""))); },
    },
    sec: {
      html() { return `<div class="grid-1-1"><div class="panel rv"><h3>Connexion</h3><div class="auto-row"><div class="grow"><b>Double authentification</b><p class="tiny muted">Code par SMS ou application à chaque nouvel appareil</p></div><label class="switch"><input type="checkbox" id="tfa"><span></span></label></div><button class="btn btn-soft btn-sm" id="pw">Changer le mot de passe</button></div>
        <div class="panel rv"><h3>Sessions actives</h3>${[["Chrome · Windows", "Casablanca", "Cet appareil"], ["Safari · iPhone", "Casablanca", "il y a 2 h"], ["Caisse Sunmi T2", "Maârif", "il y a 20 min"]].map(([d, l, t], i) => `<div class="auto-row"><span class="auto-ico">${icon(i === 1 ? "phone" : "store", 15)}</span><div class="grow"><b>${d}</b><p class="tiny muted">${l} · ${t}</p></div>${i ? `<button class="btn btn-soft btn-sm" data-so>Déconnecter</button>` : `<span class="chip chip-green">Actuelle</span>`}</div>`).join("")}</div></div>`; },
      wire(b) {
        b.querySelector("#tfa").onchange = (e) => UI.toast(e.target.checked ? "Double authentification activée (simulation)" : "Double authentification désactivée", "");
        b.querySelectorAll("[data-so]").forEach((x) => (x.onclick = () => { x.closest(".auto-row").remove(); UI.toast("Session fermée", "", "success"); }));
        b.querySelector("#pw").onclick = () => UI.modal({ title: "Changer le mot de passe", body: `<form id="pf" class="stack" novalidate><div class="field"><label>Mot de passe actuel</label><input class="input" type="password" name="o"><span class="err"></span></div><div class="field"><label>Nouveau mot de passe</label><input class="input" type="password" name="n"><span class="err"></span></div><div class="field"><label>Confirmation</label><input class="input" type="password" name="c"><span class="err"></span></div></form>`, foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="pf-go">Enregistrer</button>`, onMount(m, close) { m.querySelector("#pf-go").onclick = () => { const f = m.querySelector("#pf"); if (!UI.validate(f, { o: (v) => (!v ? "Requis." : ""), n: (v) => (v.length < 8 ? "8 caractères minimum." : v === f.o.value ? "Doit être différent de l'actuel." : ""), c: (v) => (v !== f.n.value ? "Les mots de passe ne correspondent pas." : "") })) return; close(); UI.toast("Mot de passe modifié", "Les autres sessions ont été déconnectées.", "success"); }; } });
      },
    },
    data: {
      html() { return `<div class="grid-1-1"><div class="panel rv"><h3>Exporter</h3><p class="tiny muted">Vos données vous appartiennent. Export complet au format CSV.</p><div class="row wrap"><button class="btn btn-soft btn-sm" id="ex-c">${icon("download", 14)} Clients</button><button class="btn btn-soft btn-sm" id="ex-t">${icon("download", 14)} Transactions</button></div></div>
        <div class="panel rv danger-zone"><h3>Zone sensible</h3><p class="tiny muted">Supprimer définitivement le commerce, ses ${S().customers.length} cartes clients et tout l'historique.</p><button class="btn btn-danger btn-sm" id="del">Supprimer le commerce</button></div></div>`; },
      wire(b) {
        b.querySelector("#ex-c").onclick = () => Dash.csv("clients.csv", [["Code", "Nom", "Points", "Visites"], ...S().customers.map((c) => [c.code, c.name, c.points, c.visits])]);
        b.querySelector("#ex-t").onclick = () => Dash.csv("transactions.csv", [["Réf", "Date", "Type", "Points", "Montant"], ...S().transactions.map((t) => [t.ref, dateTime(t.at), t.type, t.points, t.amount])]);
        b.querySelector("#del").onclick = () => UI.modal({ title: "Supprimer définitivement ?", sub: "Cette action est irréversible. Les cartes de vos clients cesseront de fonctionner.", body: `<div class="field"><label>Tapez <b>${esc(S().business.name)}</b> pour confirmer</label><input class="input" id="dn"></div>`, foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-danger" id="dg" disabled>Supprimer</button>`, onMount(m, close) { const i = m.querySelector("#dn"), g = m.querySelector("#dg"); i.oninput = () => (g.disabled = i.value.trim() !== S().business.name); g.onclick = () => { close(); UI.toast("Suppression simulée", "Dans le prototype, rien n'est supprimé. « Réinitialiser la démo » remet tout à zéro.", "success"); }; } });
      },
    },
  };
})();
