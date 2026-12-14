/* ============================================================
   UI kit — helpers shared by every screen.
   ============================================================ */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Icons (simple 24px stroke set) ---------- */
  const P = {
    arrow: "M5 12h14M13 6l6 6-6 6", arrowL: "M19 12H5M11 6l-6 6 6 6", check: "M5 12.5l4.5 4.5L19 7", x: "M6 6l12 12M18 6L6 18", plus: "M12 5v14M5 12h14", minus: "M5 12h14",
    menu: "M4 7h16M4 12h16M4 17h16", wallet: "M4 7a2 2 0 012-2h11v4M4 7v10a2 2 0 002 2h13V9H6a2 2 0 01-2-2zM16 14h.01", gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10 3 8 4s0 3 4 3zm0 0s2-4 4-3 0 3-4 3z",
    palette: "M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15.5 15H18a3 3 0 003-3c0-5-4-9-9-9zM7.5 11h.01M10 7.5h.01M15 7.5h.01",
    pin: "M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z", share: "M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
    scan: "M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M7 12h10", wifiOff: "M2 2l20 20M8.5 16.5a5 5 0 017 0M5 12.9a10 10 0 015.2-2.8M19 12.9a10 10 0 00-2.4-1.7M2 8.8a15 15 0 014.2-2.6M22 8.8A15 15 0 0011 5.1M12 20h.01",
    lock: "M6 11h12v10H6zM8 11V7a4 4 0 018 0v4", school: "M2 9l10-5 10 5-10 5zM6 11v5c0 1 3 3 6 3s6-2 6-3v-5M22 9v6", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7z", mail: "M3 6h18v12H3zM3 7l9 6 9-6", users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7.5M22 21a7 7 0 00-4-6.3", star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
    sparkles: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8zM5 2l.6 1.4L7 4l-1.4.6L5 6l-.6-1.4L3 4l1.4-.6z",
    home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10", card: "M3 6h18v12H3zM3 10h18M7 15h4", receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4", megaphone: "M3 10v4h4l7 5V5L7 10zM18 8a5 5 0 010 8",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    store: "M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6", code: "M8 7l-5 5 5 5M16 7l5 5-5 5", logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11", search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5",
    bell: "M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4", eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", eyeOff: "M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.1M6.6 6.6A17 17 0 002 12s3.5 7 10 7a9.7 9.7 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2",
    upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2", book: "M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6", handshake: "M2 12l4-4 4 2 3-2 4 1 5 3M6 8l-4 4 6 6 2-1 2 2 2-1 2 2 5-5M9 15l2-2M12 17l2-2", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", filter: "M3 5h18l-7 8v6l-4 2v-8z", download: "M12 4v12M7 11l5 5 5-5M4 20h16",
    phone: "M7 2h10v20H7zM11 18h2", nfc: "M6 8.5a5 5 0 010 7M9.5 6a9 9 0 010 12M13 3.5a13 13 0 010 17M17 2a16 16 0 010 20", qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2h-2z",
    refresh: "M20 11a8 8 0 00-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0014.6 4.5L20 16M20 20v-4h-4", undo: "M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3", trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
    building: "M4 21V4h11v17M15 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18", ticket: "M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z", pulse: "M3 12h4l3-8 4 16 3-8h4",
    dots: "M5 12h.01M12 12h.01M19 12h.01", chevron: "M9 6l6 6-6 6", chevronD: "M6 9l6 6 6-6", key: "M15 7a4 4 0 11-3.9 4.9L4 19v2h3v-2h2v-2h2l1.1-1.1A4 4 0 0115 7zM16 10h.01", whatsapp: "M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1.1zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z",
    apple: "M16 3c-1 .1-2.2.8-2.9 1.6-.6.7-1.1 1.8-.9 2.8 1.1 0 2.2-.7 2.9-1.5.6-.8 1-1.8.9-2.9zM12.2 7.6c-.9 0-2-.7-3.1-.7C7 6.9 5 8.6 5 11.8c0 2 .8 4.2 1.8 5.6.8 1.2 1.6 2.3 2.7 2.3s1.4-.7 2.7-.7 1.6.7 2.7.7 1.9-1.1 2.6-2.2c.5-.8.9-1.6 1.1-2.4-2.5-1-2.8-4.8-.3-6.1-.8-1.1-2-1.7-3.2-1.7-1.2 0-2.2.7-2.9.7z",
    instagram: "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM17.5 6.5h.01",
    google: "M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5c-.2 1.2-.9 2.2-1.9 2.8v2.4h3.1c1.8-1.7 2.8-4.1 2.8-6.9zM12 21c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.8.6-1.9.9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5A9.5 9.5 0 0012 21zM6.7 13.3a5.6 5.6 0 010-3.6V7.2H3.5a9.5 9.5 0 000 8.6zM12 6.4c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 003.5 7.2l3.2 2.5C7.4 7.5 9.5 6.4 12 6.4z",
  };
  function icon(name, size = 18, cls = "") {
    const d = P[name] || P.dots;
    const fill = name === "apple" || name === "google";
    return `<svg class="ico ico-${name} ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  /* ---------- Formatting ---------- */
  const nf = new Intl.NumberFormat("fr-FR");
  const num = (n) => nf.format(Math.round(n)).replace(/ | /g, " ");
  const money = (n, u = "DH") => num(n) + " " + u;
  const date = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  const dateTime = (t) => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const monthYear = (t) => new Date(t).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  function ago(t) {
    if (!t) return "jamais";
    const s = (Date.now() - t) / 1000;
    if (s < 0) { const d = Math.ceil(-s / 86400); return "dans " + d + " j"; }
    if (s < 60) return "à l'instant";
    if (s < 3600) return "il y a " + Math.floor(s / 60) + " min";
    if (s < 86400) return "il y a " + Math.floor(s / 3600) + " h";
    const d = Math.floor(s / 86400);
    return d === 1 ? "hier" : "il y a " + d + " j";
  }
  const initials = (n) => n.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  const avatarColor = (n) => ["#F85B04", "#161514", "#0F6B4F", "#5B2A4E", "#1E3A8A", "#B3261E", "#8A3B12", "#0E7490"][[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 8];
  const avatar = (n, size = 34) => `<span class="avatar" style="width:${size}px;height:${size}px;background:${avatarColor(n)};font-size:${size * .38}px">${esc(initials(n))}</span>`;

  /* ---------- Toasts ---------- */
  function toast(title, msg = "", type = "info") {
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = `<div class="t-ico">${icon(type === "error" ? "x" : type === "success" ? "check" : "bolt", 14)}</div><div><b>${esc(title)}</b>${msg ? `<span>${esc(msg)}</span>` : ""}</div>`;
    $("#toasts").appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 320); }, type === "error" ? 4600 : 3200);
  }

  /* ---------- Modal / drawer ---------- */
  function modal({ title = "", sub = "", body = "", foot = "", wide = false, drawer = false, onMount, onClose } = {}) {
    const back = document.createElement("div");
    back.className = "modal-back" + (drawer ? " drawer-back" : "");
    back.innerHTML = `<div class="modal${wide ? " wide" : ""}${drawer ? " drawer" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><div><h3>${title}</h3>${sub ? `<p class="muted tiny" style="margin:6px 0 0">${sub}</p>` : ""}</div><button class="icon-btn" data-close aria-label="Fermer">${icon("x", 16)}</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}</div>`;
    let closed = false;
    const close = () => { if (closed) return; closed = true; back.classList.add("out"); setTimeout(() => back.remove(), 200); document.removeEventListener("keydown", onKey); onClose && onClose(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    back.addEventListener("mousedown", (e) => { if (e.target === back) close(); });
    back.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    $("#modal-root").appendChild(back);
    const m = back.querySelector(".modal");
    setTimeout(() => { const f = m.querySelector("input,select,textarea"); f && f.focus(); }, 60);
    onMount && onMount(m, close);
    return { el: m, close };
  }
  function confirmDialog({ title, text, confirm = "Confirmer", danger = false }) {
    return new Promise((res) => {
      let answered = false;
      const { close } = modal({
        title, body: `<p style="margin:0" class="muted">${text}</p>`,
        foot: `<button class="btn btn-soft" data-no>Annuler</button><button class="btn ${danger ? "btn-danger" : "btn-orange"}" data-yes>${confirm}</button>`,
        onMount(m, c) {
          m.querySelector("[data-yes]").onclick = () => { answered = true; c(); res(true); };
          m.querySelector("[data-no]").onclick = () => c();
        },
        onClose() { if (!answered) res(false); },
      });
    });
  }

  /* ---------- Form validation ---------- */
  function validate(form, rules) {
    let ok = true;
    Object.entries(rules).forEach(([name, fn]) => {
      const inp = form.querySelector(`[name="${name}"]`); if (!inp) return;
      const f = inp.closest(".field"); const msg = fn(inp.value.trim(), inp);
      if (f) { f.classList.toggle("invalid", !!msg); const e = f.querySelector(".err"); if (e && msg) e.textContent = msg; }
      if (msg) ok = false;
    });
    const first = form.querySelector(".field.invalid .input, .field.invalid .select"); first && first.focus();
    return ok;
  }
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  /* ---------- Pseudo QR (visual only, deterministic) ---------- */
  function qr(seedStr, size = 120, fg = "#161514", bg = "#fff") {
    const n = 25; let s = [...String(seedStr)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
    const cell = size / (n + 2); let rects = "";
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      if ((x === 6 || y === 6) && (x + y) % 2 === 0) { rects += `<rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${cell}" height="${cell}"/>`; continue; }
      if (r() > .52) rects += `<rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${cell + .3}" height="${cell + .3}"/>`;
    }
    const f = (x, y) => `<rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${7 * cell}" height="${7 * cell}" rx="${cell * 1.4}"/><rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${5 * cell}" height="${5 * cell}" rx="${cell}" fill="${bg}"/><rect x="${(x + 3) * cell}" y="${(y + 3) * cell}" width="${3 * cell}" height="${3 * cell}" rx="${cell * .6}"/>`;
    return `<svg class="qr" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code (visuel de démonstration)"><rect width="${size}" height="${size}" fill="${bg}" rx="${cell}"/><g fill="${fg}">${rects}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</g></svg>`;
  }

  /* ---------- Charts (pure SVG) ---------- */
  function areaChart(series, { w = 640, h = 220, color = "#F85B04", labels = [], second = null, fmt = num } = {}) {
    const all = series.concat(second || []), max = Math.max(...all) * 1.12 || 1, pad = 28;
    const X = (i) => pad + (i * (w - pad * 2)) / (series.length - 1), Y = (v) => h - pad - (v / max) * (h - pad * 2);
    const line = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
    const id = "g" + Math.random().toString(36).slice(2, 7);
    const grid = [0, .25, .5, .75, 1].map((p) => `<line x1="${pad}" x2="${w - pad}" y1="${Y(max / 1.12 * p)}" y2="${Y(max / 1.12 * p)}" class="grid"/><text x="${pad - 6}" y="${Y(max / 1.12 * p) + 4}" text-anchor="end" class="axis">${fmt(max / 1.12 * p)}</text>`).join("");
    const lab = labels.map((l, i) => (i % Math.ceil(labels.length / 7) === 0 ? `<text x="${X(i)}" y="${h - 6}" text-anchor="middle" class="axis">${l}</text>` : "")).join("");
    const dots = series.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" class="pt" data-i="${i}"><title>${labels[i] || ""} : ${fmt(v)}</title></circle>`).join("");
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${grid}${lab}
      <path d="${line(series)}L${X(series.length - 1)},${h - pad}L${pad},${h - pad}Z" fill="url(#${id})" class="area"/>
      ${second ? `<path d="${line(second)}" fill="none" stroke="#161514" stroke-width="2" stroke-dasharray="5 5" opacity=".5"/>` : ""}
      <path d="${line(series)}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" class="line" pathLength="1"/>${dots}</svg>`;
  }
  function barChart(values, { labels = [], h = 200, color = "#161514", accentLast = true, fmt = num } = {}) {
    const max = Math.max(...values) || 1;
    return `<div class="bars" style="height:${h}px">${values.map((v, i) => `<div class="bar-col" title="${labels[i] || ""} : ${fmt(v)}"><span class="bar-val">${fmt(v)}</span><div class="bar" style="--h:${(v / max) * 100}%;--d:${i * 40}ms;background:${accentLast && i === values.length - 1 ? "var(--orange)" : color}"></div><span class="bar-lab">${labels[i] || ""}</span></div>`).join("")}</div>`;
  }
  function donut(parts, { size = 150, stroke = 22, center = "" } = {}) {
    const R = (size - stroke) / 2, C = 2 * Math.PI * R, tot = parts.reduce((a, p) => a + p.value, 0) || 1; let off = 0;
    const segs = parts.map((p) => { const len = (p.value / tot) * C; const s = `<circle r="${R}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${p.color}" stroke-width="${stroke}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" class="donut-seg"><title>${p.label} : ${num(p.value)}</title></circle>`; off += len; return s; }).join("");
    return `<div class="donut" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle r="${R}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="rgba(22,21,20,.07)" stroke-width="${stroke}"/>${segs}</svg><div class="donut-c">${center}</div></div>`;
  }
  function spark(values, color = "#F85B04", w = 110, h = 34) {
    const max = Math.max(...values), min = Math.min(...values), r = max - min || 1;
    const d = values.map((v, i) => `${i ? "L" : "M"}${(i * w) / (values.length - 1)},${h - 3 - ((v - min) / r) * (h - 6)}`).join("");
    return `<svg width="${w}" height="${h}" class="spark"><path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  /* ---------- Motion helpers ---------- */
  let io;
  function reveals(root = document) {
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); if (e.target.dataset.count) countUp(e.target); io.unobserve(e.target); } }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
    $$(".rv, .split-line, [data-count], .reveal-group", root).forEach((el) => io.observe(el));
  }
  // Counters animate, but always end on the exact value: if the tab is hidden or the
  // animation is cut short, a timer writes the final number (no more "131" vs "132").
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || "", suf = el.dataset.suf || "", dur = +(el.dataset.dur || 1400);
    const fmt = (v) => pre + (dec ? v.toFixed(dec).replace(".", ",") : num(Math.round(v))) + suf;
    if (reduced() || document.hidden) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(p >= 1 ? to : to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => (el.textContent = fmt(to)), dur + 150);
  }
  function tween(el, to, fmt = num, dur = 600) {
    const from = parseFloat(el.dataset.v || 0); el.dataset.v = to;
    if (reduced() || document.hidden) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(p >= 1 ? to : from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => (el.textContent = fmt(to)), dur + 150);
  }
  // 3D tilt intentionally disabled: cards stay flat, like real wallet passes.
  function tilt(el, strength = 10) {
    return;
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.setProperty("--rx", (-y * strength).toFixed(2) + "deg"); el.style.setProperty("--ry", (x * strength).toFixed(2) + "deg"); el.style.setProperty("--mx", (x + .5) * 100 + "%"); el.style.setProperty("--my", (y + .5) * 100 + "%"); });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  }
  function magnetic(root = document) {
    if (matchMedia("(pointer: coarse)").matches) return;
    $$("[data-magnetic]", root).forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
      b.addEventListener("pointerleave", () => (b.style.translate = ""));
    });
  }
  function confetti(n = 90) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#F85B04", "#161514", "#FFB26B", "#fff", "#18A058", "#F5B300"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i"); c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw"; c.style.background = cols[i % cols.length];
      c.style.setProperty("--dx", (Math.random() * 200 - 100) + "px"); c.style.setProperty("--rz", Math.random() * 900 + "deg"); c.style.setProperty("--t", 1.8 + Math.random() * 1.6 + "s");
      c.style.animationDelay = Math.random() * .4 + "s"; c.style.borderRadius = i % 3 ? "2px" : "50%";
      document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
    }
  }
  function seg(el, onChange) {
    const btns = $$("button", el); let ind = el.querySelector(".seg-ind");
    if (!ind) { ind = document.createElement("span"); ind.className = "seg-ind"; el.prepend(ind); }
    const place = (b) => { ind.style.left = b.offsetLeft + "px"; ind.style.width = b.offsetWidth + "px"; };
    btns.forEach((b) => b.addEventListener("click", () => { btns.forEach((x) => x.classList.toggle("on", x === b)); place(b); onChange && onChange(b.dataset.v, b); }));
    const on = el.querySelector("button.on") || btns[0]; on.classList.add("on");
    requestAnimationFrame(() => place(on)); setTimeout(() => place(el.querySelector("button.on")), 300);
  }
  function rangeFill(inp) { const p = ((inp.value - inp.min) / (inp.max - inp.min)) * 100; inp.style.setProperty("--p", p + "%"); }

  /* ---------- Brand logo (original mark) ---------- */
  function logo(dark = false, size = 30) {
    return `<span class="logo ${dark ? "logo-dark" : ""}"><svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="17" fill="${dark ? "#fff" : "#F85B04"}"/><path d="M19 47V17h7.5v11.5h11V17H45v30h-7.5V35.5h-11V47z" fill="${dark ? "#F85B04" : "#fff"}"/><circle cx="49" cy="15" r="5" fill="${dark ? "#161514" : "#161514"}"/></svg><b>${CONFIG.brand.name}</b></span>`;
  }

  /* ---------- Wallet card component ---------- */
  // d: { name, logo, color, accent, points, toNext, since, code, label, stamps, goal, customer, img, compact }
  // Real photographs (Unsplash, free licence) used as the pass "strip" image, like a real Apple/Google Wallet card.
  const PHOTOS = {
    pharma: "photo-1642055514517-7b52288890ec", barber: "photo-1585747860715-2ba37e788b70", nails: "photo-1632345031435-8727f6897d53",
    burger: "photo-1568901346375-23c9450c58cd", cafe: "photo-1541167760496-1628856ab772", bakery: "photo-1623334044303-241021148842",
    optic: "photo-1759910546772-73e4bb7fdadd", spa: "photo-1600334089648-b0d9d3028eb2", restaurant: "photo-1517248135467-4c7edcad34c4",
    beauty: "photo-1630843599725-32ead7671867", retail: "photo-1545038500-1df28978d761", other: "photo-1764584503115-3fca2f40700a",
    pharmacy: "photo-1642055514517-7b52288890ec", counter: "photo-1764584503115-3fca2f40700a", barista: "photo-1507914372368-b2b085b925a1",
  };
  const photo = (key, w = 600, h = 240) => { const id = PHOTOS[key] || key; return id && id.startsWith("photo-") ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70` : ""; };
  function walletCard(d, opts = {}) {
    if (/\bwc-google\b/.test(opts.cls || "")) return googleCard(d, opts);
    const stampsMode = d.stamps != null && d.goal;
    const src = d.photo || (d.img ? photo(d.img) : "");
    const img = src ? `<img class="wc-img" src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : `<div class="wc-img wc-img-plain" style="background:linear-gradient(135deg, ${d.color}, ${shade(d.color, -30)})"></div>`;
    const big = stampsMode
      ? `<div class="wc-stamps">${Array.from({ length: d.goal }, (_, i) => `<i class="${i < d.stamps ? "on" : ""}" style="--i:${i}">${i < d.stamps ? `<svg viewBox="0 0 24 24" width="13" height="13"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}</i>`).join("")}</div>`
      : `<div class="wc-big"><span class="wc-pts" ${opts.count ? `data-count="${d.points}"` : ""}>${opts.count ? 0 : num(d.points)}</span><small>${esc(d.unit || "POINTS")}</small></div>`;
    return `<div class="wcard ${opts.cls || ""}" style="--c:${d.color};--a:${d.accent || "#F85B04"}">
      <div class="wc-head"><span class="wc-logo">${d.logoImg ? `<img src="${d.logoImg}" alt="">` : esc(d.logo || "★")}</span><b class="wc-name">${esc(d.name || "Votre commerce")}</b>${opts.badge ? `<span class="wc-badge">${opts.badge}</span>` : ""}</div>
      <div class="wc-hero">${img}${big}</div>
      <div class="wc-fields">
        <div><small>${d.customer ? "MEMBRE" : "CODE CLIENT"}</small><b>${esc(d.customer || d.code || "H-XXXXXX")}</b></div>
        <div><small>${stampsMode ? "PROCHAINE" : "IL VOUS MANQUE"}</small><b>${stampsMode ? esc(d.reward || "Récompense") : (d.toNext ? num(d.toNext) + " pts" : d.ready ? "Prête 🎁" : "—")}</b></div>
        <div><small>DEPUIS</small><b>${esc(d.since || "aujourd'hui")}</b></div>
      </div>
      ${opts.noQr ? "" : `<div class="wc-qr">${qr(d.code || d.name || "x", opts.qrSize || 92)}<small>${d.customer ? esc(d.code) : "Votre carte de fidélité"}</small></div>`}
      ${opts.info ? `<span class="wc-info" aria-hidden="true">i</span>` : ""}
      <span class="wc-shine" aria-hidden="true"></span>
    </div>`;
  }

  /* Google Wallet loyalty pass: issuer row, program title, two fields, barcode, hero image at the bottom. */
  function googleCard(d, opts = {}) {
    const stampsMode = d.stamps != null && d.goal;
    const src = d.photo || (d.img ? photo(d.img, 600, 220) : "");
    const extra = (opts.cls || "").replace(/\bwc-google\b/, "");
    return `<div class="wcard gcard ${extra}" style="--c:${d.color};--a:${d.accent || "#F85B04"}">
      <div class="gc-top"><span class="gc-logo">${d.logoImg ? `<img src="${d.logoImg}" alt="">` : esc(d.logo || "★")}</span><span class="gc-issuer">${esc(d.name || "Votre commerce")}</span></div>
      <div class="gc-title">${esc(d.program || "Carte de fidélité")}</div>
      <div class="gc-rows"><div><small>${stampsMode ? "Tampons" : "Points"}</small><b>${stampsMode ? `${d.stamps} / ${d.goal}` : `<span class="wc-pts" ${opts.count ? `data-count="${d.points}"` : ""}>${opts.count ? 0 : num(d.points)}</span>`}</b></div>
        ${d.ready ? `<div><small>Récompense prête 🎁</small><b>${esc(d.ready)}</b></div>` : `<div><small>Prochaine récompense</small><b>${d.toNext ? `${esc(d.reward || "")} · encore ${num(d.toNext)}` : esc(d.reward || "Récompense")}</b></div>`}</div>
      ${stampsMode ? `<div class="gc-stamps">${Array.from({ length: d.goal }, (_, i) => `<i class="${i < d.stamps ? "on" : ""}"></i>`).join("")}</div>` : ""}
      ${opts.noQr ? "" : `<div class="gc-qr">${qr(d.code || d.name || "x", opts.qrSize || 92)}</div><div class="gc-id">${d.customer ? `<b>${esc(d.customer)}</b>` : ""}<span>${esc(d.code || "H-XXXXXX")}</span></div>`}
      ${src ? `<div class="gc-hero"><img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.parentElement.remove()"></div>` : ""}
    </div>`;
  }

  /* Back of the pass (what the customer sees after tapping "i" in Apple Wallet / "Détails" in Google Wallet). */
  function cardBack(d, info = {}, opts = {}) {
    const rows = [
      ["Comment ça marche", info.rule],
      ["Récompenses", info.rewards],
      ["Bonus", info.bonus],
      ["Adresse", info.address],
      ["Votre avis compte", info.review],
      ["Mises à jour", "Votre solde se met à jour automatiquement après chaque passage. Les messages s'affichent sur l'écran verrouillé."],
      ["Conditions", info.terms],
      ["Contact", info.contact],
    ].filter((r) => r[1]);
    return `<div class="wcard wback ${opts.cls || ""}" style="--c:${d.color}">
      <div class="wb-head"><span class="wc-logo">${d.logoImg ? `<img src="${d.logoImg}" alt="">` : esc(d.logo || "★")}</span><b>${esc(d.name || "Votre commerce")}</b><span class="wb-ok">${opts.google ? "Détails" : "OK"}</span></div>
      <div class="wb-switch"><span>Mises à jour automatiques</span><i class="on"></i></div>
      ${rows.map(([k, v]) => `<div class="wb-row"><small>${k}</small><p>${v}</p></div>`).join("")}
      <p class="wb-foot">Carte émise par ${esc(d.name || "")} · propulsée par ${esc(CONFIG.brand.name)}</p>
    </div>`;
  }

  /* "3/1" or "3 janvier" → "3 janvier" (birthday without the year). */
  function bday(v) {
    if (!v) return "";
    const m = String(v).match(/^(\d{1,2})\/(\d{1,2})$/);
    if (!m) return String(v);
    return new Date(2000, +m[2] - 1, +m[1]).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  }
  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct < 0 ? c : 255 - c))));
    return "#" + [f(r), f(g), f(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  window.UI = { $, $$, esc, icon, num, money, date, dateTime, monthYear, ago, initials, avatar, toast, modal, confirmDialog, validate, isEmail, qr, areaChart, barChart, donut, spark, reveals, countUp, tween, tilt, magnetic, confetti, seg, rangeFill, logo, walletCard, googleCard, cardBack, bday, shade, photo };
})();
