/* ============================================================
   Digital menu
   - Dashboard section (#/app/menu): the owner adds, edits and
     hides items. Changes show at once on the customer menu.
   - Customer page (#/m/:slug): opened from a table QR code or
     an NFC tag, with a "join the club" button.
   Prototype: the menu is stored in this browser only.
   ============================================================ */
(function () {
  const { icon, esc, num, qr } = UI;
  const S = () => Store.get();
  const TAGS = ["", "Populaire", "Nouveau", "Fait maison", "Végétarien"];
  const menu = () => S().business.menu || (S().business.menu = []);
  const cats = (m) => [...new Set(m.map((x) => x.cat))];
  const menuLink = (src = "qr") => `${location.origin}${location.pathname}#/m/${Store.slug()}?src=${src}`;
  const price = (v) => num(v) + " DH";
  // Points a customer would earn for this item alone (points programmes only).
  const earn = (v) => { const g = S().program; if (g.type === "stamps" || v < (g.minPurchase || 0)) return 0; return Math.floor(v / g.earnPer) * g.earnRate; };

  /* ---------- Dashboard section ---------- */
  const row = (x) => `<div class="mn-row ${x.on ? "" : "off"}" data-row="${x.id}"><div class="grow"><b>${esc(x.name)}</b>${x.tag ? ` <span class="chip chip-orange">${esc(x.tag)}</span>` : ""}<div class="tiny muted">${esc(x.desc || "")}</div></div>
    <b class="mn-price">${price(x.price)}</b>
    <label class="switch" title="Disponible aujourd'hui"><input type="checkbox" data-on="${x.id}" ${x.on ? "checked" : ""} aria-label="${esc(x.name)} disponible"><span></span></label>
    <button class="icon-btn" data-edit="${x.id}" aria-label="Modifier ${esc(x.name)}">${icon("edit", 15)}</button><button class="icon-btn" data-del="${x.id}" aria-label="Supprimer ${esc(x.name)}">${icon("trash", 15)}</button></div>`;

  Dash.sections.menu = {
    title: "Menu digital",
    render() {
      const m = menu(), cs = cats(m), link = menuLink();
      return `<div class="grid-2-1"><div class="panel rv"><div class="panel-h"><div><h3>${S().program.type === "stamps" ? "Vos prestations et tarifs" : "Votre menu en ligne"}</h3><p class="tiny muted">Les clients l'ouvrent avec le QR code de la table ou la plaque NFC. Un article désactivé disparaît tout de suite du menu client.</p></div><button class="btn btn-orange btn-sm" id="mn-add">${icon("plus", 14)} Ajouter un article</button></div>
          ${cs.length ? cs.map((c) => `<div class="mn-cat"><h4>${esc(c)} <span class="tiny muted">${m.filter((x) => x.cat === c).length}</span></h4>${m.filter((x) => x.cat === c).map(row).join("")}</div>`).join("") : Dash.empty("receipt", "Menu vide", "Ajoutez votre premier article.")}</div>
        <div class="stack-col"><div class="panel rv"><h3>Partager le menu</h3><p class="tiny muted">À imprimer sur un chevalet de table ou à écrire sur une plaque NFC.</p><div class="mn-qr">${qr(link, 140)}</div>
            <p class="mono tiny muted" style="word-break:break-all">${esc(link)}</p><div class="row wrap"><a class="btn btn-ink btn-sm" href="${esc(link)}" target="_blank" rel="noopener">${icon("eye", 14)} Voir le menu client</a><button class="btn btn-soft btn-sm" id="mn-copy">${icon("copy", 14)} Copier le lien</button></div></div>
          <div class="panel rv"><h3>Aujourd'hui</h3><div class="kv"><span>Articles</span><b>${m.length}</b><span>Indisponibles</span><b id="mn-off">${m.filter((x) => !x.on).length}</b><span>Catégories</span><b>${cs.length}</b></div>
            <p class="tiny muted" style="margin-top:10px">Le menu client affiche aussi un bouton « Rejoindre le club » : la personne qui consulte la carte peut s'inscrire au programme de fidélité en 30 secondes.</p></div></div></div>`;
    },
    mount(root) {
      const find = (id) => menu().find((x) => x.id === id);
      root.querySelector("#mn-add").onclick = () => editModal(null);
      root.querySelector("#mn-copy").onclick = async () => { try { await navigator.clipboard.writeText(menuLink()); UI.toast("Lien copié", menuLink(), "success"); } catch (e) { UI.toast("Copie impossible", "Sélectionnez le lien manuellement.", "error"); } };
      root.querySelectorAll("[data-on]").forEach((x) => (x.onchange = () => {
        const it = find(x.dataset.on); Store.update(() => (it.on = x.checked));
        root.querySelector(`[data-row="${it.id}"]`).classList.toggle("off", !it.on);
        root.querySelector("#mn-off").textContent = menu().filter((y) => !y.on).length;
        UI.toast(it.on ? `« ${it.name} » est de nouveau disponible` : `« ${it.name} » est masqué du menu client`, "Changement visible tout de suite sur le menu.", "success");
      }));
      root.querySelectorAll("[data-edit]").forEach((x) => (x.onclick = () => editModal(find(x.dataset.edit))));
      root.querySelectorAll("[data-del]").forEach((x) => (x.onclick = async () => {
        const it = find(x.dataset.del);
        if (!(await UI.confirmDialog({ title: `Supprimer « ${it.name} » ?`, text: "L'article disparaît du menu client. Pour le cacher juste aujourd'hui, utilisez plutôt l'interrupteur « disponible ».", confirm: "Supprimer", danger: true }))) return;
        Store.update((s) => (s.business.menu = menu().filter((y) => y.id !== it.id))); UI.toast("Article supprimé", it.name, "success"); Router.render();
      }));
    },
  };

  function editModal(it) {
    const cs = cats(menu());
    UI.modal({
      title: it ? "Modifier l'article" : "Nouvel article",
      body: `<form id="mf" class="stack" novalidate>
        <div class="field"><label for="mf-n">Nom</label><input class="input" id="mf-n" name="n" value="${esc(it ? it.name : "")}" placeholder="Ex : Café crème"><span class="err"></span></div>
        <div class="grid2"><div class="field"><label for="mf-c">Catégorie</label><select class="select" id="mf-c" name="c">${cs.map((c) => `<option ${it && it.cat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}<option value="__new" ${cs.length ? "" : "selected"}>+ Nouvelle catégorie</option></select><span class="err"></span></div>
          <div class="field"><label for="mf-p">Prix (DH)</label><input class="input" id="mf-p" name="p" type="number" min="0" step="0.5" inputmode="decimal" value="${it ? it.price : ""}" placeholder="Ex : 18"><span class="err"></span></div></div>
        <div class="field" id="mf-nc" ${cs.length ? "hidden" : ""}><label for="mf-cn">Nom de la nouvelle catégorie</label><input class="input" id="mf-cn" name="cn" placeholder="Ex : Desserts"><span class="err"></span></div>
        <div class="field"><label for="mf-d">Description <span class="muted">(facultatif)</span></label><input class="input" id="mf-d" name="d" value="${esc(it ? it.desc : "")}" maxlength="90" placeholder="Ex : Lait entier, cannelle"><span class="err"></span></div>
        <div class="field"><label for="mf-t">Étiquette</label><select class="select" id="mf-t" name="t">${TAGS.map((t) => `<option value="${t}" ${it && it.tag === t ? "selected" : ""}>${t || "Aucune"}</option>`).join("")}</select></div></form>`,
      foot: `<button class="btn btn-soft" data-close>Annuler</button><button class="btn btn-orange" id="mf-go">${it ? "Enregistrer" : "Ajouter au menu"}</button>`,
      onMount(m, close) {
        const f = m.querySelector("#mf"), nc = m.querySelector("#mf-nc");
        f.c.onchange = () => (nc.hidden = f.c.value !== "__new");
        m.querySelector("#mf-go").onclick = () => {
          const isNew = f.c.value === "__new";
          const ok = UI.validate(f, {
            n: (v) => (v.trim().length < 2 ? "Nom obligatoire." : ""),
            p: (v) => (v === "" || isNaN(+v) || +v <= 0 ? "Prix supérieur à 0." : +v > 100000 ? "Prix trop élevé." : ""),
            cn: (v) => (isNew && v.trim().length < 2 ? "Nom de catégorie obligatoire." : ""),
          });
          if (!ok) return;
          const data = { name: f.n.value.trim(), cat: isNew ? f.cn.value.trim() : f.c.value, price: Math.round(+f.p.value * 100) / 100, desc: f.d.value.trim(), tag: f.t.value };
          Store.update((s) => { if (it) Object.assign(menu().find((x) => x.id === it.id), data); else s.business.menu.push({ id: "m_" + Date.now(), on: true, ...data }); });
          close(); UI.toast(it ? "Article modifié" : "Article ajouté", data.name + " · " + price(data.price), "success"); Router.render();
        };
      },
    });
  }

  /* ---------- Customer menu page ---------- */
  Pages.menu = {
    title: (p) => (Store.openSlug(p.slug) ? "Menu — " + S().business.name : "Menu introuvable"),
    render(p) {
      if (!Store.openSlug(p.slug)) return `<div class="cc-404"><div class="stack" style="display:grid;justify-items:center"><span class="empty-ico">${icon("receipt", 26)}</span><h1 class="display" style="font-size:44px">Menu introuvable</h1><p class="muted">Ce lien ne correspond à aucun commerce.</p><a class="btn btn-orange" href="#/cartes">Voir des exemples de cartes</a></div></div>`;
      const b = S().business, g = S().program, st = g.type === "stamps", m = menu().filter((x) => x.on), cs = cats(m);
      const join = `#/j/${Store.slug()}?src=menu`;
      return `<div class="cc mn-page" style="--c:${b.color}"><div class="cc-in">
        <div class="cc-top"><span class="row"><span class="t-logo" style="background:rgba(255,255,255,.16)">${b.logoImg ? `<img src="${b.logoImg}" alt="">` : esc(b.logo)}</span><b>${esc(b.name)}</b></span><span class="demo-flag" style="position:static">Démo</span></div>
        <div><h1 class="jn-h" style="margin:0">${st ? "Nos prestations" : "La carte"}</h1><p class="tiny" style="opacity:.75;margin:6px 0 0">${m.length} article${m.length > 1 ? "s" : ""} disponible${m.length > 1 ? "s" : ""} aujourd'hui · prix en dirhams</p></div>
        <a class="mn-club" href="${join}"><span class="e">🎁</span><span class="grow"><b>Rejoignez le club ${esc(b.name)}</b><small>${st ? `1 tampon par passage${g.minPurchase ? ` dès ${g.minPurchase} DH` : ""} · ${g.stampsGoal} tampons = 1 récompense` : `${g.earnRate} point tous les ${g.earnPer} DH · carte gratuite`}</small></span>${icon("arrow", 16)}</a>
        ${cs.length > 1 ? `<nav class="mn-tabs" aria-label="Catégories">${cs.map((c, i) => `<button data-go="mc${i}">${esc(c)}</button>`).join("")}</nav>` : ""}
        ${cs.map((c, i) => `<section class="cc-panel mn-sec" id="mc${i}"><h3>${esc(c)}</h3>${m.filter((x) => x.cat === c).map((x) => `<div class="mn-item"><div class="grow"><b>${esc(x.name)}</b>${x.tag ? ` <span class="chip chip-orange">${esc(x.tag)}</span>` : ""}${x.desc ? `<p>${esc(x.desc)}</p>` : ""}${earn(x.price) ? `<small class="mn-earn">+${earn(x.price)} pt${earn(x.price) > 1 ? "s" : ""} de fidélité</small>` : ""}</div><b class="mn-price">${price(x.price)}</b></div>`).join("")}</section>`).join("") || `<div class="cc-panel center"><p class="muted" style="margin:0">Le menu est en cours de mise à jour.</p></div>`}
        <p class="cc-foot">Menu propulsé par ${CONFIG.brand.name} · prototype : articles et prix de démonstration · <a href="#/">Créer le menu de mon commerce</a></p>
      </div></div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { const el = root.querySelector("#" + b.dataset.go); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
      // Live: when the owner hides an item in another tab, the menu updates here.
      return Store.subscribe((src) => src === "remote" && Router.render());
    },
  };

  Dash.menuLink = menuLink;
})();
