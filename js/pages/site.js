/* ============================================================
   Public marketing website (route "#/")
   ============================================================ */
window.Pages = window.Pages || {};
(function () {
  const { icon, esc, num, walletCard, logo, qr } = UI;
  const B = () => CONFIG.brand.name;

  // Smooth, static section edges (one soft curve, full width — no sliding, so no gaps can appear).
  // flip = edge at the top of a section, filled with the colour of the section above.
  const wave = (fill, flip = false, cls = "") => `<div class="wave ${flip ? "wave-flip" : ""} ${cls}" aria-hidden="true"><svg viewBox="0 0 1440 80" preserveAspectRatio="none">${flip
    ? `<path fill="${fill}" d="M0 0H1440V18C1180 18 980 58 720 58S260 18 0 18Z"/>`
    : `<path fill="${fill}" d="M0 80V44C260 44 460 6 720 6S1180 44 1440 44V80Z"/>`}</svg></div>`;

  const langSwitch = (cls = "") => { const cur = window.I18N ? I18N.lang : "fr"; return `<div class="lang ${cls}" role="group" aria-label="Langue">${[["fr", "FR"], ["ar", "AR"], ["en", "EN"]].map(([k, l]) => `<button class="${k === cur ? "on" : ""}" data-lang="${k}" lang="${k}" aria-pressed="${k === cur}">${l}</button>`).join("")}</div>`; };
  function nav() {
    return `<header class="nav" id="nav">
      <div class="nav-pill">
        <a href="#/" class="nav-logo" aria-label="${B()} — accueil">${logo()}</a>
        <nav class="nav-links" aria-label="Navigation principale">
          <a href="#/" data-scroll="fonctionnalites">Fonctionnalités</a>
          <a href="#/" data-scroll="etapes">Comment ça marche</a>
          <a href="#/" data-scroll="tarifs">Tarifs</a>
          <a href="#/cartes">Exemples de cartes</a>
        </nav>
        ${langSwitch()}
        <a href="#/login" class="nav-login">Connexion</a>
        <a href="#/signup" class="btn btn-ink btn-sm nav-cta" data-magnetic>Commencer</a>
        <button class="nav-burger" aria-label="Ouvrir le menu" aria-expanded="false">${icon("menu", 20)}</button>
      </div>
      <div class="nav-sheet" hidden>
        <a href="#/" data-scroll="fonctionnalites">Fonctionnalités</a>
        <a href="#/" data-scroll="etapes">Comment ça marche</a>
        <a href="#/" data-scroll="tarifs">Tarifs</a>
        <a href="#/cartes">Exemples de cartes</a>
        <a href="#/login">Connexion</a>
        <a href="#/signup" class="btn btn-orange btn-block">Créer ma carte ${icon("arrow", 16, "ico-arrow")}</a>
        ${langSwitch("lang-sheet")}
      </div>
    </header>`;
  }

  function hero() {
    const S = SEED.showcase;
    return `<section class="hero" id="top">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="container hero-center">
          <span class="sticker sticker-ink hero-tag rv" style="--rot:-3deg">Zéro appli à télécharger — carte prête en 10 secondes</span>
          <h1 class="display hero-h1">
            <span class="split-line"><span style="--d:.05s">Vos clients deviennent</span></span>
            <span class="split-line"><span style="--d:.2s" class="hl">des habitués</span></span>
          </h1>
          <p class="hero-sub rv" style="--d:.45s">La carte de fidélité qui vit dans leur téléphone. Pas dans leur tiroir.</p>
          <form class="hero-form rv" style="--d:.55s" id="hero-form">
            <label class="sr-only" for="hero-name">Nom de votre commerce</label>
            <input class="input hero-input" id="hero-name" name="name" placeholder="Nom de votre commerce" autocomplete="organization" maxlength="40">
            <button class="btn btn-ink btn-lg" data-magnetic>Créer ma carte ${icon("arrow", 18, "ico-arrow")}</button>
            <button type="button" class="btn btn-lg hero-demo" data-demo>Réserver une démo</button>
          </form>
          <a class="hero-try rv" style="--d:.62s" href="#/j/${Store.slug()}?src=demo">${icon("phone", 15)} <span>Essayer la carte comme un client</span> ${icon("arrow", 14)}</a>
          <p class="hero-p rv" style="--d:.7s">${B()} est la plateforme de fidélité digitale pensée pour les commerces marocains. Vos clients ajoutent leur carte à Apple Wallet ou Google Wallet d'un simple tap. Vous scannez au comptoir, ils cumulent, ils reviennent.</p>
          <ul class="hero-proof rv" style="--d:.78s"><li>${icon("check", 15)} Gratuit jusqu'à ${CONFIG.pricing.freeCustomers} clients</li><li>${icon("check", 15)} Sans carte bancaire</li><li>${icon("check", 15)} Prêt en 2 minutes</li></ul>
        <div class="hero-art" id="hero-art">
          <div class="fan">
            <div class="fan-card fan-1">${walletCard(S[0], { noQr: true })}</div>
            <div class="fan-card fan-3">${walletCard(S[1], { noQr: true })}</div>
            <div class="fan-card fan-2" id="fan-main">${walletCard(S[2], { qrSize: 96 })}</div>
            <span class="sticker sticker-white st-apple" style="--rot:8deg">${icon("apple", 14)} Apple Wallet</span>
            <span class="sticker st-google" style="--rot:-6deg">${icon("google", 13)} Google Wallet</span>
            <span class="sticker st-scan" style="--rot:-8deg">Scan au comptoir</span>
            <div class="notif" id="hero-notif" aria-live="off"><span class="n-ico">RN</span><div><b>Studio Rosa Nails</b><span>+12 pts — plus que 18 avant votre pose offerte</span></div><small>maintenant</small></div>
          </div>
          <div class="hero-note"><span class="hand">Et pourquoi pas la vôtre ?</span>
            <svg width="90" height="60" viewBox="0 0 90 60" class="scribble" aria-hidden="true"><path d="M85 8 C 60 4, 30 14, 22 44 M22 44 L 12 32 M22 44 L 34 36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" pathLength="1"/></svg></div>
        </div>
      </div>
      ${wave("#EFEAE4", false, "wave-anim")}
    </section>`;
  }

  function intro() {
    const p = CONFIG.pricing;
    return `<section class="intro">
      <a href="#/" data-scroll="tarifs" class="promo rv"><span class="promo-tag">${icon("bolt", 14)} ${esc(p.promo.label)}</span><span>${esc(p.promo.text)}</span>${icon("arrow", 16, "ico-arrow")}</a>
      <div class="container intro-inner">
        <span class="sticker float-st fs-1" data-depth="18" style="--rot:-8deg">Cartes wallet</span>
        <span class="sticker float-st fs-2" data-depth="-14" style="--rot:5deg">Récompenses</span>
        <span class="sticker sticker-orange float-st fs-3" data-depth="22" style="--rot:7deg">Scan en caisse</span>
        <span class="sticker float-st fs-4" data-depth="-20" style="--rot:-5deg">Relances auto</span>
        <span class="hand kicker rv">Des clients, vous en avez.</span>
        <h2 class="display h2 big rv-group"><span class="split-line"><span>Nous avons construit</span></span><span class="split-line"><span style="--d:.12s">la machine à les faire revenir</span></span></h2>
        <a href="#/" data-scroll="etapes" class="btn btn-orange rv" style="--d:.2s" data-magnetic>Voir comment ça marche ${icon("arrow", 16, "ico-arrow")}</a>
      </div>
      <div class="tape-wrap" aria-hidden="true">
        <div class="tape tape-a"><div class="tape-track">${Array(2).fill(["Apple Wallet", "Google Wallet", "Scan QR", "Plaque NFC", "Tampons", "Points", "Parrainage", "Avis Google", "Relances auto", "Hors-ligne", "IA " + CONFIG.brand.ai].map((t) => `<span>${t}</span><i>✦</i>`).join("")).join("")}</div></div>
        <div class="tape tape-b"><div class="tape-track rev">${Array(2).fill(["Restaurants", "Cafés", "Barbiers", "Instituts", "Pharmacies", "Boulangeries", "Boutiques", "Salles de sport"].map((t) => `<span>${t}</span><i>●</i>`).join("")).join("")}</div></div>
      </div>
    </section>`;
  }

  function problem() {
    const without = ["La même promo pour tout le monde, même pour vos fidèles de toujours", "Un client vient une fois… et on ne le revoit plus", "Impossible de savoir qui revient, ni à quelle fréquence", "Vos meilleurs clients s'en vont sans que vous le sachiez"];
    const withH = ["Vos fidèles sont reconnus, récompensés, chouchoutés", "Les relances partent toutes seules, au bon moment", "Chaque visite est comptée : vous voyez qui revient", "Chaque passage rapproche d'une récompense"];
    return `<section class="sec problem">
      <div class="container">
        <div class="sec-head center"><h2 class="display h2 rv-group"><span class="split-line"><span>On connaît la galère.</span></span></h2><p class="hand sub-hand rv">C'est exactement pour ce moment-là qu'${B()} existe.</p></div>
        <div class="vs">
          <div class="vs-card vs-without rv rv-left"><p class="hand vs-k">Sans ${B()}</p><ul>${without.map((t, i) => `<li class="rv" style="--d:${.1 + i * .08}s"><span class="vs-x">${icon("x", 12)}</span>${t}</li>`).join("")}</ul></div>
          <div class="vs-arrow rv rv-scale" aria-hidden="true">${icon("arrow", 26)}</div>
          <div class="vs-card vs-with rv rv-right"><p class="hand vs-k">Avec ${B()}</p><ul>${withH.map((t, i) => `<li class="rv" style="--d:${.25 + i * .08}s"><span class="vs-ok">${icon("check", 12)}</span>${t}</li>`).join("")}</ul></div>
        </div>
      </div>
    </section>`;
  }

  function calc() {
    const sl = (id, label, min, max, step, val, suf) => `<div class="sl"><div class="row between"><label for="c-${id}">${label}</label><b class="sl-v" id="v-${id}">${num(val)}${suf}</b></div><input type="range" id="c-${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-suf="${suf}"></div>`;
    return `<section class="sec calc" id="calcul">
      <div class="container">
        <div class="sec-head center"><span class="hand kicker rv">Faites le calcul</span><h2 class="display h2 rv-group"><span class="split-line"><span>Combien ${B()}</span></span><span class="split-line"><span style="--d:.1s">peut vous rapporter ?</span></span></h2><p class="muted rv">Vos chiffres, notre estimation. Bougez les curseurs, comparez, décidez.</p></div>
        <div class="calc-grid">
          <div class="calc-in rv rv-left">
            <h3>Votre activité</h3><p class="muted tiny">Ajustez selon votre réalité.</p>
            ${sl("cl", "Clients par jour", 5, 400, 5, 50, "")}
            ${sl("pa", "Panier moyen", 10, 600, 5, 70, " DH")}
            ${sl("jo", "Jours d'ouverture / mois", 10, 31, 1, 26, "")}
            ${sl("ga", "Hausse de fréquentation visée", 1, 30, 1, 10, " %")}
            <p class="tiny muted calc-note">En moyenne, un programme de fidélité fait progresser le chiffre d'affaires de 5 à 20 %. Restez prudent : c'est vous qui fixez l'hypothèse.</p>
          </div>
          <div class="calc-out rv rv-right">
            <span class="chip chip-orange calc-chip">${icon("trend", 14)} Estimation</span>
            <p class="co-l">Chiffre d'affaires en plus</p>
            <p class="co-big"><span id="o-ca">9 100</span> DH <small>/ mois</small></p>
            <div class="co-bars"><div><i style="--w:100%"></i><span>Aujourd'hui</span></div><div><i id="o-bar" style="--w:110%"></i><span>Avec ${B()}</span></div></div>
            <div class="co-row"><span>Abonnement ${B()}</span><b>${num(CONFIG.pricing.monthlyPerLocation)} DH / mois</b></div>
            <div class="co-row"><span>Gain net</span><b class="o" id="o-net">+8 703 DH</b></div>
            <div class="co-row"><span>Retour sur investissement</span><b class="o" id="o-roi">×23</b></div>
            <div class="co-year"><span>Sur 12 mois, ça fait</span><b id="o-year">+104 436 DH</b></div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function forYou() {
    return `<section class="band-orange">
      ${wave("#F85B04", true)}
      <div class="container band-inner">
        <h2 class="display h2 white center rv-group"><span class="split-line"><span>${B()} est fait pour vous si…</span></span></h2>
        <div class="fy-grid">
          <div class="fy rv"><span class="fy-n">01</span><h3>vous voulez revoir vos clients, encore et encore</h3><p>Chaque passage devient une habitude. Vos clients repartent avec une bonne raison de revenir — et ils reviennent.</p></div>
          <div class="fy rv" style="--d:.12s"><span class="fy-n">02</span><h3>vous voulez piloter, pas deviner</h3><p>Qui revient, tous les combien, quelle récompense marche le mieux : vous décidez sur des chiffres, pas sur une impression.</p></div>
          <div class="fy rv" style="--d:.24s"><span class="fy-n">03</span><h3>vous n'avez pas le temps de tout gérer</h3><p>Bienvenue, anniversaires, relances : tout part automatiquement. Vous, vous servez vos clients.</p></div>
        </div>
      </div>
      ${wave("#EFEAE4", false)}
    </section>`;
  }

  function features() {
    const cols = [
      { k: "Une carte qu'ils gardent", t: "Pour vos clients", items: [
        ["wallet", "La carte dans le wallet", "Apple Wallet et Google Wallet. Un tap pour l'ajouter, aucune appli à télécharger."],
        ["gift", "Un vrai menu de récompenses", "Plusieurs paliers, chacun à son prix en points ou en tampons. Le client choisit ou vise plus haut."],
        ["palette", "À votre image", "Logo, couleurs, photo, récompenses : la carte ressemble à votre enseigne, pas à la nôtre."],
        ["pin", "Rappel à proximité", "Votre client passe près de la boutique : sa carte remonte sur l'écran verrouillé, avec votre message."],
        ["share", "Une page à partager", "Vos récompenses sur une page publique, prête pour une story Instagram ou un message WhatsApp."]] },
      { k: "Rien ne ralentit", t: "Au comptoir", items: [
        ["scan", "Scan en un geste", "Le serveur vise le QR du client, ajoute un tampon ou des points. C'est fait."],
        ["wifiOff", "Même sans internet", "Le wifi lâche en plein rush ? La caisse continue et tout se synchronise au retour du réseau."],
        ["lock", "Accès employés", "Chaque employé a son code, limité à l'encaissement. Pas de chiffres, pas de fichier client. Révocable en un clic."],
        ["school", "Équipe formée", "On forme vos employés : le geste en caisse, la phrase à dire au client. Inclus dans l'abonnement."],
        ["chart", "Tableau de bord en direct", "Clients, passages, récompenses : tout se suit en temps réel, depuis votre téléphone."]] },
      { k: "Sans y penser", t: "Pour qu'ils reviennent", items: [
        ["bolt", "Relances automatiques", "Un client ne revient plus ? Il reçoit un petit mot. Récompense proche ? Il est prévenu."],
        ["mail", "Notifications & emails", "Messages sur l'écran verrouillé, iPhone comme Android. Emails à votre nom : bienvenue, anniversaire, récompense."],
        ["users", "Parrainage", "Vos clients invitent leurs amis et chacun gagne un bonus. Vos fidèles recrutent pour vous."],
        ["star", "Invitation à laisser un avis", "Un lien vers votre fiche Google, au bon moment. Sans récompense, comme l'exigent les règles de Google."],
        ["sparkles", CONFIG.brand.ai + ", votre conseiller IA", "Chaque semaine, il lit vos chiffres et vous dit quoi faire : qui relancer, quelle récompense ajuster, quand envoyer."]] },
    ];
    return `<section class="sec feats" id="fonctionnalites">
      <div class="container">
        <div class="sec-head center"><span class="hand kicker rv">Tout-en-un</span><h2 class="display h2 rv-group"><span class="split-line"><span>Tout ce qu'il faut</span></span><span class="split-line"><span style="--d:.1s">pour garder vos clients</span></span></h2></div>
        <div class="feat-grid">${cols.map((c, ci) => `<article class="feat-col rv" style="--d:${ci * .12}s"><p class="hand feat-k">${c.k}</p><h3 class="display feat-t">${c.t}</h3>
          <ul>${c.items.map(([ic, t, d]) => `<li><span class="feat-ico">${icon(ic, 16)}</span><div><b>${t}</b><p>${d}</p></div></li>`).join("")}</ul></article>`).join("")}</div>
      </div>
    </section>`;
  }

  function steps() {
    const st = [
      ["Créez votre programme", "Points ou tampons, votre récompense, vos couleurs. Deux minutes, montre en main."],
      ["Posez votre QR code ou votre plaque NFC", "Sur le comptoir, en vitrine, sur la table. Le client scanne le QR ou touche la plaque NFC avec son téléphone : sa carte est prête. Vous avez déjà un fichier clients ? Importez-le : chacun reçoit son invitation."],
      ["Scannez, récompensez, recommencez", "À chaque passage, un scan. Vos clients reviennent pour leur récompense — et pour la suivante."],
    ];
    return `<section class="sec steps" id="etapes">
      <div class="container">
        <div class="sec-head center"><span class="hand kicker rv">Simple comme bonjour</span><h2 class="display h2 rv-group"><span class="split-line"><span>Lancé en 3 étapes</span></span></h2></div>
        <div class="steps-grid">
          <ol class="steps-list">${st.map(([t, d], i) => `<li class="step" data-step="${i}"><div class="step-n display">0${i + 1}<span class="step-line"><i></i></span></div><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol>
          <div class="phone-wrap rv rv-scale"><div class="phone" id="phone" data-screen="0">
            <div class="ph-notch"></div>
            <div class="ph-screen ph-s0"><p class="ph-k">Créer mon programme</p>
              <div class="ph-opt on">${icon("star", 14)} Points <small>1 pt / 10 DH</small></div><div class="ph-opt">${icon("check", 14)} Tampons <small>10 = 1 offert</small></div>
              <p class="ph-k" style="margin-top:12px">Couleur</p><div class="ph-swatches">${CONFIG.cardColors.slice(0, 6).map((c, i) => `<i style="background:${c}" class="${i === 2 ? "on" : ""}"></i>`).join("")}</div>
              <div class="ph-mini">${walletCard({ ...SEED.showcase[4], color: "#8A3B12" }, { noQr: true, cls: "wc-mini" })}</div></div>
            <div class="ph-screen ph-s1"><div class="ph-poster"><p class="display">Scannez,<br>c'est offert</p>${qr("join-zellige", 120)}<small>Café Zellige · Rejoindre le programme</small></div><div class="ph-toast">${icon("apple", 12)} Carte ajoutée à Apple Wallet</div></div>
            <div class="ph-screen ph-s2"><div class="ph-scan"><div class="ph-frame"><span class="ph-laser"></span>${qr("H-ZBSQUC", 110, "#161514", "#fff")}</div><div class="ph-result">${icon("check", 14)} <b>Yasmine B.</b> +7 pts · 145 pts</div></div></div>
          </div></div>
        </div>
      </div>
    </section>`;
  }

  function stats() {
    const s = [["5", "×", "Il coûte jusqu'à cinq fois moins cher de garder un client que d'en conquérir un nouveau", "Harvard Business Review"], ["25", " %", "de bénéfices en plus — jusqu'à 95 % — pour 5 % de rétention gagnée", "Bain & Company"], ["67", " %", "de dépenses en plus en moyenne pour un client fidèle face à un nouveau", "BIA Advisory Services"], ["80", "/20", "Souvent, 20 % de vos clients font 80 % de votre chiffre", "Principe de Pareto"]];
    return `<section class="band-ink">
      ${wave("#161514", true)}
      <div class="container band-inner">
        <div class="sec-head center"><span class="hand kicker o rv">Des faits, pas des promesses</span><h2 class="display h2 white rv-group"><span class="split-line"><span>La fidélité change tout</span></span></h2><p class="white-60 rv">Ce que disent les études sur la rétention client — la logique même d'${B()}.</p></div>
        <div class="stats">${s.map(([n, suf, d, src], i) => `<div class="stat rv" style="--d:${i * .1}s"><b class="display"><span data-count="${n}" data-pre="${i === 1 ? "+" : ""}">0</span>${suf}</b><p>${d}</p><small>${src}</small></div>`).join("")}</div>
      </div>
      ${wave("#EFEAE4", false)}
    </section>`;
  }

  function testimonials() {
    const t = [
      ["Personne n'a rien installé. Ils scannent, la carte est là. Aujourd'hui, un client sur deux est un habitué.", "Burger Médina", "Marrakech", "#B3261E", "burger"],
      ["En une semaine, plus de 250 clients ont pris la carte. Et ceux qui reviennent dépensent un peu plus.", "Café Zellige", "Casablanca", "#8A3B12", "cafe"],
      ["La carte est toujours dans leur téléphone. Ils ne l'oublient jamais, contrairement au carton.", "Atlas Barber Club", "Rabat", "#1C1B1A", "barber"],
      ["Le client scanne le QR à table et a sa carte avant même l'addition.", "Tacos Corner", "Tanger", "#F85B04", "restaurant"],
      ["La carte est à nos couleurs et l'équipe a compris le scan en cinq minutes.", "Studio Rosa Nails", "Agadir", "#5B2A4E", "nails"],
    ];
    return `<section class="sec testi">
      <div class="container">
        <div class="sec-head center"><span class="hand kicker rv">Ils en parlent</span><h2 class="display h2 rv-group"><span class="split-line"><span>Ce qu'en disent</span></span><span class="split-line"><span style="--d:.1s">les commerçants</span></span></h2><p class="demo-flag rv">Témoignages illustratifs — prototype</p></div>
        <div class="testi-grid">${t.map(([q, n, c, col, e], i) => `<figure class="tcard rv" style="--d:${i * .08}s"><span class="tq">“</span><blockquote>${q}</blockquote><figcaption><span class="t-av" style="background:${col}"><img src="${UI.photo(e, 120, 120)}" alt="" loading="lazy" onerror="this.remove()"></span><div><b>${n}</b><small>${c}</small></div></figcaption></figure>`).join("")}</div>
      </div>
    </section>`;
  }

  function pricing() {
    const p = CONFIG.pricing;
    const feats = ["Clients illimités", "Carte digitale à votre image", "Apple Wallet & Google Wallet", "Menu de récompenses par paliers", "Scan en caisse illimité, même hors-ligne", "Accès employés limités et révocables", "Relances automatiques", "Notifications & campagnes email", "Parrainage et invitations à laisser un avis", "Statistiques en temps réel", "Formation de vos employés", `Conseiller IA ${CONFIG.brand.ai} & rappel à proximité`, "Support prioritaire"];
    return `<section class="sec pricing" id="tarifs">
      <div class="container">
        <div class="sec-head center"><span class="hand kicker rv">Tarifs</span><h2 class="display h2 rv-group"><span class="split-line"><span>Un prix clair,</span></span><span class="split-line"><span style="--d:.1s">par point de vente</span></span></h2><p class="muted rv">Toutes les fonctionnalités, sans option cachée : ${num(p.monthlyPerLocation)} MAD par mois et par adresse. Vous ne payez que ce que vous exploitez.</p></div>
        <div class="price-controls rv">
          <div class="seg" id="period">${Object.entries(p.periods).map(([k, v]) => `<button data-v="${k}" class="${k === "yearly" ? "on" : ""}">${v.label}</button>`).join("")}</div>
          <div class="loc"><span class="tiny b">Nombre de points de vente</span><div class="stepper"><button data-loc="-1" aria-label="Retirer un point de vente">${icon("minus", 16)}</button><output id="loc-n">1</output><span class="muted" id="loc-l">point de vente</span><button data-loc="1" aria-label="Ajouter un point de vente">${icon("plus", 16)}</button></div></div>
        </div>
        ${p.promo.active ? `<div class="promo-box rv"><b>${icon("bolt", 14)} ${esc(p.promo.label)}</b><span>${esc(p.promo.text)}</span></div>` : ""}
        <div class="price-grid">
          <div class="free-card rv rv-left"><span class="price-tag">Pour démarrer</span>
            <h3 class="display">Gratuit jusqu'à ${p.freeCustomers} clients</h3>
            <p class="plan-price free-price"><span class="display">0</span> <span>MAD / mois</span></p>
            <p class="muted">Tout est inclus, sans carte bancaire. Vous ne payez que le jour où votre ${p.freeCustomers}e client s'inscrit.</p>
            <ul class="checks"><li>${icon("check", 14)} Scan, récompenses, notifications et relances</li><li>${icon("check", 14)} Cartes Apple Wallet et Google Wallet</li><li>${icon("check", 14)} Plaque NFC en option : ${p.nfcPlate} MAD, une seule fois</li></ul>
            <a href="#/signup" class="btn btn-ink btn-block btn-lg">Créer mon espace gratuit</a></div>
          <div class="plan rv rv-right"><span class="price-tag price-tag-ink">Au-delà de ${p.freeCustomers} clients</span>
            <div class="plan-top"><div><p class="plan-n">${B()}</p><p class="plan-s">Tout inclus · TTC · sans surprise</p></div><span class="plan-badge">Tout inclus</span></div>
            <p class="plan-price"><span class="display" id="pl-m">292</span> <span>MAD / mois</span></p>
            <p class="plan-d" id="pl-d"></p><p class="plan-save" id="pl-save"></p>
            <ul class="plan-f">${feats.map((f) => `<li>${icon("check", 14)} ${f}</li>`).join("")}</ul>
            <div class="plan-mail"><b>${num(p.includedEmails)} emails par point de vente, chaque mois</b><span>Bienvenue, confirmations, relances automatiques. Les campagnes s'ajoutent par pack. Notifications push illimitées.</span></div>
            <div class="plan-ctas"><a href="#/signup" class="btn btn-ink btn-lg" id="plan-go">Commencer maintenant</a><button class="btn btn-lg plan-demo" data-demo>Réserver une démo</button></div>
          </div>
        </div>
        <p class="over">Options</p>
        <div class="addons">
          <div class="pack-card rv"><h4>Pour envoyer des campagnes</h4>
            ${p.emailPacks.map((k) => `<label class="pack"><input type="radio" name="pack" value="${k.id}"><span>+${num(k.emails)} emails / mois</span><b>+${num(k.price)} MAD / mois</b></label>`).join("")}
            <label class="pack"><input type="radio" name="pack" value="" checked><span>Pas de pack pour l'instant</span><b>0 MAD</b></label>
            <p class="tiny muted">Les campagnes partent uniquement avec un pack, ajouté à votre abonnement sur le même prélèvement. Monter de pack est immédiat ; descendre ou arrêter prend effet au prélèvement suivant.</p></div>
          <div class="nfc-card rv" style="--d:.08s"><div class="nfc-plate" aria-hidden="true"><div class="np-in">${logo(false, 20)}${qr("plaque", 44)}<span class="np-nfc">${icon("nfc", 16)}</span></div></div>
            <div><h4>Plaque NFC en acrylique</h4><p><b class="display nfc-p">${p.nfcPlate}</b> <span class="tiny b">MAD</span> <span class="tiny muted">· une seule fois</span></p><p class="tiny muted">Posée près de la caisse. Le client approche son téléphone et rejoint le programme — sans viser de QR.</p><button class="btn btn-sm btn-orange" data-nfc>Commander</button><p class="tiny muted" style="margin:8px 0 0">Le prix baisse avec la quantité.</p></div></div>
          <div class="quote-card rv" style="--d:.16s"><h4>Sur devis</h4><p class="muted tiny">Pour les besoins sur mesure : API avec pare-feu dédié, commande de cartes en grand volume, intégration caisse…</p>
            <ul class="checks"><li>${icon("shield", 14)} API avec pare-feu dédié</li><li>${icon("card", 14)} Cartes physiques en grand volume</li><li>${icon("code", 14)} Intégration à votre logiciel de caisse</li></ul>
            <button class="btn btn-soft btn-block" data-quote>${icon("whatsapp", 16)} Demander mon tarif</button></div>
        </div>
      </div>
    </section>`;
  }
  const FAQ = [
    ["Combien coûte " + CONFIG.brand.name + " ?", `C'est gratuit jusqu'à ${CONFIG.pricing.freeCustomers} clients. Ensuite, ${CONFIG.pricing.monthlyPerLocation} MAD par mois et par point de vente, toutes fonctionnalités incluses. Les formules semestrielle et annuelle offrent des mois gratuits.`],
    ["Y a-t-il une période d'essai ?", `Mieux : un espace gratuit sans limite de durée tant que vous restez sous ${CONFIG.pricing.freeCustomers} clients. Aucune carte bancaire demandée.`],
    ["Suis-je engagé sur une durée ?", "Non pour le mensuel : vous arrêtez quand vous voulez. Les formules semestrielle et annuelle sont payées d'avance en échange des mois offerts."],
    ["Mes clients doivent-ils installer une application ?", "Non. La carte s'ajoute dans Apple Wallet ou Google Wallet, déjà présents sur leur téléphone. Sans wallet, elle reste accessible en page web."],
    ["Ça marche sur iPhone et sur Android ?", "Oui : Apple Wallet sur iPhone, Google Wallet sur Android, et une version web pour tous les autres cas."],
    ["Combien de temps pour lancer mon programme ?", "Environ deux minutes pour créer la carte. Comptez une courte formation pour votre équipe — elle est incluse."],
    ["Est-ce que je vois les données de mes clients ?", "Vous voyez ce qui sert votre programme : prénom, visites, points, consentements. Les employés de caisse n'ont pas accès au fichier client."],
    ["Et si mon client change de téléphone ?", "Il récupère sa carte avec son numéro ou son email. Ses points sont stockés chez nous, pas dans le téléphone."],
    ["Et si internet coupe en caisse ?", "La caisse continue de fonctionner. Les passages sont gardés sur l'appareil et synchronisés au retour du réseau."],
    ["La plaque NFC est-elle obligatoire ?", "Non. Un simple QR code imprimé suffit. La plaque rend juste l'inscription encore plus rapide."],
  ];
  function faq() {
    return `<section class="sec faq">
      <div class="container faq-grid">
        <div class="faq-side"><div class="sec-head"><span class="hand kicker rv">Vous vous demandez</span><h2 class="display h2 rv-group"><span class="split-line"><span>Les questions</span></span><span class="split-line"><span style="--d:.1s">qu'on nous pose</span></span></h2></div>
          <div class="faq-help rv"><b>Une autre question ?</b><p>Notre équipe vous répond du lundi au samedi, en français, en arabe ou en anglais.</p><div class="faq-help-btns"><button class="btn btn-orange" data-open-chat>${icon("whatsapp", 16)} Nous écrire</button><button class="btn btn-soft" data-demo>Réserver une démo</button></div></div></div>
        <div class="acc">${FAQ.map(([q, a], i) => `<div class="acc-i rv" style="--d:${i * .04}s"><button class="acc-q" aria-expanded="false" aria-controls="faq-${i}">${q}<span class="acc-plus">${icon("plus", 14)}</span></button><div class="acc-a" id="faq-${i}" role="region"><p>${a}</p></div></div>`).join("")}</div>
      </div>
    </section>`;
  }

  function finalCta() {
    return `<section class="final">
      ${wave("#F85B04", true)}
      <div class="final-glow" aria-hidden="true"></div>
      <div class="container final-inner">
        <h2 class="display final-h rv-group"><span class="split-line"><span>Prêt à transformer</span></span><span class="split-line"><span style="--d:.12s">vos clients en habitués ?</span></span></h2>
        <p class="final-sub rv">Créez votre programme en quelques minutes. Vos clients font le reste.</p>
        <div class="final-ctas rv"><a href="#/signup" class="btn btn-ink btn-lg" data-magnetic>Créer ma carte ${icon("arrow", 18, "ico-arrow")}</a><button class="btn btn-lg final-demo" data-demo>Réserver une démo</button></div>
        <ul class="final-proof rv"><li>${icon("check", 14)} Gratuit jusqu'à ${CONFIG.pricing.freeCustomers} clients</li><li>${icon("check", 14)} Sans carte bancaire</li><li>${icon("check", 14)} Sans engagement</li></ul>
      </div>
      ${wave("#161514", false)}
    </section>`;
  }

  function footer() {
    const cats = [["restaurant", "Fidélité restaurant & snack"], ["cafe", "Fidélité café"], ["barber", "Fidélité coiffeur & barbier"], ["beauty", "Fidélité institut de beauté"], ["bakery", "Fidélité boulangerie"], ["pharmacy", "Fidélité pharmacie"]];
    return `<footer class="foot">
      <div class="container">
        <div class="foot-top"><div>${logo(true)}<p class="foot-tag">${CONFIG.brand.tagline}</p></div>
          <nav class="foot-links"><a href="#/" data-scroll="fonctionnalites">Fonctionnalités</a><a href="#/" data-scroll="tarifs">Tarifs</a><a href="#/legal/about">À propos</a><a href="#/legal/guide">Guide</a><a href="#/cartes">Les commerces</a><a href="#/partenaires">Partenaires</a><a href="#/app/api">API</a><a href="#/login">Connexion</a></nav></div>
        <nav class="foot-legal"><a href="#/legal/privacy">Confidentialité</a><a href="#/legal/terms">Conditions générales de vente</a><a href="#/legal/notice">Mentions légales</a></nav>
        <nav class="foot-seo">${cats.map(([k, l]) => `<a href="#/cartes?cat=${k}">${l}</a>`).join("")}<a href="#/" data-scroll="tarifs">Plaque NFC au Maroc</a></nav>
        <div class="foot-bot"><span>© ${new Date().getFullYear()} ${B()} · Prototype de démonstration</span><span>Fait avec <span class="heart">♥</span> au Maroc</span></div>
      </div>
    </footer>`;
  }

  /* ---------- Shared marketing modals ---------- */
  function demoModal() {
    UI.modal({
      title: "Réserver une démo", sub: "20 minutes en visio ou en boutique. Formulaire de démonstration : rien n'est envoyé.",
      body: `<form class="stack" id="demo-f" novalidate>
        <div class="field"><label>Votre prénom</label><input class="input" name="n" autocomplete="given-name"><span class="err"></span></div>
        <div class="field"><label>Nom du commerce</label><input class="input" name="b"><span class="err"></span></div>
        <div class="field"><label>Téléphone</label><input class="input" name="p" inputmode="tel" placeholder="06 12 34 56 78"><span class="err"></span></div>
        <div class="field"><label>Créneau préféré</label><select class="select" name="s"><option>Demain matin</option><option>Demain après-midi</option><option>Cette semaine</option></select></div>
      </form>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="demo-go">Réserver</button>`,
      onMount(m, close) {
        m.querySelector("#demo-go").onclick = (e) => {
          const f = m.querySelector("#demo-f");
          if (!UI.validate(f, { n: (v) => (v.length < 2 ? "Indiquez votre prénom." : ""), b: (v) => (v.length < 2 ? "Indiquez le nom du commerce." : ""), p: (v) => (v.replace(/\D/g, "").length < 9 ? "Numéro incomplet (9 chiffres minimum)." : "") })) return;
          e.target.classList.add("loading");
          setTimeout(() => { close(); UI.toast("Démo réservée (simulation)", "Un conseiller vous rappellerait sous 24 h.", "success"); }, 900);
        };
      },
    });
  }
  function quoteModal() {
    UI.modal({
      title: "Demander un tarif sur mesure", sub: "Simulation : en production, ce bouton ouvrirait WhatsApp avec un message prérempli.",
      body: `<form class="stack" id="q-f" novalidate><div class="field"><label>Besoin</label><select class="select" name="t"><option>API avec pare-feu dédié</option><option>Cartes physiques en volume</option><option>Intégration logiciel de caisse</option><option>Autre</option></select></div>
        <div class="field"><label>Commerce & nombre de points de vente</label><input class="input" name="b" placeholder="Ex : Tacos Corner, 6 points de vente"><span class="err"></span></div>
        <div class="field"><label>Message</label><textarea class="textarea" name="m" placeholder="Décrivez votre besoin…"></textarea></div></form>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="q-go">${icon("whatsapp", 16)} Préparer le message</button>`,
      onMount(m, close) { m.querySelector("#q-go").onclick = () => { if (!UI.validate(m.querySelector("#q-f"), { b: (v) => (v.length < 3 ? "Précisez votre commerce." : "") })) return; close(); UI.toast("Demande prête (simulation)", "Aucun message n'a été envoyé.", "success"); }; },
    });
  }
  function nfcModal() {
    const unit = (q) => (q >= 10 ? 110 : q >= 5 ? 125 : q >= 3 ? 140 : CONFIG.pricing.nfcPlate);
    UI.modal({
      title: "Plaque NFC acrylique", sub: "Commande simulée — aucun paiement, aucune commande réelle.",
      body: `<div class="nfc-order"><div class="nfc-plate big" aria-hidden="true"><div class="np-in">${logo(false, 22)}${qr("plaque", 56)}<span class="np-nfc">${icon("nfc", 18)}</span></div></div>
        <div class="stack"><div class="row between"><span class="b">Quantité</span><div class="stepper"><button data-q="-1">${icon("minus", 14)}</button><output id="nq">1</output><button data-q="1">${icon("plus", 14)}</button></div></div>
        <div class="row between"><span class="muted">Prix unitaire</span><b id="nu">${CONFIG.pricing.nfcPlate} MAD</b></div>
        <div class="row between"><span class="muted">Total TTC</span><b class="display" style="font-size:28px" id="nt">${CONFIG.pricing.nfcPlate} MAD</b></div>
        <p class="tiny muted">Dégressif : 3+ → 140 MAD, 5+ → 125 MAD, 10+ → 110 MAD. La puce est programmée avec le lien d'inscription de votre commerce avant expédition.</p></div></div>`,
      foot: `<button class="btn btn-soft" data-close>Fermer</button><button class="btn btn-orange" id="n-go">Ajouter à ma commande</button>`,
      onMount(m, close) {
        let q = 1; const upd = () => { m.querySelector("#nq").textContent = q; m.querySelector("#nu").textContent = unit(q) + " MAD"; m.querySelector("#nt").textContent = num(unit(q) * q) + " MAD"; };
        m.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { q = Math.max(1, Math.min(50, q + +b.dataset.q)); upd(); }));
        m.querySelector("#n-go").onclick = () => { close(); UI.toast(`${q} plaque${q > 1 ? "s" : ""} ajoutée${q > 1 ? "s" : ""} (simulation)`, "Rien n'a été commandé ni facturé.", "success"); };
      },
    });
  }
  window.SiteModals = { demoModal, quoteModal, nfcModal };

  /* ---------- Page ---------- */
  Pages.site = {
    title: "Habitu — Carte de fidélité digitale, sans appli",
    render() {
      return `<div class="site">${nav()}<main>${hero()}${intro()}${problem()}${calc()}${forYou()}${features()}${steps()}${stats()}${testimonials()}${pricing()}${faq()}${finalCta()}</main>${footer()}${protoNav()}${chatBubble()}</div>`;
    },
    mount(root, params) {
      const cleanups = [];
      siteChrome(root, cleanups);
      // hero form → signup with name
      root.querySelector("#hero-form").addEventListener("submit", (e) => { e.preventDefault(); const v = root.querySelector("#hero-name").value.trim(); location.hash = "#/signup" + (v ? "?name=" + encodeURIComponent(v) : ""); });
      root.querySelectorAll("[data-demo]").forEach((b) => (b.onclick = demoModal));
      root.querySelector("[data-quote]").onclick = quoteModal;
      root.querySelector("[data-nfc]").onclick = nfcModal;
      // hero card tilt + parallax
      // live demo: points tick up on the main card, notification pops
      const main = root.querySelector("#fan-main .wc-pts"), notif = root.querySelector("#hero-notif");
      let pts = 120, tm = 0;
      const tick = () => {
        pts += 12; if (pts > 168) pts = 120;
        UI.tween(main, pts, num, 700); main.parentElement.classList.remove("bump"); void main.offsetWidth; main.parentElement.classList.add("bump");
        const left = Math.max(0, 150 - pts); notif.querySelector(":scope > div > span").textContent = I18N.pick(`+12 pts — plus que ${left} avant votre pose offerte`, `+12 pts — ${left} more until your free manicure`, `+12 نقطة — بقي ${left} على طلاء الأظافر المجاني`);
        notif.classList.add("show"); clearTimeout(tm); tm = setTimeout(() => notif.classList.remove("show"), 2600);
      };
      main.dataset.v = 120;
      const iv = setInterval(tick, 4200); setTimeout(tick, 1600); cleanups.push(() => clearInterval(iv));
      // calculator
      const ids = ["cl", "pa", "jo", "ga"];
      const calc = () => {
        const [cl, pa, jo, ga] = ids.map((i) => +root.querySelector("#c-" + i).value);
        ids.forEach((i) => { const inp = root.querySelector("#c-" + i); UI.rangeFill(inp); root.querySelector("#v-" + i).textContent = num(inp.value) + inp.dataset.suf; });
        const ca = cl * pa * jo * (ga / 100), cost = CONFIG.pricing.monthlyPerLocation, net = ca - cost;
        UI.tween(root.querySelector("#o-ca"), ca);
        UI.tween(root.querySelector("#o-net"), net, (v) => (v >= 0 ? "+" : "−") + num(Math.abs(v)) + " DH");
        UI.tween(root.querySelector("#o-roi"), ca / cost, (v) => "×" + (v >= 10 ? num(v) : v.toFixed(1).replace(".", ",")));
        UI.tween(root.querySelector("#o-year"), net * 12, (v) => (v >= 0 ? "+" : "−") + num(Math.abs(v)) + " DH");
        root.querySelector("#o-bar").style.setProperty("--w", Math.min(100 + ga, 130) + "%");
        root.querySelector("#o-net").classList.toggle("neg", net < 0);
      };
      ids.forEach((i) => root.querySelector("#c-" + i).addEventListener("input", calc)); calc();
      // pricing
      let period = "yearly", locs = 1;
      const pr = () => {
        const r = priceFor(period, locs), per = CONFIG.pricing.periods[period];
        UI.tween(root.querySelector("#pl-m"), r.monthly);
        root.querySelector("#loc-n").textContent = locs; root.querySelector("#loc-l").textContent = locs > 1 ? "points de vente" : "point de vente";
        const pm = num(CONFIG.pricing.monthlyPerLocation);
        root.querySelector("#pl-d").textContent = period === "monthly"
          ? I18N.pick(`${pm} MAD × ${locs} point${locs > 1 ? "s" : ""} de vente — prélevés chaque mois.`, `${pm} MAD × ${locs} location${locs > 1 ? "s" : ""} — charged every month.`, `${pm} درهم × ${locs} نقطة بيع — تُقتطع كل شهر.`)
          : I18N.pick(`${pm} MAD × ${locs} point${locs > 1 ? "s" : ""} de vente — ${num(r.total)} MAD prélevés en une fois pour ${per.months} mois.`, `${pm} MAD × ${locs} location${locs > 1 ? "s" : ""} — ${num(r.total)} MAD charged once for ${per.months} months.`, `${pm} درهم × ${locs} نقطة بيع — ${num(r.total)} درهم تُقتطع مرة واحدة لمدة ${per.months} أشهر.`);
        const s = root.querySelector("#pl-save"); s.textContent = r.saved ? I18N.pick(`${per.discountMonths} mois offert${per.discountMonths > 1 ? "s" : ""} — vous économisez ${num(r.saved)} MAD`, `${per.discountMonths} month${per.discountMonths > 1 ? "s" : ""} free — you save ${num(r.saved)} MAD`, `${per.discountMonths} أشهر مجانية — توفّر ${num(r.saved)} درهم`) : I18N.t("Sans engagement"); s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
        root.querySelector("#plan-go").href = `#/signup?period=${period}&loc=${locs}`;
      };
      UI.seg(root.querySelector("#period"), (v) => { period = v; pr(); });
      root.querySelectorAll("[data-loc]").forEach((b) => (b.onclick = () => { locs = Math.max(1, Math.min(20, locs + +b.dataset.loc)); pr(); }));
      pr();
      root.querySelectorAll("input[name=pack]").forEach((r) => r.addEventListener("change", () => { const k = CONFIG.pricing.emailPacks.find((x) => x.id === r.value); UI.toast(k ? I18N.pick(`Pack +${num(k.emails)} emails sélectionné`, `+${num(k.emails)} email pack selected`, `تم اختيار باقة +${num(k.emails)} رسالة`) : I18N.pick("Aucun pack sélectionné", "No pack selected", "لم يتم اختيار أي باقة"), k ? I18N.pick(`+${k.price} MAD / mois, ajouté à l'abonnement au moment de l'inscription.`, `+${k.price} MAD / month, added to the subscription at sign-up.`, `+${k.price} درهم / شهر، تُضاف إلى الاشتراك عند التسجيل.`) : ""); }));
      // FAQ
      root.querySelectorAll(".acc-q").forEach((q) => q.addEventListener("click", () => {
        const it = q.parentElement, open = !it.classList.contains("open");
        root.querySelectorAll(".acc-i.open").forEach((o) => { o.classList.remove("open"); o.querySelector(".acc-q").setAttribute("aria-expanded", "false"); o.querySelector(".acc-a").style.maxHeight = null; });
        if (open) { it.classList.add("open"); q.setAttribute("aria-expanded", "true"); const a = it.querySelector(".acc-a"); a.style.maxHeight = a.scrollHeight + "px"; }
      }));
      // phone steps (scroll-driven)
      const phone = root.querySelector("#phone"), stepEls = root.querySelectorAll(".step");
      const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = e.target.dataset.step; phone.dataset.screen = i; stepEls.forEach((s) => s.classList.toggle("active", s.dataset.step <= i)); } }), { rootMargin: "-45% 0px -45% 0px" });
      stepEls.forEach((s) => so.observe(s)); cleanups.push(() => so.disconnect());
      stepEls.forEach((s) => s.addEventListener("click", () => { phone.dataset.screen = s.dataset.step; stepEls.forEach((x) => x.classList.toggle("active", x.dataset.step <= s.dataset.step)); }));
      // parallax stickers
      const fl = root.querySelectorAll(".float-st");
      const onMove = (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; fl.forEach((s) => (s.style.translate = `${x * s.dataset.depth}px ${y * s.dataset.depth}px`)); };
      if (!matchMedia("(pointer: coarse)").matches) { addEventListener("pointermove", onMove); cleanups.push(() => removeEventListener("pointermove", onMove)); }
      if (params && params.s) setTimeout(() => scrollToId(params.s), 80);
      return () => cleanups.forEach((f) => f());
    },
  };

  /* ---------- Chrome shared by public pages ---------- */
  function scrollToId(id) { const el = document.getElementById(id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: "smooth" }); }
  function siteChrome(root, cleanups) {
    const navEl = root.querySelector("#nav");
    const onScroll = () => {
      const y = scrollY, heroH = (root.querySelector(".hero") || { offsetHeight: 200 }).offsetHeight - 80;
      navEl.classList.toggle("scrolled", y > 24); navEl.classList.toggle("on-light", y > heroH || !root.querySelector(".hero"));
      const h = document.documentElement.scrollHeight - innerHeight; document.getElementById("scroll-progress").style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll(); cleanups.push(() => { removeEventListener("scroll", onScroll); document.getElementById("scroll-progress").style.width = 0; });
    root.querySelectorAll("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => {
      if (location.hash === "#/" || location.hash === "" || location.hash.startsWith("#/?")) { e.preventDefault(); scrollToId(a.dataset.scroll); closeSheet(); }
      else { e.preventDefault(); location.hash = "#/?s=" + a.dataset.scroll; }
    }));
    const burger = root.querySelector(".nav-burger"), sheet = root.querySelector(".nav-sheet");
    const closeSheet = () => { if (!sheet) return; sheet.hidden = true; burger.setAttribute("aria-expanded", "false"); navEl.classList.remove("open"); };
    burger && burger.addEventListener("click", () => { const o = sheet.hidden; sheet.hidden = !o; burger.setAttribute("aria-expanded", String(o)); navEl.classList.toggle("open", o); });
    root.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => I18N.set(b.dataset.lang)));
    UI.magnetic(root);
    const pn = root.querySelector(".proto-nav"); if (pn) wireProto(pn);
    const chat = root.querySelector(".chat"); if (chat) wireChat(chat, cleanups);
    root.querySelectorAll("[data-open-chat]").forEach((b) => (b.onclick = () => { const bb = root.querySelector(".chat-bubble"); if (bb && !root.querySelector(".chat.open")) bb.click(); }));
  }
  function protoNav() {
    const items = [["#/", "Site vitrine", "home"], ["#/signup", "Inscription commerçant", "store"], ["#/login", "Connexion", "lock"], ["#/app", "Tableau de bord", "chart"], ["#/pos", "Caisse employé", "scan"], ["#/c/" + SEED.customers[0].code, "Carte client (mobile)", "wallet"], ["#/m/cafe-zellige", "Menu digital (client)", "book"], ["#/cartes", "Galerie de cartes", "card"], ["#/partenaires", "Programme partenaires", "users"], ["#/admin", "Super admin", "shield"]];
    return `<div class="proto-nav"><button class="pn-btn" aria-expanded="false">${icon("sparkles", 16)} <span>Parcours démo</span></button><div class="pn-menu" hidden><p class="tiny muted">Prototype interactif — données fictives</p>${items.map(([h, l, ic]) => `<a href="${h}">${icon(ic, 15)} ${l}</a>`).join("")}<button class="pn-reset">${icon("refresh", 14)} Réinitialiser les données démo</button></div></div>`;
  }
  function wireProto(pn) {
    const b = pn.querySelector(".pn-btn"), m = pn.querySelector(".pn-menu");
    b.onclick = () => { m.hidden = !m.hidden; b.setAttribute("aria-expanded", String(!m.hidden)); };
    pn.querySelector(".pn-reset").onclick = async () => { if (await UI.confirmDialog({ title: "Réinitialiser la démo ?", text: "Clients, passages et réglages reviennent à leur état initial.", confirm: "Réinitialiser", danger: true })) { Store.reset(); UI.toast("Données démo réinitialisées", "", "success"); Router.render(); } };
  }
  // Floating contact button (WhatsApp / Instagram / email), like the reference site.
  // Links are real as soon as CONFIG.brand.contact is filled in; until then they say so.
  const contactUrl = (k) => { const c = CONFIG.brand.contact || {}; if (!c[k]) return ""; return k === "whatsapp" ? "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") : k === "instagram" ? "https://instagram.com/" + String(c.instagram).replace(/^@/, "") : "mailto:" + c.email; };
  const chatBubble = () => {
    const btn = (k, ic, label, cls) => { const u = contactUrl(k); return u ? `<a class="chat-btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener">${icon(ic, 18)} ${label}</a>` : `<button class="chat-btn ${cls}" data-unset="${k}">${icon(ic, 18)} ${label}</button>`; };
    const configured = ["whatsapp", "instagram", "email"].some((k) => contactUrl(k));
    return `<div class="chat"><div class="chat-panel" hidden role="dialog" aria-label="Nous contacter">
      <div class="chat-head"><span class="chat-av">${logo(false, 16)}</span><div><b>${B()}</b><small>Écrivez-nous</small></div><button class="chat-x" aria-label="Fermer">${icon("x", 16)}</button></div>
      <p>Une question avant de vous lancer ? On répond en général en moins d'une heure, du lundi au samedi.</p>
      ${btn("whatsapp", "whatsapp", "WhatsApp", "wa")}${btn("instagram", "instagram", "Instagram", "ig")}${btn("email", "mail", "Email", "em")}
      ${configured ? "" : `<small class="chat-note">Coordonnées de démonstration : aucun message n'est envoyé.</small>`}
    </div><button class="chat-bubble" aria-label="Nous contacter" aria-expanded="false"><span class="cb-ico cb-wa">${icon("whatsapp", 24)}</span><span class="cb-ico cb-x">${icon("x", 22)}</span></button></div>`;
  };
  function wireChat(chat, cleanups) {
    const b = chat.querySelector(".chat-bubble"), p = chat.querySelector(".chat-panel");
    const set = (o) => { p.hidden = !o; chat.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); };
    b.onclick = () => set(p.hidden); chat.querySelector(".chat-x").onclick = () => set(false);
    chat.querySelectorAll("[data-unset]").forEach((x) => (x.onclick = () => UI.toast(I18N.pick("Canal non configuré dans ce prototype", "Channel not configured in this prototype", "القناة غير مفعّلة في هذا النموذج"), I18N.pick("Renseignez CONFIG.brand.contact dans js/config.js pour ouvrir le vrai " + x.textContent.trim() + ".", "Fill in CONFIG.brand.contact in js/config.js to open the real " + x.textContent.trim() + ".", "أضف CONFIG.brand.contact في js/config.js لفتح " + x.textContent.trim() + " الحقيقي."))));
    const onKey = (e) => { if (e.key === "Escape") set(false); }; addEventListener("keydown", onKey); cleanups.push(() => removeEventListener("keydown", onKey));
  }
  window.SiteShared = { nav, footer, protoNav, chatBubble, siteChrome, wave, scrollToId };
})();
