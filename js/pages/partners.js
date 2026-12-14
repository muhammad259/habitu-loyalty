/* ============================================================
   Partner / reseller programme (#/partenaires) — public page.
   Agencies, POS resellers and consultants apply here; the super
   admin reviews applications in #/admin/partners.
   Prototype: the application is stored in this browser only,
   no email is sent. Commission terms come from CONFIG.partners
   and are example values to confirm with the client.
   ============================================================ */
(function () {
  const { icon, esc } = UI;
  const B = () => CONFIG.brand.name;
  const TYPES = { agency: "Agence web / réseaux sociaux", pos: "Revendeur de caisses / matériel", consultant: "Consultant, comptable ou freelance", other: "Autre" };
  window.PARTNER_TYPES = TYPES;

  Pages.partners = {
    title: () => "Programme partenaires — " + B(),
    render() {
      const c = CONFIG.partners;
      const who = [["users", "Agences web et réseaux sociaux", "Vos clients commerçants vous demandent déjà comment faire revenir leurs clients. Ajoutez la fidélité à vos offres."], ["store", "Revendeurs de caisses et de matériel", "Proposez la carte de fidélité avec la caisse ou le terminal. Une seule visite, deux solutions."], ["chart", "Consultants, comptables, freelances", "Vous connaissez des dizaines de commerces. Recommandez une solution simple et touchez une commission."]];
      const steps = [["Postulez", "Remplissez le formulaire ci-dessous. Nous vous rappelons sous 48 h ouvrées."], ["Présentez", "Vous recevez un lien partenaire, une présentation et un compte de démonstration."], ["Gagnez", `Chaque commerce qui s'abonne avec votre lien vous rapporte ${c.commission} % de son abonnement pendant ${c.months} mois.`]];
      const perks = [`${c.commission} % de commission récurrente pendant ${c.months} mois`, "Un espace partenaire pour suivre vos commerces et vos commissions", "Un kit commercial : présentation, affiches, vidéo de démonstration", `Plaques NFC à prix partenaire (−${c.nfcDiscount} %)`, "Une formation en ligne et un support prioritaire"];
      return `<div class="site">${SiteShared.nav()}
        <section class="page-top"><div class="container"><span class="hand kicker" style="color:#fff">Programme partenaires</span><h1 class="display">Recommandez ${B()}</h1><p>Vous travaillez avec des commerçants ? Aidez-les à fidéliser leurs clients et touchez une commission chaque mois.</p><p style="margin-top:22px"><button class="btn btn-ink btn-lg" data-go="pt-apply">Devenir partenaire ${icon("arrow", 16)}</button></p></div>${SiteShared.wave("#EFEAE4")}</section>
        <div class="container pt">
          <section><h2 class="display pt-h">Pour qui ?</h2><div class="pt-grid">${who.map(([ic, t, d]) => `<div class="pt-card rv"><span class="pt-ico">${icon(ic, 20)}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
          <section><h2 class="display pt-h">Comment ça marche</h2><div class="pt-grid">${steps.map(([t, d], i) => `<div class="pt-card rv"><span class="pt-n display">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
          <section class="pt-offer rv"><div><h2 class="display pt-h" style="text-align:left;margin-top:0">Ce que vous recevez</h2><ul>${perks.map((p) => `<li>${icon("check", 16)}<span>${p}</span></li>`).join("")}</ul><p class="tiny muted">Conditions de démonstration : taux et durée à confirmer.</p></div>
            <div class="pt-calc"><span class="tiny b">Exemple</span><p>10 commerces abonnés au mensuel</p><b class="display">${UI.num(Math.round(10 * CONFIG.pricing.monthlyPerLocation * c.commission / 100))} MAD</b><span>par mois pour vous, pendant ${c.months} mois</span></div></section>
          <section id="pt-apply" class="pt-form rv"><h2 class="display pt-h" style="margin-top:0">Devenir partenaire</h2>
            <form id="ptf" novalidate><div class="grid2">
              <div class="field"><label for="pt-n">Votre nom</label><input class="input" id="pt-n" name="n" autocomplete="name"><span class="err"></span></div>
              <div class="field"><label for="pt-co">Société</label><input class="input" id="pt-co" name="co" autocomplete="organization"><span class="err"></span></div>
              <div class="field"><label for="pt-e">Email</label><input class="input" id="pt-e" name="e" type="email" autocomplete="email"><span class="err"></span></div>
              <div class="field"><label for="pt-ci">Ville</label><input class="input" id="pt-ci" name="ci" autocomplete="address-level2"><span class="err"></span></div>
              <div class="field"><label for="pt-t">Activité</label><select class="select" id="pt-t" name="t"><option value="">Choisir…</option>${Object.entries(TYPES).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select><span class="err"></span></div>
              <div class="field"><label for="pt-w">Commerces dans votre réseau</label><select class="select" id="pt-w" name="w"><option>Moins de 10</option><option>10 à 50</option><option>50 et +</option></select></div></div>
              <button class="btn btn-orange btn-lg" style="margin-top:8px">Envoyer ma candidature</button>
              <p class="tiny muted" style="margin-top:10px">Prototype : la candidature est enregistrée dans ce navigateur et visible dans la console super admin. Aucun email n'est envoyé.</p></form></section>
        </div>${SiteShared.footer()}${SiteShared.protoNav()}</div>`;
    },
    mount(root) {
      const c = []; SiteShared.siteChrome(root, c);
      root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => root.querySelector("#" + b.dataset.go).scrollIntoView({ behavior: "smooth" })));
      const f = root.querySelector("#ptf");
      f.onsubmit = (e) => {
        e.preventDefault();
        const ok = UI.validate(f, {
          n: (v) => (v.trim().length < 2 ? I18N.pick("Votre nom.", "Your name.", "اسمك.") : ""),
          co: (v) => (v.trim().length < 2 ? I18N.pick("Nom de la société.", "Company name.", "اسم الشركة.") : ""),
          e: (v) => (!UI.isEmail(v) ? I18N.pick("Email invalide.", "Invalid email.", "بريد إلكتروني غير صالح.") : ""),
          ci: (v) => (v.trim().length < 2 ? I18N.pick("Votre ville.", "Your city.", "مدينتك.") : ""),
          t: (v) => (!v ? I18N.pick("Choisissez une activité.", "Choose an activity.", "اختر نشاطاً.") : ""),
        });
        if (!ok) return;
        Store.update((s) => (s.partnerApps = s.partnerApps || []).unshift({ id: "pq_" + Date.now(), name: f.co.value.trim(), type: f.t.value, city: f.ci.value.trim(), contact: f.n.value.trim(), email: f.e.value.trim(), network: f.w.value, at: Date.now(), status: "pending" }));
        f.innerHTML = `<div class="pt-ok"><span class="jn-ok">${icon("check", 26)}</span><h3>${I18N.pick("Candidature reçue", "Application received", "تم استلام الطلب")}</h3><p class="muted">${I18N.pick("Merci ! Elle apparaît dans la console super admin (démo). Aucun email n'est envoyé depuis ce prototype.", "Thank you! It now shows in the super admin console (demo). No email is sent from this prototype.", "شكراً! يظهر الآن في لوحة المشرف العام (تجريبي). لا يتم إرسال أي بريد من هذا النموذج.")}</p></div>`;
      };
      return () => c.forEach((x) => x());
    },
  };
})();
