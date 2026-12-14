/* ============================================================
   Customer digital card (#/c/:code) + card gallery (#/cartes)
   ============================================================ */
(function () {
  const { icon, esc, num, ago, dateTime, walletCard } = UI;
  const S = () => Store.get();

  function wallSheet(kind, c) {
    const apple = kind === "apple";
    UI.modal({
      title: apple ? "Ajouter à Apple Wallet" : "Enregistrer dans Google Wallet",
      body: `<div class="wallet-sheet">${walletCard(Dash.cardData(c), { qrSize: 70, cls: apple ? "" : "wc-google", info: apple })}
        <p class="muted tiny" style="margin:0;max-width:360px">${apple ? "En production : un pass .pkpass signé avec le certificat Apple du service serait téléchargé, puis mis à jour à chaque passage." : "En production : un lien « Save to Google Wallet » signé serait ouvert, puis la carte mise à jour à chaque passage."} <b>Aucun wallet n'est connecté dans ce prototype.</b></p></div>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-ink" id="w-add">${icon(apple ? "apple" : "google", 16)} Ajouter (simulation)</button>`,
      onMount(m, close) { m.querySelector("#w-add").onclick = () => { Store.update(() => (c.wallet = kind)); close(); UI.toast(apple ? "Carte ajoutée à Apple Wallet (simulation)" : "Carte enregistrée dans Google Wallet (simulation)", "Elle s'affichera sur l'écran verrouillé près de la boutique.", "success"); Router.render(); }; },
    });
  }
  // Google review: an invitation only. No points, no gift (Google forbids rewarding reviews).
  Dash.reviewModal = (c, after) => {
    const url = S().business.googleReviewUrl;
    UI.modal({
      title: "Votre avis sur Google", sub: "Facultatif · aucune récompense n'est liée à votre avis.",
      body: `<p class="muted" style="margin:0">Votre avis, positif ou négatif, aide ${esc(S().business.name)} à se faire connaître et à s'améliorer. Le lien ouvre la fiche Google du commerce ; nous ne voyons pas votre note.</p>${url ? "" : `<p class="alert alert-info tiny" style="margin-top:12px">Ce commerce n'a pas encore ajouté son lien Google.</p>`}`,
      foot: `<button class="btn btn-soft" data-close>Plus tard</button>${url ? `<a class="btn btn-ink" id="rv-go" href="${esc(url)}" target="_blank" rel="noopener">${icon("google", 14)} Ouvrir la fiche Google</a>` : ""}`,
      onMount(m, close) { const go = m.querySelector("#rv-go"); go && go.addEventListener("click", () => { if (c) Store.update(() => (c.reviewed = true)); setTimeout(() => { close(); UI.toast("Merci !", "La fiche Google s'ouvre dans un nouvel onglet (lien de démonstration).", "success"); after && after(); }, 50); }); },
    });
  };

  Pages.card = {
    title: (p) => { const c = Store.openCard(p.code) && Store.customer(p.code); return c ? "Ma carte — " + S().business.name : "Carte introuvable"; },
    render(p) {
      const c = Store.openCard(p.code) && Store.customer(p.code), b = S().business, g = S().program, st = g.type === "stamps", U = (n) => Store.unit(n);
      if (!c) return `<div class="cc-404"><div class="stack" style="display:grid;justify-items:center"><span class="empty-ico">${icon("card", 26)}</span><h1 class="display" style="font-size:44px">Carte introuvable</h1><p class="muted">Le code « ${esc(p.code || "")} » ne correspond à aucune carte. Vérifiez le lien reçu par SMS.</p><a class="btn btn-orange" href="#/cartes">Voir des exemples de cartes</a></div></div>`;
      const rs = S().rewards.filter((r) => r.active).sort((a, x) => a.cost - x.cost), tx = Store.txFor(c.id).slice(0, 8), T = Dash.T;
      const refLink = Dash.joinLink("link").replace("src=link", "src=ref&ref=" + c.code);
      const view = p.v === "google" ? "google" : p.v === "back" ? "back" : c.wallet === "google" ? "google" : "apple";
      const d = Dash.cardData(c);
      const cardHTML = view === "back" ? UI.cardBack(d, Dash.backInfo(), { google: c.wallet === "google" }) : walletCard(d, { qrSize: 96, count: true, cls: view === "google" ? "wc-google" : "", info: view === "apple" });
      return `<div class="cc" style="--c:${b.color}"><div class="cc-in">
        <div class="cc-top"><span class="row"><span class="t-logo" style="background:rgba(255,255,255,.16)">${b.logoImg ? `<img src="${b.logoImg}" alt="">` : esc(b.logo)}</span><b>${esc(b.name)}</b></span><span class="demo-flag" style="position:static">Démo</span></div>
        ${p.welcome ? `<div class="cc-welcome rv">${icon("check", 16)} <span>Votre carte est prête${g.welcomeBonus ? ` · +${g.welcomeBonus} ${U(g.welcomeBonus)} de bienvenue` : ""}</span></div>` : ""}
        <p style="font-family:var(--f-hand);font-size:28px;margin:0;text-align:center" class="rv">Bonjour ${esc(c.name.split(" ")[0])} 👋</p>
        <div class="seg cc-views rv" id="cv"><button data-v="apple" class="${view === "apple" ? "on" : ""}">${icon("apple", 13)} Apple</button><button data-v="google" class="${view === "google" ? "on" : ""}">${icon("google", 12)} Google</button><button data-v="back" class="${view === "back" ? "on" : ""}">Verso · règles</button></div>
        <div class="rv rv-scale" id="cardwrap">${cardHTML}</div>
        <p class="tiny center" style="margin:-6px 0 0;opacity:.8">${view === "back" ? "Le verso de la carte, comme dans le wallet." : `Montrez ce QR code en caisse pour cumuler vos ${st ? "tampons" : "points"}.`}</p>
        <div class="cc-wallet rv"><button class="wbtn" data-w="apple">${icon("apple", 18)} Apple Wallet</button><button class="wbtn g" data-w="google">${icon("google", 16)} Google Wallet</button></div>
        ${c.wallet !== "web" ? `<p class="tiny center" style="margin:-8px 0 0;opacity:.8">${icon("check", 12)} Déjà dans votre ${c.wallet === "apple" ? "Apple" : "Google"} Wallet (simulation)</p>` : ""}
        <section class="cc-panel rv"><h3>🎁 Vos récompenses</h3>${rs.map((r) => { const ok = c.points >= r.cost; return `<div class="cc-rw ${ok ? "ready" : ""}"><span class="e">${r.emoji}</span><div><b>${esc(r.title)}</b><div class="tiny muted">${ok ? "Disponible — demandez-la en caisse !" : `${num(r.cost)} ${U(r.cost)} · encore ${num(r.cost - c.points)}`}</div>${ok ? "" : `<div class="prog-bar"><i style="--w:${(c.points / r.cost) * 100}%"></i></div>`}</div>${ok ? `<span class="chip chip-orange">Prête</span>` : ""}</div>`; }).join("")}</section>
        <section class="cc-panel rv"><h3>⚡ ${st ? "Des tampons en plus" : "Gagnez des points en plus"}</h3>
          <div class="cc-rw"><span class="e">🤝</span><div><b>Parrainez un ami</b><div class="tiny muted">+${g.referralBonus} ${U(g.referralBonus)} chacun après son premier achat</div><div class="cc-ref"><input class="input" readonly value="${esc(refLink)}" id="refl"><button class="btn btn-sm btn-ink" id="cpy" aria-label="Copier le lien">${icon("copy", 14)}</button></div></div></div>
          <div class="cc-rw"><span class="e">🎂</span><div><b>Votre anniversaire</b><div class="tiny muted">${g.birthdayBonus ? `+${g.birthdayBonus} ${U(g.birthdayBonus)} offert${g.birthdayBonus > 1 ? "s" : ""} le jour J` : "Une attention le jour J"}${c.birthday ? ` · enregistré : <b>${esc(UI.bday(c.birthday))}</b>` : ""}</div></div>${c.birthday ? `<button class="btn btn-sm btn-soft" id="bday">Modifier</button>` : `<button class="btn btn-sm btn-soft" id="bday">Ajouter</button>`}</div></section>
        <section class="cc-panel rv"><h3>⭐ Votre avis compte</h3>
          <div class="cc-rw jn-review"><span class="e">💬</span><div><b>Donnez votre avis sur Google</b><div class="tiny muted">Facultatif, positif ou négatif. Aucune récompense n'y est liée.</div></div><button class="btn btn-sm btn-soft" id="rev">${c.reviewed ? "Revoir" : "Donner mon avis"}</button></div></section>
        <section class="cc-panel rv"><h3>🧾 Historique</h3>${tx.map((t) => `<div class="cc-hist"><span>${(T[t.type] || T.earn).l}<span class="tiny muted"> · ${dateTime(t.at)}</span></span><b class="${t.points >= 0 ? "pos" : "neg"}">${t.points >= 0 ? "+" : ""}${t.points}${st ? " " + U(Math.abs(t.points)) : ""}</b></div>`).join("")}</section>
        <section class="cc-panel rv"><h3>🔒 Mes préférences</h3>
          <div class="consent" style="margin:0;border:0;padding:0"><span>Recevoir les offres et surprises</span><label class="switch"><input type="checkbox" id="cons" ${c.consentMarketing ? "checked" : ""}><span></span></label></div>
          <p class="tiny muted">Les messages liés à votre solde restent actifs. Vous pouvez demander la suppression de vos données à tout moment.</p><button class="link" id="del">Supprimer ma carte et mes données</button></section>
        <p class="cc-foot">Carte propulsée par ${CONFIG.brand.name} · <a href="#/legal/privacy">Confidentialité</a> · <a href="#/">Créer la carte de mon commerce</a></p>
      </div></div>`;
    },
    mount(root, p) {
      const c = Store.customer(p.code); if (!c) return;
      const card = root.querySelector("#cardwrap .wcard"); UI.tilt(card, 14);
      UI.seg(root.querySelector("#cv"), (v) => { location.hash = `#/c/${c.code}?v=${v}`; });
      root.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => wallSheet(b.dataset.w, c)));
      root.querySelector("#rev").onclick = () => Dash.reviewModal(c, () => Router.render());
      root.querySelector("#cpy").onclick = async () => { try { await navigator.clipboard.writeText(root.querySelector("#refl").value); UI.toast("Lien copié", "Partagez-le sur WhatsApp ou Instagram.", "success"); } catch (e) { root.querySelector("#refl").select(); UI.toast("Sélectionnez puis copiez le lien", ""); } };
      root.querySelector("#bday").onclick = () => UI.modal({
        title: "Votre anniversaire", body: `<div class="field"><label>Jour et mois</label><div class="grid2"><select class="select" id="bd-d">${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select><select class="select" id="bd-m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${new Date(2000, i, 1).toLocaleDateString("fr-FR", { month: "long" })}</option>`).join("")}</select></div><span class="hint">L'année n'est pas demandée.</span></div>`,
        foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="bd-go">Enregistrer</button>`,
        onMount(m, close) {
          const cur = String(c.birthday || "").match(/^(\d{1,2})\/(\d{1,2})$/); if (cur) { m.querySelector("#bd-d").value = cur[1]; m.querySelector("#bd-m").value = cur[2]; }
          m.querySelector("#bd-go").onclick = () => { const v = `${m.querySelector("#bd-d").value}/${m.querySelector("#bd-m").value}`; Store.update(() => (c.birthday = v)); close(); UI.toast("C'est noté 🎂", UI.bday(v), "success"); Router.render(); };
        },
      });
      root.querySelector("#cons").onchange = (e) => { Store.update(() => { c.consentMarketing = e.target.checked; c.consentAt = e.target.checked ? Date.now() : null; }); UI.toast(e.target.checked ? "Offres activées" : "Offres désactivées", "Préférence enregistrée."); };
      root.querySelector("#del").onclick = async () => { if (await UI.confirmDialog({ title: "Supprimer votre carte ?", text: "Votre solde sera perdu. Dans le prototype, la demande est seulement simulée.", confirm: "Envoyer la demande", danger: true })) UI.toast("Demande enregistrée (simulation)", "Le commerce a 30 jours pour y donner suite.", "success"); };
      // Live: when the POS (in another tab) credits this card, animate the change.
      let last = c.points, tmr = 0;
      const unsub = Store.subscribe((src) => {
        if (src !== "remote") return;
        const n = Store.customer(p.code); if (!n || n.points === last) return;
        const d = n.points - last; last = n.points;
        const el = root.querySelector(".wc-pts"); el && UI.tween(el, n.points, num, 900);
        UI.toast(d > 0 ? `+${d} ${Store.unit(d)} sur votre carte` : `${d} ${Store.unit(-d)}`, d > 0 ? "Merci pour votre visite !" : "Récompense utilisée 🎁", d > 0 ? "success" : "info");
        d > 0 && UI.confetti(40);
        clearTimeout(tmr); tmr = setTimeout(() => Router.render(), 1600);
      });
      return () => { clearTimeout(tmr); unsub(); };
    },
  };

  /* ---------------- Gallery ---------------- */
  const extra = [
    { id: "bakery", name: "Boulangerie Amandine", cat: "Boulangerie", color: "#C27A2C", accent: "#FFE3B3", logo: "BA", points: 7, since: "sept. 2026", code: "H-AMD771", reward: "Baguette offerte", stamps: 7, goal: 10, img: "bakery" },
    { id: "optic", name: "Optique Vision+", cat: "Boutique", color: "#1E3A8A", accent: "#8EC5FF", logo: "V+", points: 320, toNext: 180, since: "janv. 2026", code: "H-OPT220", img: "optic" },
    { id: "spa", name: "Spa Hammam Nour", cat: "Beauté", color: "#0E7490", accent: "#A5F3FC", logo: "N", points: 210, toNext: 40, since: "avril 2026", code: "H-NOUR09", img: "spa" },
  ];
  Pages.gallery = {
    title: "Exemples de cartes — " + CONFIG.brand.name,
    render(p) {
      const all = SEED.showcase.concat(extra), cats = ["Tous", ...new Set(all.map((x) => x.cat))];
      return `<div class="site">${SiteShared.nav()}<section class="page-top"><div class="container"><p class="sticker sticker-ink rv" style="display:inline-block;transform:rotate(-3deg)">Commerces fictifs · démo</p><h1 class="display split-line"><span>Une carte</span></h1><h1 class="display split-line"><span>pour chaque métier</span></h1><p class="rv">Café, barbier, pharmacie, onglerie, burger… Cliquez sur une carte pour la voir côté client.</p></div>${SiteShared.wave("#EFEAE4")}</section>
        <div class="container"><div class="g-filters">${cats.map((c, i) => `<button data-c="${esc(c)}" class="${i === 0 ? "on" : ""}">${esc(c)}</button>`).join("")}</div>
        <div class="gallery">${all.map((d, i) => `<a class="g-item rv" style="transition-delay:${i * 60}ms;text-decoration:none" data-cat="${esc(d.cat)}" href="${d.id === "cafe" || d.id === "barber" ? "#/c/" + d.code : "#/signup?name=" + encodeURIComponent(d.name)}">${walletCard(d, { qrSize: 76 })}<div><h3>${esc(d.name)}</h3><span class="chip">${esc(d.cat)}</span> ${d.id === "cafe" || d.id === "barber" ? `<span class="chip chip-orange">Carte interactive</span>` : ""}</div></a>`).join("")}</div>
        <div class="center" style="padding-bottom:90px"><a class="btn btn-orange btn-lg" href="#/signup" data-magnetic>Créer la carte de mon commerce ${icon("arrow", 18, "ico-arrow")}</a></div></div>
        ${SiteShared.footer()}${SiteShared.protoNav()}</div>`;
    },
    mount(root, p) {
      const c = []; SiteShared.siteChrome(root, c);
      UI.magnetic(root);
      const f = (cat) => root.querySelectorAll(".g-item").forEach((g) => { const on = cat === "Tous" || g.dataset.cat === cat; g.style.display = on ? "" : "none"; if (on) { g.classList.remove("in"); void g.offsetWidth; g.classList.add("in"); } });
      root.querySelectorAll(".g-filters button").forEach((b) => (b.onclick = () => { root.querySelectorAll(".g-filters button").forEach((x) => x.classList.toggle("on", x === b)); f(b.dataset.c); }));
      if (p.cat) { const b = [...root.querySelectorAll(".g-filters button")].find((x) => x.dataset.c.toLowerCase().startsWith(p.cat.toLowerCase().slice(0, 4))); b && b.click(); }
      return () => c.forEach((fn) => fn());
    },
  };
})();
