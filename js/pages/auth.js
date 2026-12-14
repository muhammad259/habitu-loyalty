/* ============================================================
   Login (#/login) and merchant signup wizard (#/signup)
   ============================================================ */
(function () {
  const { icon, esc, logo, walletCard, num } = UI;
  const DEMO = {
    owner: { email: "demo@habitu.ma", pass: "demo1234", role: "owner", name: "Nadia El Amrani", go: "#/app" },
    cashier: { email: "caisse@habitu.ma", pass: "caisse1234", role: "cashier", name: "Salma Ouazzani", go: "#/pos" },
    admin: { email: "admin@habitu.ma", pass: "admin1234", role: "admin", name: "Équipe plateforme", go: "#/admin" },
  };

  function brandPanel(variant = "login") {
    const s = SEED.showcase;
    return `<aside class="auth-brand">
      <a href="#/" class="auth-logo">${logo(true)}</a>
      <span class="sticker st-a" style="--rot:-6deg">Gratuit jusqu'à ${CONFIG.pricing.freeCustomers} clients</span>
      <span class="sticker sticker-ink st-b" style="--rot:8deg">${icon("apple", 13)} Apple Wallet</span>
      <div class="auth-copy">
        <h2 class="display"><span class="split-line in"><span>Vos habitués</span></span><span class="split-line in"><span style="--d:.12s">vous attendent</span></span></h2>
        <p>Rejoignez les commerçants qui transforment leurs clients de passage en fidèles, avec une carte qui vit dans le téléphone.</p>
        <ul>${["Carte dans Apple & Google Wallet", "Scan au comptoir en un geste", "Notifications et relances automatiques"].map((t, i) => `<li style="--d:${.3 + i * .1}s">${icon("check", 13)} ${t}</li>`).join("")}</ul>
      </div>
      <div class="auth-card">${walletCard(variant === "login" ? s[4] : s[3], { noQr: true })}</div>
      <span class="sticker st-c" style="--rot:-4deg">Scan en caisse</span>
      <a href="#/" class="auth-back">${icon("arrowL", 14)} Retour au site</a>
      <svg class="auth-blob" viewBox="0 0 200 200" aria-hidden="true"><path fill="rgba(255,255,255,.08)" d="M44 -61C57 -51 67 -36 71 -19C75 -2 72 17 63 33C54 49 39 62 21 69C3 76 -18 77 -36 69C-54 61 -69 44 -74 25C-79 6 -74 -15 -64 -32C-54 -49 -39 -62 -22 -71C-5 -80 14 -85 29 -78C44 -71 31 -71 44 -61Z" transform="translate(100 100)"/></svg>
    </aside>`;
  }

  /* =================== LOGIN =================== */
  Pages.login = {
    title: "Connexion — " + CONFIG.brand.name,
    render(p) {
      const need = p.need === "admin" ? "Cet espace est réservé à l'équipe plateforme." : p.need ? "Connectez-vous pour accéder à votre espace." : "";
      return `<div class="auth">${brandPanel("login")}
        <main class="auth-main"><div class="auth-box">
          <h1 class="display auth-h"><span class="split-line"><span>Content de</span></span><span class="split-line"><span style="--d:.1s">vous revoir</span></span></h1>
          <p class="muted rv">Connectez-vous à votre espace commerçant.</p>
          ${need ? `<div class="alert alert-info rv">${icon("lock", 15)} ${need}</div>` : ""}
          <div class="alert alert-error" id="l-err" hidden></div>
          <form id="login-f" class="stack rv" novalidate>
            <div class="field"><label for="l-email">Email professionnel</label><input class="input" id="l-email" name="email" type="email" autocomplete="email" placeholder="vous@moncommerce.ma"><span class="err"></span></div>
            <div class="field"><div class="row between"><label for="l-pass">Mot de passe</label><button type="button" class="link" id="forgot">Mot de passe oublié ?</button></div>
              <div class="input-wrap"><input class="input" id="l-pass" name="pass" type="password" autocomplete="current-password" placeholder="••••••••"><button type="button" class="suffix" id="eye" aria-label="Afficher le mot de passe">${icon("eye", 18)}</button></div><span class="err"></span></div>
            <label class="row tiny"><input type="checkbox" checked style="accent-color:var(--orange)"> Rester connecté sur cet appareil</label>
            <button class="btn btn-orange btn-block btn-lg" id="l-go">Se connecter ${icon("arrow", 16, "ico-arrow")}</button>
          </form>
          <div class="or rv"><span>ou</span></div>
          <div class="oauth rv"><button class="btn btn-soft" data-oauth="Google">${icon("google", 16)} Continuer avec Google</button><button class="btn btn-soft" data-oauth="Apple">${icon("apple", 16)} Continuer avec Apple</button></div>
          <p class="center tiny muted rv">Pas encore de compte ? <a href="#/signup" class="link b">Créer un compte</a></p>
          <div class="demo-box rv"><p class="tiny b">${icon("sparkles", 13)} Comptes de démonstration</p><div class="row wrap">
            <button class="chip" data-demo="owner">Commerçant</button><button class="chip" data-demo="cashier">Employé caisse</button><button class="chip" data-demo="admin">Super admin</button></div>
            <p class="tiny muted" style="margin:8px 0 0">Remplit les identifiants fictifs. Aucune vraie authentification dans ce prototype.</p></div>
          <p class="tiny muted center legal-links">En vous connectant, vous acceptez nos <a href="#/legal/terms">conditions</a> et notre <a href="#/legal/privacy">politique de confidentialité</a>.</p>
        </div></main></div>`;
    },
    mount(root, p) {
      const f = root.querySelector("#login-f"), err = root.querySelector("#l-err"), btn = root.querySelector("#l-go");
      let fails = 0, lockedUntil = 0;
      const showErr = (m) => { err.innerHTML = icon("x", 15) + " " + m; err.hidden = false; err.classList.remove("shake"); void err.offsetWidth; err.classList.add("shake"); };
      root.querySelector("#eye").onclick = (e) => { const i = root.querySelector("#l-pass"), show = i.type === "password"; i.type = show ? "text" : "password"; e.currentTarget.innerHTML = icon(show ? "eyeOff" : "eye", 18); e.currentTarget.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe"); };
      root.querySelectorAll("[data-demo]").forEach((b) => (b.onclick = () => { const d = DEMO[b.dataset.demo]; root.querySelector("#l-email").value = d.email; root.querySelector("#l-pass").value = d.pass; root.querySelectorAll(".field").forEach((x) => x.classList.remove("invalid")); err.hidden = true; btn.focus(); }));
      const finish = (d) => {
        btn.classList.remove("loading"); btn.classList.add("btn-success"); btn.innerHTML = icon("check", 18) + " Connecté";
        Store.login(d.role, d.name, d.email);
        UI.toast("Bienvenue " + d.name.split(" ")[0], d.role === "admin" ? "Espace plateforme" : d.role === "cashier" ? "Ouverture de la caisse" : "Votre tableau de bord", "success");
        setTimeout(() => (location.hash = p.next && p.next !== "#/login" && d.role !== "cashier" ? p.next : d.go), 650);
      };
      f.addEventListener("submit", (e) => {
        e.preventDefault(); err.hidden = true;
        if (Date.now() < lockedUntil) return showErr(`Trop de tentatives. Réessayez dans ${Math.ceil((lockedUntil - Date.now()) / 1000)} s.`);
        if (!UI.validate(f, { email: (v) => (!v ? "L'email est obligatoire." : !UI.isEmail(v) ? "Format d'email invalide." : ""), pass: (v) => (!v ? "Le mot de passe est obligatoire." : v.length < 8 ? "8 caractères minimum." : "") })) return;
        btn.classList.add("loading");
        const email = f.email.value.trim().toLowerCase(), pass = f.pass.value;
        setTimeout(() => {
          const d = Object.values(DEMO).find((x) => x.email === email && x.pass === pass);
          if (!d) { btn.classList.remove("loading"); fails++; if (fails >= 5) { lockedUntil = Date.now() + 30000; fails = 0; return showErr("5 échecs : connexion bloquée 30 secondes (protection anti-force brute)."); } return showErr(`Email ou mot de passe incorrect. ${5 - fails} essai${5 - fails > 1 ? "s" : ""} restant${5 - fails > 1 ? "s" : ""}.`); }
          finish(d);
        }, 900);
      });
      root.querySelectorAll("[data-oauth]").forEach((b) => (b.onclick = () => {
        UI.modal({ title: "Connexion " + b.dataset.oauth, sub: "Simulation : aucun fournisseur OAuth n'est connecté à ce prototype.", body: `<div class="oauth-sim">${icon(b.dataset.oauth === "Google" ? "google" : "apple", 34)}<p>En production, une fenêtre ${b.dataset.oauth} demanderait votre autorisation, puis vous reviendriez connecté.</p></div>`, foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" data-go>Continuer en démo</button>`, onMount(m, c) { m.querySelector("[data-go]").onclick = () => { c(); finish(DEMO.owner); }; } });
      }));
      root.querySelector("#forgot").onclick = () => UI.modal({
        title: "Mot de passe oublié", sub: "Recevez un lien de réinitialisation valable 30 minutes.",
        body: `<form id="fg" novalidate class="stack"><div class="field"><label>Email du compte</label><input class="input" name="e" type="email" value="${esc(f.email.value)}" placeholder="vous@moncommerce.ma"><span class="err"></span></div></form><div class="alert alert-success" id="fg-ok" hidden>${icon("check", 15)} Si un compte existe pour cette adresse, un lien vient d'être envoyé (simulation — aucun email réel).</div>`,
        foot: `<button class="btn btn-soft" data-close>Fermer</button><button class="btn btn-orange" id="fg-go">Envoyer le lien</button>`,
        onMount(m) { m.querySelector("#fg-go").onclick = (e) => { if (!UI.validate(m.querySelector("#fg"), { e: (v) => (!UI.isEmail(v) ? "Entrez un email valide." : "") })) return; e.target.classList.add("loading"); setTimeout(() => { e.target.classList.remove("loading"); e.target.disabled = true; m.querySelector("#fg-ok").hidden = false; }, 900); }; },
      });
    },
  };

  /* =================== SIGNUP WIZARD =================== */
  const STEPS = ["name", "category", "program", "reward", "brand", "profile", "account", "verify", "done"];
  const SUGG = {
    cafe: [["Café offert", 60], ["Viennoiserie offerte", 90]], restaurant: [["Dessert offert", 80], ["Menu offert", 300]], barber: [["Coupe offerte", 10], ["Soin barbe offert", 6]],
    beauty: [["Pose semi offerte", 8], ["-30 % sur un soin", 200]], pharmacy: [["Trousse soin offerte", 150], ["-10 % parapharmacie", 100]], bakery: [["Baguette offerte", 40], ["Gâteau offert", 250]],
    retail: [["-15 % sur l'achat", 200], ["Cadeau surprise", 120]], other: [["Récompense offerte", 100], ["-10 % sur l'achat", 150]],
  };
  function draft() {
    const S = Store.get();
    if (!S.signup) S.signup = { step: 0, name: "", category: "", type: "points", earnPer: 10, goal: 10, reward: "", cost: 100, color: CONFIG.cardColors[0], logoImg: "", emoji: "★", city: "", address: "", phone: "", locations: 1, first: "", last: "", email: "", pass: "", terms: false, verified: false };
    return S.signup;
  }
  const catOf = (id) => CONFIG.categories.find((c) => c.id === id);
  function preview(d) {
    const stamps = d.type === "stamps";
    return walletCard({ name: d.name || "Votre commerce", logo: d.emoji, logoImg: d.logoImg, color: d.color, accent: "#FFB26B", points: stamps ? 0 : 40, toNext: Math.max(0, (d.cost || 100) - 40), stamps: stamps ? 3 : null, goal: stamps ? d.goal : null, reward: d.reward || "Récompense", since: "aujourd'hui", code: "H-NEW001", img: d.category || null, unit: stamps ? "TAMPONS" : "POINTS" }, { qrSize: 70, cls: "wc-preview" });
  }

  function stepHTML(d) {
    const s = STEPS[d.step];
    const T = (a, b) => `<h1 class="display auth-h"><span class="split-line"><span>${a}</span></span>${b ? `<span class="split-line"><span style="--d:.1s">${b}</span></span>` : ""}</h1>`;
    if (s === "name") return `${T("Le nom de", "votre commerce")}<p class="muted">Il apparaîtra sur la carte de vos clients.</p>
      <div class="field"><input class="input input-xl" name="name" value="${esc(d.name)}" placeholder="Ex : Café Zellige" maxlength="32" autocomplete="organization"><span class="err"></span></div>`;
    if (s === "category") return `${T("Votre", "activité")}<p class="muted">On adapte les récompenses suggérées et les textes.</p>
      <div class="cat-grid">${CONFIG.categories.map((c) => `<button type="button" class="cat ${d.category === c.id ? "on" : ""}" data-cat="${c.id}"><span>${c.emoji}</span>${c.label}</button>`).join("")}</div><p class="err-line" id="cat-err" hidden>Choisissez votre activité.</p>`;
    if (s === "program") return `${T("Points ou", "tampons ?")}<p class="muted">Vous pourrez changer plus tard.</p>
      <div class="choice2"><button type="button" class="choice ${d.type === "points" ? "on" : ""}" data-type="points"><b>${icon("star", 18)} Points</b><span>Le client cumule selon le montant dépensé. Idéal si les paniers varient.</span></button>
      <button type="button" class="choice ${d.type === "stamps" ? "on" : ""}" data-type="stamps"><b>${icon("check", 18)} Tampons</b><span>Un tampon par passage, la récompense au bout. Parfait pour café, barbier, snack.</span></button></div>
      <div class="rule-box">${d.type === "points"
        ? `<div class="row between"><label class="label" for="earn">1 point tous les</label><b class="o" id="earn-v">${d.earnPer} DH</b></div><input type="range" id="earn" min="5" max="50" step="5" value="${d.earnPer}"><p class="tiny muted" id="earn-ex">Un achat de 100 DH = ${Math.floor(100 / d.earnPer)} points.</p>`
        : `<div class="row between"><label class="label" for="goal">Tampons pour la récompense</label><b class="o" id="goal-v">${d.goal}</b></div><input type="range" id="goal" min="5" max="15" step="1" value="${d.goal}"><p class="tiny muted">Achat minimum pour un tampon : 20 DH (modifiable).</p>`}</div>`;
    if (s === "reward") {
      const sg = SUGG[d.category] || SUGG.other, unit = d.type === "stamps" ? "tampons" : "points";
      return `${T("Votre première", "récompense")}<p class="muted">Ce que vos clients gagnent. Vous en ajouterez d'autres ensuite.</p>
      <div class="row wrap sugg">${sg.map(([t, c]) => `<button type="button" class="chip chip-orange" data-sg="${esc(t)}|${d.type === "stamps" ? d.goal : c}">${esc(t)}</button>`).join("")}</div>
      <div class="field"><label>Récompense</label><input class="input" name="reward" value="${esc(d.reward)}" placeholder="Ex : Café offert" maxlength="40"><span class="err"></span></div>
      <div class="field"><label>Coût en ${unit}</label><input class="input" name="cost" type="number" min="1" value="${d.type === "stamps" ? d.goal : d.cost}" ${d.type === "stamps" ? "readonly" : ""}><span class="hint">${d.type === "stamps" ? "Égal au nombre de tampons choisi à l'étape précédente." : `≈ ${num((d.cost || 0) * d.earnPer)} DH d'achats pour l'obtenir.`}</span><span class="err"></span></div>`;
    }
    if (s === "brand") return `${T("À vos", "couleurs")}<p class="muted">Logo et couleur de la carte.</p>
      <label class="upload" id="up"><input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden id="logo-in">${d.logoImg ? `<img src="${d.logoImg}" alt="Logo">` : `<span class="up-ico">${icon("upload", 20)}</span>`}<div><b>${d.logoImg ? "Changer le logo" : "Importer votre logo"}</b><span class="tiny muted">PNG, JPG, SVG ou WEBP · 2 Mo max · carré de préférence</span></div>${d.logoImg ? `<button type="button" class="link tiny" id="rm-logo">Retirer</button>` : ""}</label>
      <p class="err-line" id="up-err" hidden></p>
      <p class="label" style="margin:18px 0 8px">Couleur de la carte</p><div class="swatches">${CONFIG.cardColors.map((c) => `<button type="button" style="background:${c}" class="${d.color === c ? "on" : ""}" data-color="${c}" aria-label="Couleur ${c}"></button>`).join("")}<label class="sw-custom" title="Couleur personnalisée"><input type="color" value="${d.color}" id="sw-c">${icon("palette", 14)}</label></div>`;
    if (s === "profile") return `${T("Votre", "établissement")}<p class="muted">Pour la fiche publique et la notification à proximité.</p>
      <div class="grid2"><div class="field"><label>Ville</label><select class="select" name="city"><option value="">Choisir…</option>${["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Meknès", "Oujda", "Kénitra", "Tétouan", "Autre"].map((c) => `<option ${d.city === c ? "selected" : ""}>${c}</option>`).join("")}</select><span class="err"></span></div>
      <div class="field"><label>Téléphone</label><input class="input" name="phone" inputmode="tel" value="${esc(d.phone)}" placeholder="05 22 00 00 00"><span class="err"></span></div></div>
      <div class="field"><label>Adresse du premier point de vente</label><input class="input" name="address" value="${esc(d.address)}" placeholder="N°, rue, quartier"><span class="err"></span></div>
      <div class="field"><label>Pays / devise</label><input class="input" value="Maroc · MAD (dirham)" readonly></div>
      <div class="row between loc-row"><span class="label">Nombre de points de vente</span><div class="stepper sm"><button type="button" data-l="-1">${icon("minus", 14)}</button><output>${d.locations}</output><button type="button" data-l="1">${icon("plus", 14)}</button></div></div>`;
    if (s === "account") return `${T("Créez votre", "accès")}<p class="muted">Vous serez le propriétaire du compte.</p>
      <div class="grid2"><div class="field"><label>Prénom</label><input class="input" name="first" value="${esc(d.first)}" autocomplete="given-name"><span class="err"></span></div><div class="field"><label>Nom</label><input class="input" name="last" value="${esc(d.last)}" autocomplete="family-name"><span class="err"></span></div></div>
      <div class="field"><label>Email professionnel</label><input class="input" name="email" type="email" value="${esc(d.email)}" autocomplete="email" placeholder="vous@moncommerce.ma"><span class="err"></span></div>
      <div class="field"><label>Mot de passe</label><div class="input-wrap"><input class="input" name="pass" type="password" autocomplete="new-password" value="${esc(d.pass)}" placeholder="8 caractères minimum"><button type="button" class="suffix" id="eye">${icon("eye", 18)}</button></div><div class="strength"><i></i><i></i><i></i><i></i></div><span class="hint" id="st-l">Utilisez lettres, chiffres et un symbole.</span><span class="err"></span></div>
      <label class="field row tiny terms"><input type="checkbox" name="terms" ${d.terms ? "checked" : ""} style="accent-color:var(--orange)"> J'accepte les <a href="#/legal/terms" target="_blank">conditions générales</a> et la <a href="#/legal/privacy" target="_blank">politique de confidentialité</a>.<span class="err"></span></label>`;
    if (s === "verify") return `${T("Vérifiez", "votre email")}<p class="muted">Code à 6 chiffres envoyé à <b>${esc(d.email)}</b>.</p>
      <div class="otp" id="otp">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="Chiffre ${i + 1}">`).join("")}</div>
      <p class="err-line" id="otp-err" hidden></p>
      <div class="alert alert-info">${icon("sparkles", 15)} Démo : le code est <b class="mono">246810</b>. Aucun email réel n'est envoyé.</div>
      <p class="tiny muted">Pas reçu ? <button type="button" class="link" id="resend">Renvoyer le code</button> <span id="cd"></span></p>`;
    return `<div class="done"><div class="done-badge">${icon("check", 34)}</div>${T("Votre carte", "est prête !")}
      <p class="muted">${esc(d.name)} est en ligne. Voici comment la tester tout de suite :</p>
      <div class="done-actions"><a class="btn btn-orange btn-block" href="#/app">${icon("chart", 16)} Ouvrir mon tableau de bord</a><a class="btn btn-soft btn-block" href="#/pos">${icon("scan", 16)} Tester la caisse</a><a class="btn btn-soft btn-block" href="#/c/${SEED.customers[0].code}">${icon("wallet", 16)} Voir une carte client</a></div></div>`;
  }

  Pages.signup = {
    title: "Créer mon espace — " + CONFIG.brand.name,
    render(p) {
      const d = draft();
      if (p.name && !d.name) d.name = p.name.slice(0, 32);
      return `<div class="auth">${brandPanel("signup")}<main class="auth-main"><div class="auth-box wide">
        <div class="wiz-top"><button class="icon-btn" id="w-back" aria-label="Étape précédente">${icon("arrowL", 16)}</button><div class="dashes" aria-label="Progression">${STEPS.map((_, i) => `<i class="${i < d.step ? "done" : i === d.step ? "cur" : ""}"></i>`).join("")}</div><span class="tiny muted" id="w-count">Étape ${Math.min(d.step + 1, STEPS.length)} / ${STEPS.length}</span></div>
        <form id="wiz" novalidate><div class="wiz-step" id="w-body"></div>
        <button class="btn btn-orange btn-block btn-lg" id="w-next">Continuer ${icon("arrow", 16, "ico-arrow")}</button></form>
        <div class="wiz-prev" id="w-prev"></div>
        <p class="center tiny muted" style="margin-top:18px">Déjà un espace ? <a class="link b" href="#/login">Se connecter</a><br>Vous préférez qu'on le fasse pour vous ? <button class="link b" id="callme">On vous rappelle</button></p>
      </div></main></div>`;
    },
    mount(root) {
      const d = draft(), body = root.querySelector("#w-body"), next = root.querySelector("#w-next"), prev = root.querySelector("#w-prev");
      const save = () => Store.save();
      const showPrev = () => { const s = STEPS[d.step]; prev.innerHTML = ["name", "category", "program", "reward", "brand"].includes(s) ? `<p class="tiny b muted center">Aperçu en direct</p>${preview(d)}` : ""; if (prev.innerHTML) UI.tilt(prev.querySelector(".wcard"), 12); };
      const refreshPrev = () => { const w = prev.querySelector(".wcard"); if (w) { w.outerHTML = preview(d); UI.tilt(prev.querySelector(".wcard"), 12); } };
      function paint(dir = 1) {
        body.innerHTML = stepHTML(d); body.classList.remove("in-l", "in-r"); void body.offsetWidth; body.classList.add(dir > 0 ? "in-r" : "in-l");
        body.querySelectorAll(".split-line").forEach((x) => requestAnimationFrame(() => x.classList.add("in")));
        root.querySelectorAll(".dashes i").forEach((x, i) => (x.className = i < d.step ? "done" : i === d.step ? "cur" : ""));
        root.querySelector("#w-count").textContent = `Étape ${d.step + 1} / ${STEPS.length}`;
        root.querySelector("#w-back").style.visibility = d.step > 0 && STEPS[d.step] !== "done" ? "visible" : "hidden";
        next.style.display = STEPS[d.step] === "done" ? "none" : "";
        next.innerHTML = STEPS[d.step] === "account" ? `Créer mon compte ${icon("arrow", 16, "ico-arrow")}` : STEPS[d.step] === "verify" ? `Vérifier ${icon("check", 16)}` : `Continuer ${icon("arrow", 16, "ico-arrow")}`;
        showPrev(); wire();
        const f = body.querySelector("input:not([type=checkbox]):not([type=file])"); f && STEPS[d.step] !== "verify" && setTimeout(() => f.focus(), 250);
        if (STEPS[d.step] === "done") UI.confetti(120);
      }
      function wire() {
        const s = STEPS[d.step], q = (x) => body.querySelector(x);
        if (s === "name") q("[name=name]").addEventListener("input", (e) => { d.name = e.target.value; refreshPrev(); save(); });
        if (s === "category") body.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { d.category = b.dataset.cat; d.emoji = catOf(d.category).emoji; body.querySelectorAll("[data-cat]").forEach((x) => x.classList.toggle("on", x === b)); q("#cat-err").hidden = true; refreshPrev(); save(); }));
        if (s === "program") {
          body.querySelectorAll("[data-type]").forEach((b) => (b.onclick = () => { d.type = b.dataset.type; if (d.type === "stamps") d.cost = d.goal; save(); paint(0); }));
          const e = q("#earn"); if (e) { UI.rangeFill(e); e.oninput = () => { d.earnPer = +e.value; UI.rangeFill(e); q("#earn-v").textContent = d.earnPer + " DH"; q("#earn-ex").textContent = `Un achat de 100 DH = ${Math.floor(100 / d.earnPer)} points.`; save(); }; }
          const g = q("#goal"); if (g) { UI.rangeFill(g); g.oninput = () => { d.goal = d.cost = +g.value; UI.rangeFill(g); q("#goal-v").textContent = d.goal; refreshPrev(); save(); }; }
        }
        if (s === "reward") {
          body.querySelectorAll("[data-sg]").forEach((b) => (b.onclick = () => { const [t, c] = b.dataset.sg.split("|"); d.reward = t; d.cost = +c; q("[name=reward]").value = t; q("[name=cost]").value = c; refreshPrev(); save(); }));
          q("[name=reward]").oninput = (e) => { d.reward = e.target.value; refreshPrev(); save(); };
          q("[name=cost]").oninput = (e) => { d.cost = +e.target.value; const h = q(".hint"); if (d.type === "points") h.textContent = `≈ ${num(d.cost * d.earnPer)} DH d'achats pour l'obtenir.`; refreshPrev(); save(); };
        }
        if (s === "brand") {
          body.querySelectorAll("[data-color]").forEach((b) => (b.onclick = () => { d.color = b.dataset.color; body.querySelectorAll("[data-color]").forEach((x) => x.classList.toggle("on", x === b)); refreshPrev(); save(); }));
          q("#sw-c").oninput = (e) => { d.color = e.target.value; body.querySelectorAll("[data-color]").forEach((x) => x.classList.remove("on")); refreshPrev(); save(); };
          q("#logo-in").onchange = (e) => {
            const file = e.target.files[0], er = q("#up-err"); if (!file) return;
            if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) { er.textContent = "Format non accepté. Utilisez PNG, JPG, SVG ou WEBP."; er.hidden = false; return; }
            if (file.size > 2 * 1024 * 1024) { er.textContent = `Fichier trop lourd (${(file.size / 1048576).toFixed(1)} Mo). Maximum 2 Mo.`; er.hidden = false; return; }
            const r = new FileReader(); r.onload = () => { d.logoImg = r.result; save(); paint(0); UI.toast("Logo importé", "Il reste sur cet appareil (prototype).", "success"); }; r.readAsDataURL(file);
          };
          const rm = q("#rm-logo"); rm && (rm.onclick = (e) => { e.preventDefault(); d.logoImg = ""; save(); paint(0); });
        }
        if (s === "profile") body.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { d.locations = Math.max(1, Math.min(20, d.locations + +b.dataset.l)); body.querySelector(".stepper output").textContent = d.locations; save(); }));
        if (s === "account") {
          const pw = q("[name=pass]"), bars = body.querySelectorAll(".strength i"), lab = q("#st-l");
          const score = (v) => [v.length >= 8, /[A-Z]/.test(v) && /[a-z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
          const upd = () => { const sc = score(pw.value); bars.forEach((b, i) => (b.className = i < sc ? "s" + sc : "")); lab.textContent = ["Utilisez lettres, chiffres et un symbole.", "Faible", "Moyen", "Bon", "Excellent"][pw.value ? sc : 0]; };
          pw.oninput = upd; upd();
          q("#eye").onclick = (e) => { const show = pw.type === "password"; pw.type = show ? "text" : "password"; e.currentTarget.innerHTML = icon(show ? "eyeOff" : "eye", 18); };
        }
        if (s === "verify") {
          const ins = [...body.querySelectorAll(".otp input")];
          ins.forEach((inp, i) => {
            inp.oninput = () => { inp.value = inp.value.replace(/\D/g, "").slice(-1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every((x) => x.value)) next.click(); };
            inp.onkeydown = (e) => { if (e.key === "Backspace" && !inp.value && ins[i - 1]) ins[i - 1].focus(); };
            inp.onpaste = (e) => { const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6); if (t.length) { e.preventDefault(); t.split("").forEach((c, j) => ins[j] && (ins[j].value = c)); ins[Math.min(5, t.length - 1)].focus(); } };
          });
          setTimeout(() => ins[0].focus(), 200);
          let cd = 30; const cdEl = q("#cd"), rs = q("#resend"); rs.disabled = true;
          const iv = setInterval(() => { cd--; cdEl.textContent = cd > 0 ? `(dans ${cd} s)` : ""; if (cd <= 0) { rs.disabled = false; clearInterval(iv); } }, 1000);
          rs.onclick = () => { UI.toast("Nouveau code envoyé (simulation)", "Le code de démo reste 246810."); rs.disabled = true; cd = 30; };
        }
      }
      function check() {
        const s = STEPS[d.step], f = root.querySelector("#wiz");
        if (s === "name") return UI.validate(f, { name: (v) => (v.length < 2 ? "Le nom doit contenir au moins 2 caractères." : "") });
        if (s === "category") { if (!d.category) { body.querySelector("#cat-err").hidden = false; return false; } return true; }
        if (s === "reward") return UI.validate(f, { reward: (v) => (v.length < 3 ? "Décrivez la récompense (3 caractères min.)." : ""), cost: (v) => (!(+v > 0) ? "Indiquez un coût supérieur à 0." : +v > 5000 ? "Coût trop élevé : vos clients risquent de décrocher." : "") });
        if (s === "profile") { const ok = UI.validate(f, { city: (v) => (!v ? "Choisissez une ville." : ""), phone: (v) => (v.replace(/\D/g, "").length < 9 ? "Numéro incomplet." : ""), address: (v) => (v.length < 5 ? "Adresse trop courte." : "") }); if (ok) { d.city = f.city.value; d.phone = f.phone.value; d.address = f.address.value; } return ok; }
        if (s === "account") {
          const ok = UI.validate(f, { first: (v) => (v.length < 2 ? "Prénom requis." : ""), last: (v) => (v.length < 2 ? "Nom requis." : ""), email: (v) => (!UI.isEmail(v) ? "Email invalide." : /@(habitu)\./.test(v) ? "Cette adresse est déjà utilisée par un autre compte." : ""), pass: (v) => (v.length < 8 ? "8 caractères minimum." : !/\d/.test(v) ? "Ajoutez au moins un chiffre." : ""), terms: (v, el) => (!el.checked ? "Vous devez accepter les conditions." : "") });
          if (ok) Object.assign(d, { first: f.first.value.trim(), last: f.last.value.trim(), email: f.email.value.trim(), pass: f.pass.value, terms: true });
          return ok;
        }
        if (s === "verify") {
          const code = [...body.querySelectorAll(".otp input")].map((x) => x.value).join(""), er = body.querySelector("#otp-err");
          if (code !== "246810") { er.textContent = code.length < 6 ? "Saisissez les 6 chiffres." : "Code incorrect. Vérifiez l'email reçu."; er.hidden = false; body.querySelector(".otp").classList.remove("shake"); void body.offsetWidth; body.querySelector(".otp").classList.add("shake"); return false; }
          return true;
        }
        return true;
      }
      function commit() {
        // the newly created business becomes the demo tenant
        Store.update((S) => {
          Object.assign(S.business, { name: d.name, category: d.category, color: d.color, logo: d.emoji, logoImg: d.logoImg, city: d.city, address: d.address, phone: d.phone, email: d.email, owner: d.first + " " + d.last });
          S.business.plan = { status: "free", period: "monthly", locations: d.locations, renews: null, emailPack: "" };
          Object.assign(S.program, { type: d.type, earnPer: d.earnPer, stampsGoal: d.goal });
          const r0 = S.rewards[0]; Object.assign(r0, { title: d.reward, cost: d.type === "stamps" ? d.goal : d.cost, emoji: d.emoji, active: true });
          S.staff[0].name = d.first + " " + d.last; S.staff[0].email = d.email; S.staff[0].avatar = UI.initials(d.first + " " + d.last);
          S.locations[0].address = d.address || S.locations[0].address;
          S.session = { role: "owner", name: d.first + " " + d.last, email: d.email, at: Date.now() };
        });
      }
      root.querySelector("#wiz").addEventListener("submit", (e) => {
        e.preventDefault(); if (!check()) return;
        const s = STEPS[d.step];
        const go = () => { d.step = Math.min(STEPS.length - 1, d.step + 1); save(); paint(1); };
        if (s === "account" || s === "verify") { next.classList.add("loading"); setTimeout(() => { next.classList.remove("loading"); if (s === "verify") { commit(); d.verified = true; } go(); if (s === "account") UI.toast("Compte créé", "Vérifiez votre email pour activer l'espace.", "success"); }, 1100); }
        else go();
      });
      root.querySelector("#w-back").onclick = () => { if (d.step > 0) { d.step--; save(); paint(-1); } };
      root.querySelector("#callme").onclick = () => SiteModals.demoModal();
      paint(1);
      return () => { if (STEPS[d.step] === "done") { Store.get().signup = null; Store.save(); } };
    },
  };
})();
