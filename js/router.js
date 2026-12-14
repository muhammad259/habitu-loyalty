/* ============================================================
   Hash router: #/path?query  →  Pages[x].render/mount
   ============================================================ */
(function () {
  const root = document.getElementById("app");
  let cleanup = null, lastKey = "";

  function parse() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    const seg = path.split("/").filter(Boolean);
    return { path, seg, q };
  }
  function resolve({ seg, q }) {
    const s0 = seg[0] || "";
    const need = (roles, page, params) => {
      const ses = Store.get().session;
      if (!ses || !roles.includes(ses.role)) return { page: "login", params: { next: location.hash, need: roles[0] } };
      return { page, params };
    };
    switch (s0) {
      case "": return { page: "site", params: q };
      case "signup": return { page: "signup", params: q };
      case "login": return { page: "login", params: q };
      case "app": return need(["owner", "manager"], "dashboard", { section: seg[1] || "overview", id: seg[2], ...q });
      case "pos": return { page: "pos", params: q };
      case "c": return { page: "card", params: { code: seg[1], ...q } };
      case "j": return { page: "join", params: { slug: seg[1], ...q } };
      case "m": return { page: "menu", params: { slug: seg[1], ...q } };
      case "partenaires": return { page: "partners", params: q };
      case "cartes": return { page: "gallery", params: q };
      case "admin": return need(["admin"], "admin", { section: seg[1] || "overview", id: seg[2], ...q });
      case "legal": return { page: "legal", params: { id: seg[1] } };
      default: return { page: "notfound", params: {} };
    }
  }
  function render() {
    const r = parse(), { page, params } = resolve(r);
    const P = Pages[page] || Pages.notfound;
    const key = page + ":" + (params.section || "") + ":" + (params.id || "") + ":" + (params.code || "") + ":" + (params.step || "");
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    document.body.dataset.page = page;
    root.innerHTML = P.render(params);
    document.title = typeof P.title === "function" ? P.title(params) : P.title || CONFIG.brand.name;
    if (key !== lastKey && !(page === "site" && params.s)) window.scrollTo({ top: 0, behavior: "instant" });
    lastKey = key;
    cleanup = P.mount ? P.mount(root, params) : null;
    if (window.I18N) I18N.apply(root);
    UI.reveals(root);
    const h1 = root.querySelector("h1, h2"); if (h1 && page !== "site") h1.setAttribute("tabindex", "-1");
  }

  Pages.notfound = {
    title: "Page introuvable",
    render: () => `<div class="nf"><p class="display" style="font-size:120px;color:var(--orange)">404</p><h1 class="display" style="font-size:40px">Cette page s'est perdue</h1><p class="muted">Le lien est peut-être ancien.</p><a class="btn btn-orange" href="#/">Retour à l'accueil</a></div>`,
  };
  Pages.legal = {
    title: "Informations — " + CONFIG.brand.name,
    render(p) {
      const T = { privacy: "Politique de confidentialité", terms: "Conditions générales de vente", notice: "Mentions légales", about: "À propos", guide: "Guide de démarrage" };
      const t = T[p.id] || "Information";
      const body = p.id === "guide"
        ? `<h2>1. Créez votre programme</h2><p>Depuis l'inscription : nom, activité, points ou tampons, première récompense, couleurs.</p><h2>2. Affichez votre QR / plaque NFC</h2><p>Imprimez l'affiche depuis le tableau de bord (Programme → Partager). Posez-la près de la caisse.</p><h2>3. Formez votre équipe</h2><p>Créez un accès « caisse » par employé (Équipe → Inviter). Montrez le geste : scanner, saisir le montant, valider.</p><h2>4. Laissez les automatisations travailler</h2><p>Bienvenue, anniversaires, relances d'inactifs : activez-les dans Marketing → Automatisations.</p>`
        : p.id === "about"
          ? `<p>${CONFIG.brand.name} aide les commerces de proximité à transformer leurs clients de passage en habitués, grâce à une carte de fidélité qui vit dans le téléphone.</p><p>Ce site est un <b>prototype de démonstration</b> : les commerces, clients, chiffres et témoignages présentés sont fictifs.</p>`
          : `<p class="demo-flag">Modèle à faire valider par un juriste</p><p>Ce document est un emplacement de démonstration pour la page « ${t} ». Dans la version de production, il détaillera notamment : l'identité de l'éditeur, l'hébergeur, les finalités de traitement des données clients (programme de fidélité, communications marketing avec consentement séparé), les durées de conservation, les droits d'accès et de suppression (loi marocaine 09-08, CNDP) et les conditions d'abonnement.</p>`;
      return `<div class="site">${SiteShared.nav()}<section class="page-top"><div class="container"><h1 class="display">${t}</h1></div>${SiteShared.wave("#EFEAE4")}</section><div class="container narrow legal"><article>${body}<p style="margin-top:28px"><a class="btn btn-ink btn-sm" href="#/">${UI.icon("arrowL", 14)} Retour au site</a></p></article></div>${SiteShared.footer()}${SiteShared.protoNav()}</div>`;
    },
    mount(root) { const c = []; SiteShared.siteChrome(root, c); return () => c.forEach((f) => f()); },
  };

  window.Router = { render, go: (h) => (location.hash = h) };
  addEventListener("hashchange", render);
  render();
})();
