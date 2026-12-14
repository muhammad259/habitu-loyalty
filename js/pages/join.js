/* ============================================================
   Customer join flow (#/j/:slug) — what opens after a QR scan
   or an NFC tap: welcome → form → add to wallet → review prompt.
   Everything is local to this prototype: no SMS, no wallet pass,
   no Google call is made.
   ============================================================ */
(function () {
  const { icon, esc, num, walletCard } = UI;
  const S = () => Store.get();
  const SRC = { nfc: ["nfc", "Vous avez touché la plaque NFC"], qr: ["qr", "Vous avez scanné le QR code"], ref: ["users", "Un ami vous a invité"], link: ["share", "Vous avez ouvert le lien du commerce"], menu: ["book", "Vous venez du menu"], demo: ["sparkles", "Carte de démonstration"] };
  const months = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString("fr-FR", { month: "long" }));

  function preview(name) {
    const g = S().program;
    const fake = { name: name || "Votre prénom", points: g.welcomeBonus || 0, joined: Date.now(), code: S().tenantId === "biz_barber" ? "B-••••••" : "H-••••••" };
    return Dash.cardData(fake);
  }
  const steps = (n) => `<div class="jn-steps" aria-label="Étape ${n} sur 3">${["Vos infos", "Wallet", "Terminé"].map((l, i) => `<span class="${i + 1 < n ? "done" : i + 1 === n ? "on" : ""}"><i>${i + 1 < n ? icon("check", 11) : i + 1}</i>${l}</span>`).join("")}</div>`;

  const V = {
    landing(p) {
      const b = S().business, g = S().program, st = g.type === "stamps", [ic, lbl] = SRC[p.src] || SRC.link;
      const rs = S().rewards.filter((r) => r.active).sort((a, x) => a.cost - x.cost).slice(0, 3);
      const loc = p.loc ? S().locations.find((l) => l.nfcCode === p.loc || l.id === p.loc) : null;
      return `<div class="jn-src rv">${icon(ic, 15)} <span>${lbl}${loc ? " · " + esc(loc.name) : ""}</span></div>
        <h1 class="jn-h rv">Rejoignez le club<br><span>${esc(b.name)}</span></h1>
        <div class="rv rv-scale jn-card">${walletCard(preview(), { qrSize: 70, noQr: true })}</div>
        <div class="cc-panel rv"><h3>${st ? `1 tampon par passage` : `${g.earnRate} point tous les ${g.earnPer} DH`}</h3>
          ${g.welcomeBonus ? `<p class="jn-gift">🎉 <b>+${g.welcomeBonus} ${Store.unit(g.welcomeBonus)}</b> offert${g.welcomeBonus > 1 ? "s" : ""} à l'inscription</p>` : ""}
          ${rs.map((r) => `<div class="cc-rw"><span class="e">${r.emoji}</span><div><b>${esc(r.title)}</b><div class="tiny muted">${num(r.cost)} ${Store.unit(r.cost)}</div></div></div>`).join("")}</div>
        <button class="btn btn-orange btn-lg btn-block rv" id="jn-go">Obtenir ma carte gratuite ${icon("arrow", 16)}</button>
        <p class="tiny center jn-note">Sans appli à télécharger · 30 secondes · Apple Wallet ou Google Wallet</p>`;
    },
    form(p) {
      return `${steps(1)}<form class="cc-panel jn-form" id="jf" novalidate><h3>Votre carte ${esc(S().business.name)}</h3>
        <div class="field"><label for="jf-n">Prénom</label><input class="input" id="jf-n" name="n" autocomplete="given-name" placeholder="Ex : Yasmine"><span class="err"></span></div>
        <div class="field"><label for="jf-p">Téléphone</label><input class="input" id="jf-p" name="p" type="tel" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78"><span class="hint">Sert à retrouver votre carte si vous changez de téléphone.</span><span class="err"></span></div>
        <div class="field"><label for="jf-e">Email <span class="muted">(facultatif)</span></label><input class="input" id="jf-e" name="e" type="email" autocomplete="email" placeholder="vous@exemple.com"><span class="err"></span></div>
        <div class="field"><label>Anniversaire <span class="muted">(facultatif)</span></label><div class="grid2"><select class="select" name="bd" aria-label="Jour"><option value="">Jour</option>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select><select class="select" name="bm" aria-label="Mois"><option value="">Mois</option>${months.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></div><span class="hint">Pour une attention le jour J. L'année n'est pas demandée.</span><span class="err"></span></div>
        <label class="jn-consent"><input type="checkbox" name="c"> <span>J'accepte de recevoir les offres de ${esc(S().business.name)} (notifications et email). Je peux me désinscrire à tout moment.</span></label>
        <p class="tiny muted" style="margin:0">Les messages liés à votre solde (passage enregistré, récompense prête) sont envoyés même sans cette case. <a href="#/legal/privacy" target="_blank">Confidentialité</a></p>
        <button class="btn btn-orange btn-lg btn-block">Créer ma carte</button></form>`;
    },
    wallet(c) {
      return `${steps(2)}<div class="cc-panel center"><h3>Ajoutez la carte à votre téléphone</h3><p class="tiny muted" style="margin:0 0 14px">Elle se mettra à jour toute seule à chaque passage.</p>
        <div class="jn-card">${walletCard(Dash.cardData(c), { qrSize: 80 })}</div>
        <div class="jn-wallets"><button class="wbtn" data-w="apple">${icon("apple", 18)} Ajouter à Apple Wallet</button><button class="wbtn g" data-w="google">${icon("google", 16)} Enregistrer dans Google Wallet</button><button class="btn btn-soft btn-block" data-w="web">Garder la carte sur cette page</button></div>
        <p class="alert alert-info tiny" style="margin:14px 0 0;text-align:left">${icon("shield", 13)} Prototype : aucun wallet n'est connecté. Le bouton enregistre seulement votre choix ; en production, le pass Apple ou Google serait téléchargé.</p></div>`;
    },
    done(c) {
      const g = S().program, w = c.wallet;
      return `${steps(3)}<div class="cc-panel center jn-done"><span class="jn-ok">${icon("check", 26)}</span><h3>Bienvenue ${esc(c.name.split(" ")[0])} !</h3>
        <p class="muted" style="margin:0">${w === "apple" ? "Votre carte est dans Apple Wallet (simulation)." : w === "google" ? "Votre carte est dans Google Wallet (simulation)." : "Votre carte est sur cette page. Ajoutez-la à vos favoris."}${g.welcomeBonus ? ` <b>+${g.welcomeBonus} ${Store.unit(g.welcomeBonus)}</b> sont déjà dessus.` : ""}</p>
        <p class="tiny muted">Au prochain passage, montrez le QR code en caisse.</p>
        <a class="btn btn-orange btn-block" href="#/c/${c.code}?welcome=1">Voir ma carte ${icon("arrow", 15)}</a></div>
        <div class="cc-panel"><div class="cc-rw jn-review" style="border:0;padding:0"><span class="e">⭐</span><div><b>Vous connaissez déjà ${esc(S().business.name)} ?</b><div class="tiny muted">Un avis Google l'aide beaucoup. Facultatif, sans contrepartie.</div></div><button class="btn btn-sm btn-soft" id="jn-rev">Donner mon avis</button></div></div>`;
    },
  };

  Pages.join = {
    title: (p) => (Store.openSlug(p.slug) ? "Rejoindre — " + S().business.name : "Lien introuvable"),
    render(p) {
      if (!Store.openSlug(p.slug)) return `<div class="cc-404"><div class="stack" style="display:grid;justify-items:center"><span class="empty-ico">${icon("qr", 26)}</span><h1 class="display" style="font-size:44px">Lien introuvable</h1><p class="muted">Ce lien d'inscription ne correspond à aucun commerce. Demandez le QR code en caisse.</p><a class="btn btn-orange" href="#/cartes">Voir des exemples de cartes</a></div></div>`;
      const b = S().business;
      return `<div class="cc jn" style="--c:${b.color}"><div class="cc-in">
        <div class="cc-top"><span class="row"><span class="t-logo" style="background:rgba(255,255,255,.16)">${b.logoImg ? `<img src="${b.logoImg}" alt="">` : esc(b.logo)}</span><b>${esc(b.name)}</b></span><span class="demo-flag" style="position:static">Démo</span></div>
        <div id="jw">${V.landing(p)}</div>
        <p class="cc-foot">Carte propulsée par ${CONFIG.brand.name} · prototype : aucune donnée ne quitte ce navigateur · <a href="#/">Créer la carte de mon commerce</a></p>
      </div></div>`;
    },
    mount(root, p) {
      const w = root.querySelector("#jw"); if (!w) return;
      let cust = null;
      const show = (html, wire) => { w.innerHTML = html; wire && wire(); window.scrollTo({ top: 0, behavior: "smooth" }); const f = w.querySelector("input, button"); f && f.focus({ preventScroll: true }); };
      const toDone = () => show(V.done(cust), () => (w.querySelector("#jn-rev").onclick = () => Dash.reviewModal(cust)));
      const toWallet = () => show(V.wallet(cust), () => w.querySelectorAll("[data-w]").forEach((x) => (x.onclick = () => { Store.update(() => (Store.customer(cust.id).wallet = x.dataset.w)); cust = Store.customer(cust.id); toDone(); })));
      const toForm = () => show(V.form(p), () => {
        const f = w.querySelector("#jf");
        f.onsubmit = (e) => {
          e.preventDefault();
          const ok = UI.validate(f, {
            n: (v) => (v.trim().length < 2 ? "Votre prénom (2 lettres minimum)." : ""),
            p: (v) => (v.replace(/\D/g, "").length < 9 ? "Numéro incomplet (9 chiffres minimum)." : ""),
            e: (v) => (v && !UI.isEmail(v) ? "Adresse email invalide." : ""),
            bm: () => (!!f.bd.value !== !!f.bm.value ? "Choisissez le jour et le mois." : ""),
          });
          if (!ok) return;
          const r = Store.addCustomer({ name: f.n.value, phone: f.p.value.trim(), email: f.e.value.trim(), consent: f.c.checked, birthday: f.bd.value ? `${f.bd.value}/${f.bm.value}` : null, source: p.src === "demo" ? "link" : p.src || "link", location: p.loc ? (S().locations.find((l) => l.nfcCode === p.loc || l.id === p.loc) || {}).name : undefined });
          if (!r.ok) { const fl = f.p.closest(".field"); fl.classList.add("invalid"); fl.querySelector(".err").textContent = r.error + " Montrez-la en caisse pour la retrouver."; return; }
          if (p.ref && p.ref !== r.customer.code) Store.update(() => (Store.customer(r.customer.id).referredBy = p.ref));
          cust = Store.customer(r.customer.id);
          toWallet();
        };
      });
      const go = root.querySelector("#jn-go"); go && (go.onclick = toForm);
    },
  };
})();
