(function () {
  const params = new URLSearchParams(location.search);
  let cat = params.get("c");
  if (cat !== "all" && !CATEGORIES[cat]) cat = "hoodies";
  const ORDER = Object.keys(CATEGORIES);
  const list = cat === "all"
    ? products.slice().filter(function (p) { return !p.hide; }).sort(function (a, b) { return ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat); })
    : products.filter(function (p) { return p.cat === cat; });
  list.splice(0, list.length, ...list.filter(function (p) { return !p.hide; }));
  const C = { title: cat === "all" ? "All" : CATEGORIES[cat].title };
  function CC(p) { return CATEGORIES[p.cat]; }   // sizes depend on the product's own section

  buildChrome(cat);
  document.title = C.title + " | VÆRIX";
  document.getElementById("title").textContent = C.title;
  // every colour is its own piece on the rack
  const entries = [];
  list.forEach(function (p) { p.colors.forEach(function (c, k) { entries.push({ p: p, c: k }); }); });
  document.getElementById("count").textContent = entries.length + " pieces";
  let tabs = '<a href="shop.html?c=all"' + (cat === "all" ? ' class="on"' : '') + '>All</a>';
  Object.keys(CATEGORIES).forEach(function (k) {
    tabs += '<a href="shop.html?c=' + k + '"' + (k === cat ? ' class="on"' : '') + '>' + CATEGORIES[k].title + '</a>';
  });
  document.getElementById("tabs").innerHTML = tabs;

  const viewport = document.getElementById("viewport");
  const track = document.getElementById("track");
  const items = [];
  // on a phone or tablet the mannequin and the cart are not on screen next to the rack, so take the person to them
  function goTo(id) {
    if (!(window.matchMedia && window.matchMedia("(max-width: 1100px), (pointer: coarse)").matches)) return;
    const el = document.getElementById(id); if (!el || el.hidden) return;
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    if (id === "fitside" ? (r.top >= 0 && r.bottom <= vh) : (r.top >= (document.getElementById("nav") ? document.getElementById("nav").offsetHeight : 0) && r.top < vh * .5)) return;   // already in view
    const nav = document.getElementById("nav"), nh = nav ? nav.offsetHeight : 0;   // the menu bar is fixed, so keep the target clear of it
    const y = id === "fitside" ? r.top + scrollY - Math.max(nh + 8, (vh - r.height) / 2) : r.top + scrollY - nh - 12;
    try { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
  }
  entries.forEach(function (e, i) {
    const p = e.p, c0 = e.c;
    const it = document.createElement("div");
    it.className = "item";
    it.tabIndex = 0;
    it.dataset.type = p.type;
    it.setAttribute("role", "button");
    it.setAttribute("aria-label", p.name + " " + p.colors[c0].name + ", " + fmt(p.price));
    const sw = document.createElement("div");
    sw.className = "sway";
    sw.style.setProperty("--d", (-i * 0.9) + "s");
    sw.appendChild(garmentNode(variant(p, c0, "front"), { rack: true }));
    const rt = document.createElement("div"); rt.className = "rtag"; rt.innerHTML = "<small>EGP</small>" + p.price.toLocaleString("en-US");
    sw.querySelector(".art").appendChild(rt);
    if (i >= 4) Array.prototype.forEach.call(sw.querySelectorAll("img"), function (im) { im.loading = "lazy"; im.decoding = "async"; });   // the pieces far along the rail load when you get near them
    it.appendChild(sw);
    const acts = document.createElement("div"); acts.className = "acts";
    const mk = function (cls, label, svg, fn) {
      const b = document.createElement("button"); b.type = "button"; b.className = "act " + cls; b.setAttribute("aria-label", label); b.innerHTML = svg;
      b.addEventListener("click", function (ev) { ev.stopPropagation(); if (it._dragged) return; fn(b); });
      b.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
      acts.appendChild(b); return b;
    };
    const wearB = mk("wear", "Try it on the mannequin", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.4"/><path d="M5 21v-2.5a5.5 5.5 0 0 1 5.5-5.5h3a5.5 5.5 0 0 1 5.5 5.5V21"/></svg>', function () { window.mqTry(p, c0); goTo("fitside"); });
    if (!(p.colors[c0].mq || p.colors[c0].look)) wearB.classList.add("off");
    mk("buy", "Add to cart", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1.1 11.5H6.1L5 8.5z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/><path class="ck" d="M9.2 14.2l2.1 2.1 3.6-3.9"/></svg>', function () { openPov(i); });   // the bag opens the product page: pick the size, then add to cart
    it.appendChild(acts);
    if (allOut(p, p.colors[c0])) { it.classList.add("soldout"); const st = document.createElement("div"); st.className = "sold-tag"; st.textContent = "SOLD OUT"; it.appendChild(st); }
    track.appendChild(it);
    items.push({ el: it, p: p, c: c0 });
    function activate() {
      if (it._dragged) return;
      openPov(i);                      // one tap opens the product (no more accidental add on double tap)
    }
    it.addEventListener("click", activate);
    it.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); openPov(i); } });
  });

  // ---- drag with inertia ----
  let x = 0, vx = 0, down = false, startX = 0, startPX = 0, moved = 0, lastX = 0, lastT = 0, lean = 0;
  function bounds() {
    const total = track.scrollWidth, vw = viewport.clientWidth;
    return total <= vw ? { min: (vw - total) / 2, max: (vw - total) / 2 } : { min: vw - total, max: 0 };
  }
  function clamp(v) { const b = bounds(); return Math.max(b.min, Math.min(b.max, v)); }
  x = clamp(0);
  viewport.addEventListener("pointerdown", function (e) {
    down = true; moved = 0; startX = lastX = e.clientX; startPX = x; vx = 0; lastT = performance.now();
    viewport.classList.add("drag");
  });
  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) closeCard();
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vx = (e.clientX - lastX) / dt * 16; lastX = e.clientX; lastT = now;
    x = startPX + dx;
    const b = bounds();
    if (x > b.max) x = b.max + (x - b.max) * 0.35;
    if (x < b.min) x = b.min + (x - b.min) * 0.35;
  });
  function up() {
    if (!down) return;
    down = false; viewport.classList.remove("drag");
    if (moved > 6) { items.forEach(function (o) { o.el._dragged = true; }); setTimeout(function () { items.forEach(function (o) { o.el._dragged = false; }); }, 60); }
  }
  // touch screens: the garment under your finger turns to face you (like the video)
  let facingEl = null;
  function faceUnder(e) {
    if (e.pointerType === "mouse") return;
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const it = t && t.closest && t.closest(".item");
    if (it && it !== facingEl) { if (facingEl) facingEl.classList.remove("facing"); facingEl = it; it.classList.add("facing"); }
  }
  viewport.addEventListener("pointerdown", faceUnder);
  viewport.addEventListener("pointermove", faceUnder);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  viewport.addEventListener("wheel", function (e) {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (bounds().min === bounds().max) return;
    e.preventDefault(); closeCard(); x = clamp(x - d); vx = 0;
  }, { passive: false });
  function nudge(dir) { closeCard(); vx = -dir * 22; }
  document.getElementById("prev").onclick = function () { nudge(-1); };
  document.getElementById("next").onclick = function () { nudge(1); };
  window.addEventListener("resize", function () { x = clamp(x); });

  let lastVW = 0;
  function drawRail(vw, sag) {
    const sv = document.getElementById("crail"), pth = document.getElementById("crailPath"); if (!sv) return;
    sv.setAttribute("width", vw); sv.setAttribute("height", 90); sv.setAttribute("viewBox", "0 0 " + vw + " 90");
    pth.setAttribute("d", "M-10,50 Q" + (vw / 2) + "," + (50 + 2 * sag) + " " + (vw + 10) + ",50");
  }
  let prevX = x;
  (function loop() {
    const b = bounds();
    if (!down) {
      x += vx; vx *= 0.93;
      if (Math.abs(vx) < 0.05) vx = 0;
      if (x > b.max) { x += (b.max - x) * 0.2; vx *= 0.5; }
      if (x < b.min) { x += (b.min - x) * 0.2; vx *= 0.5; }
    }
    const v = x - prevX; prevX = x;
    lean += (Math.max(-12, Math.min(12, v * 0.7)) - lean) * 0.18;
    track.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    const vw = viewport.clientWidth, SAG = vw < 700 ? 22 : 34;
    for (let i = 0; i < items.length; i++) {
      const el = items[i].el, cx = x + el.offsetLeft + el.offsetWidth / 2, u = Math.max(0, Math.min(1, cx / vw));
      el.style.setProperty("--dy", (SAG * 4 * u * (1 - u)).toFixed(1) + "px");
    }
    if (vw !== lastVW) { lastVW = vw; drawRail(vw, SAG); }
    const l = lean.toFixed(2) + "deg";
    for (let i = 0; i < items.length; i++) items[i].el.style.setProperty("--lean", l);
    requestAnimationFrame(loop);
  })();

  // ---- add to cart with a "fly to cart" animation ----
  function fly(itemEl) {
    const art = itemEl.querySelector(".art");
    const link = document.getElementById("cartLink");
    if (!art || !link) return;
    const r = art.getBoundingClientRect(), t = link.getBoundingClientRect();
    const c = art.cloneNode(true);
    c.classList.add("fly");
    c.style.left = r.left + "px"; c.style.top = r.top + "px"; c.style.width = r.width + "px";
    document.body.appendChild(c);
    const dx = t.left + t.width / 2 - (r.left + r.width / 2);
    const dy = t.top + t.height / 2 - (r.top + r.height * 0.2);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      c.style.transform = "translate(" + dx + "px," + dy + "px) scale(.1) rotate(18deg)";
      c.style.opacity = ".15";
    }); });
    setTimeout(function () { c.remove(); link.classList.add("bump"); setTimeout(function () { link.classList.remove("bump"); }, 450); }, 780);
  }
  function addWithFly(p, size, itemEl, colorName) {
    fly(itemEl);
    setTimeout(function () { addToCart(p.id, size, 1, colorName); }, 700);
    toast("Added: " + p.name + (p.colors.length > 1 ? " · " + colorName : "") + " (" + size + ")");
  }
  function quickAdd(p, itemEl, k) { closeCard(); addWithFly(p, CC(p).defaultSize, itemEl, p.colors[k || 0].name); }


  // ---- the mannequin on the rack page: click a piece and it is worn (top + bottom stay together) ----
  const MQ = { top: null, bot: null }; let sel = null;
  const byId = function (id) { return products.find(function (x) { return x.id === id; }); };
  const isBot = function (p) { return p.type === "pants"; };
  const worn = function (c) { return !!(c && (c.mq || c.look)); };
  const MQL = ["mqFull", "mqFull2", "mqOver", "mqOver2"];
  let mqView = "f", mqHas = false, mqLastPv = "front";
  const cutOf = function (c) { return c && c.look ? "w-" + c.look.replace(/^look-/, "").replace(/\.jpg$/, ".webp") : ""; };
  const g = function (id) { return document.getElementById(id); };
  function mqBody() {
    let H = 175, W = 70;
    try { H = +localStorage.getItem("vx_h") || 175; W = +localStorage.getItem("vx_w") || 70; } catch (e) {}
    const sy = H / 175, bmi = W / Math.pow(H / 100, 2), wf = Math.max(0.78, Math.min(1.5, 1 + (bmi - 22.5) * 0.04)) * Math.pow(sy, 0.6);
    g("mqIn").style.transform = "scale(" + wf.toFixed(3) + "," + sy.toFixed(3) + ")";
  }
  // the two big layers (mqFull, mqOver) have a twin each: a new photo fades in over the old one instead of popping
  const FADE = { mqFull: 1, mqOver: 1 };
  function setLay(id, src) {
    if (FADE[id]) return fadeLay(id, src);
    const im = g(id);
    if (!src) { im.removeAttribute("src"); im.style.display = "none"; return; }
    if (im.getAttribute("src") !== src) im.src = src;
    im.style.display = "block";
  }
  function fadeLay(id, src) {
    const a = g(id), b = g(id + "2"), front = a.dataset.f === "2" ? b : a, back = front === a ? b : a;
    if (!src) { [a, b].forEach(function (e) { e.removeAttribute("src"); e.style.display = "none"; e.style.opacity = ""; }); return; }
    if (front.getAttribute("src") === src && front.style.display === "block") return;
    if (front.style.display !== "block") {   // nothing on screen yet: just show it
      front.src = src; front.style.display = "block"; front.style.transition = "none"; front.style.opacity = "1"; back.style.display = "none"; return;
    }
    back.style.transition = "none"; back.style.opacity = "0"; back.style.display = "block"; back.src = src;
    a.dataset.f = back === b ? "2" : "1";
    const go = function () {
      if ((a.dataset.f === "2" ? b : a) !== back) return;   // a newer photo already took over
      back.style.transition = "opacity .12s linear"; back.style.opacity = "1";
      front.style.transition = "opacity .12s linear"; front.style.opacity = "0";
      setTimeout(function () { if (front !== (a.dataset.f === "2" ? b : a)) front.style.display = "none"; }, 170);
    };
    if (back.decode) back.decode().then(go, go); else back.onload = go;
  }
  // a small sign on the mannequin that says it turns: it shows up as soon as the mannequin wears something
  // the ring around the mannequin says "it turns": it is there while the mannequin wears something, and it is gone for good the first time you turn it
  let ringGone = false;
  try { ringGone = sessionStorage.getItem("vx_turned") === "1"; } catch (e) {}
  function mqBadge(on) {
    const box = g("mq"); if (!box) return;
    let b = box.querySelector(".turn-sign");
    if (!b) {
      b = document.createElement("div"); b.className = "turn-sign"; b.setAttribute("aria-hidden", "true");
      b.innerHTML = '<svg viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"><ellipse class="rg" cx="100" cy="22" rx="96" ry="16"/><path class="ar" d="M95 33l9 5-9 5"/></svg>';
      box.appendChild(b);
      let x0 = null;
      box.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; });
      box.addEventListener("pointermove", function (ev) {
        if (x0 === null || Math.abs(ev.clientX - x0) < 5) return;
        x0 = null; ringGone = true; try { sessionStorage.setItem("vx_turned", "1"); } catch (e) {}
        b.classList.remove("show");
      });
      box.addEventListener("pointerup", function () { x0 = null; });
    }
    b.classList.toggle("show", !!on && !ringGone);
  }
  const mqPre = {};
  function mqRender() {
    const tc = MQ.top ? MQ.top.p.colors[MQ.top.c] : null, bc = MQ.bot ? MQ.bot.p.colors[MQ.bot.c] : null;
    const sc = mqScene(tc, bc, mqView);
    const fullSrc = sc ? sc.base : (MQ.top ? fullOf(tc, bc) : (MQ.bot ? fullBotOf(bc) : ""));
    setLay("mqFull", fullSrc);
    setLay("mqOver", sc ? sc.over : "");
    g("mqBase").style.display = fullSrc ? "none" : "block";
    setLay("mqBot", fullSrc ? "" : (MQ.bot ? cutOf(bc) : ""));
    setLay("mqTop", fullSrc ? "" : (MQ.top ? cutOf(tc) : ""));
    mqHas = !!sc;
    mqBadge(mqHas);
    if (sc) {   // the other three angles load a moment later, so the one you see paints first; each set only once
      const key = (tc ? tc.name + (tc.mq || "") : "") + "|" + (bc ? bc.name + (bc.mq || "") : "");
      if (!mqPre[key]) { mqPre[key] = 1; setTimeout(function () { ["f", "b", "l", "r"].forEach(function (v) { const o = mqScene(tc, bc, v); if (!o) return; new Image().src = o.base; if (o.over) new Image().src = o.over; }); }, 700); }
    }
    const w = g("mqWear"); w.innerHTML = "";
    [["Top", "top"], ["Bottom", "bot"]].forEach(function (s) {
      const o = MQ[s[1]]; if (!o) return;
      const b = document.createElement("button"); b.type = "button";
      b.textContent = s[0] + ": " + o.p.name + " · " + o.p.colors[o.c].name;
      b.style.pointerEvents = "none";
      w.appendChild(b);
    });
    g("mqSel").textContent = (MQ.top || MQ.bot) ? "" : "Add pieces to your cart and they show up here.";
    items.forEach(function (o) {
      o.el.classList.toggle("sel", !!sel && o.p === sel.p && o.c === sel.c);
      const on = (MQ.top && MQ.top.p === o.p && MQ.top.c === o.c) || (MQ.bot && MQ.bot.p === o.p && MQ.bot.c === o.c);
      const w = o.el.querySelector(".act.wear"); if (w) w.classList.toggle("on", !!on);
    });
  }
  // the mannequin wears what is in the cart: the latest top and the latest bottom that have a fitting-room photo
  const PK = { top: null, bot: null }, TRY = { top: null, bot: null }; let PV = null;   // TRY: the piece you put on straight from the rack   // PK: the cart piece you tapped; PV: the product open in the popup
  window.mqPick = function (id, color) {
    const p = byId(id); if (!p) return; const ci = colorIndex(p, color); if (!worn(p.colors[ci])) return;
    const sl = isBot(p) ? "bot" : "top"; TRY[sl] = null;
    PK[sl] = { id: id, color: p.colors[ci].name }; mqFromCart();
  };
  window.mqTry = function (p, ci) {
    if (!worn(p.colors[ci])) return;
    const sl = isBot(p) ? "bot" : "top", t = TRY[sl];
    TRY[sl] = (t && t.p === p && t.c === ci) ? null : { p: p, c: ci };   // tap again to take it off
    mqFromCart();
  };
  function mqFromCart() {
    let top = null, bot = null, topPk = false, botPk = false, cart = [];
    try { cart = getCart(); } catch (e) {}
    cart.forEach(function (it) {
      const p = byId(it.id); if (!p) return;
      const ci = colorIndex(p, it.color); if (!worn(p.colors[ci])) return;
      const slot = isBot(p) ? "bot" : "top", o = { p: p, c: ci };
      const picked = PK[slot] && PK[slot].id === it.id && PK[slot].color === p.colors[ci].name;
      if (slot === "bot") { if (!botPk) bot = o; if (picked) { bot = o; botPk = true; } }
      else { if (!topPk) top = o; if (picked) { top = o; topPk = true; } }
    });
    if (TRY.top) top = TRY.top; if (TRY.bot) bot = TRY.bot;
    if (PV && worn(PV.p.colors[PV.c])) { if (isBot(PV.p)) bot = { p: PV.p, c: PV.c }; else top = { p: PV.p, c: PV.c }; }   // the product you are viewing: the mannequin tries it on
    if (top && bot && !!top.p.colors[top.c].mq !== !!bot.p.colors[bot.c].mq) { if (top.p.colors[top.c].mq) bot = null; else top = null; }   // the old and the new mannequin photos do not mix
    const same = function (a, b) { return (!a && !b) || (a && b && a.p === b.p && a.c === b.c); };
    const changed = !(same(top, MQ.top) && same(bot, MQ.bot));
    MQ.top = top; MQ.bot = bot; sel = null;
    Array.prototype.forEach.call(document.querySelectorAll(".cb-c"), function (d) {
      const on = !PV && ((MQ.top && MQ.top.p.id === +d.dataset.id && MQ.top.p.colors[MQ.top.c].name === d.dataset.color) || (MQ.bot && MQ.bot.p.id === +d.dataset.id && MQ.bot.p.colors[MQ.bot.c].name === d.dataset.color));
      d.classList.toggle("worn", !!on);
    });
    if (changed) { cancelAnimationFrame(mqAnim); mqBusy = false; mqAng = 0; mqView = "f"; window.mqAfterDrag && window.mqAfterDrag(); MQL.forEach(function (id) { g(id).style.transform = ""; }); }
    mqRender();
  }
  function sugSize(p) {
    let H = 175, W = 70;
    try { H = +localStorage.getItem("vx_h") || 175; W = +localStorage.getItem("vx_w") || 70; } catch (e) {}
    const L = CC(p).sizes, n = L.length, score = (W - 70) / 12 + (H - 175) / 15 * 0.5;
    const i0 = Math.max(0, Math.min(n - 1, Math.round((n - 1) / 3 * (1 + score))));
    const col = (typeof entries !== "undefined" && typeof pi !== "undefined" && entries[pi] && entries[pi].p === p) ? p.colors[entries[pi].c] : p.colors[0];
    for (let d = 0; d < n; d++) { for (const j of [i0 - d, i0 + d]) { if (j >= 0 && j < n && !isOut(col, L[j])) return L[j]; } }   // the size that fits you, or the nearest one that is in stock
    return L[i0];
  }
  (function () {
    let H = 175, W = 70;
    try { H = +localStorage.getItem("vx_h") || 175; W = +localStorage.getItem("vx_w") || 70; } catch (e) {}
    const hr = g("hR"), wr = g("wR"); hr.value = H; wr.value = W;
    const apply = function (final) {
      let h = parseInt(hr.value, 10), w = parseInt(wr.value, 10);
      if (final) { h = Math.max(150, Math.min(200, h || 175)); w = Math.max(45, Math.min(130, w || 70)); hr.value = h; wr.value = w; }
      if (!(h >= 150 && h <= 200 && w >= 45 && w <= 130)) return;       // wait until the typed number is valid
      try { localStorage.setItem("vx_h", h); localStorage.setItem("vx_w", w); } catch (e) {}
      mqBody(); mqRender();
      if (typeof pov !== "undefined" && !pov.hidden) { psize = sugSize(entries[pi].p); added = false; povRender(); }
    };
    [hr, wr].forEach(function (el) {
      el.addEventListener("input", function () { apply(false); });
      el.addEventListener("change", function () { apply(true); });
      el.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { el.blur(); } });
    });
  })();
  // ---- turn the mannequin: drag it, or tap Turn (the photos are flat, so it turns like a card in 3D) ----
  let mqAng = 0, mqAnim = 0, mqBusy = false, mqDown = false;
  const mqQuad = function () { const ts = MQ.top && MQ.top.p.colors[MQ.top.c].side, bs = MQ.bot && MQ.bot.p.colors[MQ.bot.c].side; return !!((MQ.top && !MQ.bot && ts) || (MQ.bot && !MQ.top && bs) || (MQ.top && MQ.bot && ts && bs)); };   // photos from the sides too
  function mqSetAng(a) {
    mqAng = ((a % 360) + 360) % 360;
    let view, rot, scx = 1;
    if (mqQuad()) {   // turntable: the photo narrows / widens the way a real body does while it turns, so it never stands still
      const q = Math.round(mqAng / 90), d = (mqAng - q * 90) * Math.PI / 180, ws = 0.55, c = Math.cos(d), s = Math.sin(d);
      view = ["f", "l", "b", "r"][q % 4];
      scx = q % 2 === 0 ? 1 + 0.5 * (Math.sqrt(c * c + ws * ws * s * s) - 1) : 1 + 0.2 * (Math.sqrt(ws * ws * c * c + s * s) / ws - 1);
      rot = 0;
    }
    else { const back = mqAng > 90 && mqAng < 270; view = back ? "b" : "f"; rot = back ? mqAng - 180 : (mqAng > 270 ? mqAng - 360 : mqAng); }
    if (view !== mqView) {
      mqView = view; mqRender();
      if (mqDown && typeof pov !== "undefined" && !pov.hidden && (view === "f" || view === "b")) {   // and the product picture turns with the mannequin
        const pv = view === "b" ? "back" : "front";
        if (pv !== pview && hasBack(entries[pi].p, entries[pi].c)) { pview = pv; povRender(); }
      }
    }
    MQL.forEach(function (id) { g(id).style.transform = scx !== 1 ? "scaleX(" + scx.toFixed(3) + ")" : "perspective(900px) rotateY(" + rot.toFixed(1) + "deg)"; });
  }
  function mqFollow() {   // the mannequin turns with the product picture
    if (!mqHas || pview === mqLastPv) return; mqLastPv = pview;   // only when the Front/Back of the product changes, so the mannequin never snaps while it turns
    if (mqView === "l" || mqView === "r") return;
    const want = pview === "back" ? 180 : 0, cur = mqView === "b" ? 180 : 0;
    if (cur === want) return;
    mqGo(want + 360 * Math.round((mqAng - want) / 360), 480);
  }
  function mqGo(to, ms) {
    cancelAnimationFrame(mqAnim); mqBusy = true;
    const from = mqAng, t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      mqSetAng(from + (to - from) * e);
      if (k < 1) mqAnim = requestAnimationFrame(step); else { mqBusy = false; window.mqAfterDrag && window.mqAfterDrag(); }
    })(t0);
  }
  (function () {
    const box = g("mq"); let down = false, x0 = 0, a0 = 0;
    box.addEventListener("pointerdown", function (ev) {
      if (!mqHas || ev.target.closest("button")) return;
      cancelAnimationFrame(mqAnim); mqBusy = false; mqDown = true; down = true; x0 = ev.clientX; a0 = mqAng; try { box.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    box.addEventListener("pointermove", function (ev) { if (down) mqSetAng(a0 - (ev.clientX - x0) * 0.9); });
    const up = function () {
      if (!down) return; down = false; mqDown = false; window.mqAfterDrag && window.mqAfterDrag();
    };
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  })();
  // the mannequin only turns when you drag it; scrolling the page does not turn it
  (function () {
    let off = 0, cur = 0, raf = 0;
    const target = function () { return off - (window.scrollY || document.documentElement.scrollTop || 0) * 1.2; };
    function step() {
      raf = 0;
      if (!mqHas || mqDown) return;
      const tg = target(), diff = tg - cur;
      cur = Math.abs(diff) < 0.05 ? tg : cur + diff * 0.2;
      mqSetAng(cur);
      if (cur !== tg) raf = requestAnimationFrame(step);
    }
    window.mqAfterDrag = function () { off = mqAng + (window.scrollY || 0) * 1.2; cur = mqAng; };   // after you drag it, scrolling carries on from there
    window.mqResetScroll = function () { off = 0; cur = 0; };
  })();
  window.mqFromCart = mqFromCart; mqBody(); mqFromCart();


  // ---- product view: opens inside the rack area (the mannequin stays beside it), like the reference ----
  const pov = g("pov"), showEl = g("showcase"); let pi = 0, pview = "front", psize = "M", added = false;
  function povRender() {
    const e = entries[pi], p = e.p, c = p.colors[e.c];
    g("povIdx").textContent = String(pi + 1) + " of " + entries.length;
    g("povCat").textContent = CC(p).title;
    g("povName").textContent = p.name;
    g("povPrice").textContent = "EGP " + p.price.toLocaleString("en-US");
    g("povSub").textContent = p.colors.length > 1 ? c.name : "";
    const hb = hasBack(p, e.c); if (!hb) pview = "front";
    g("povImg").src = variant(p, e.c, pview).img || "";
    PV = { p: p, c: e.c }; mqFromCart();
    mqFollow();
    const vw = g("povViews"); vw.style.display = "none";
    const dots = g("povDots"); dots.innerHTML = ""; dots.style.display = hb ? "flex" : "none";
    ["front", "back"].forEach(function (v) { const d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", v); d.textContent = v === "front" ? "Front" : "Back"; d.className = v === pview ? "on" : ""; d.onclick = function () { pview = v; povRender(); }; dots.appendChild(d); });
    Array.prototype.forEach.call(vw.children, function (b) { b.className = b.dataset.v === pview ? "on" : ""; b.onclick = function () { pview = b.dataset.v; povRender(); }; });
    const sz = g("povSizes"); sz.innerHTML = "";
    const L = CC(p).sizes; if (L.indexOf(psize) < 0) psize = sugSize(p);
    const colo = p.colors[e.c];
    if (isOut(colo, psize) && !allOut(p, colo)) { const ok = L.filter(function (z) { return !isOut(colo, z); }); if (ok.length) psize = ok[0]; }
    L.forEach(function (s) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = s; if (s === psize && !allOut(p, colo)) b.className = "on";
      if (isOut(colo, s)) { b.className = (b.className + " out").trim(); b.disabled = true; b.setAttribute("aria-label", s + " sold out"); }
      b.onclick = function () { psize = s; added = false; povRender(); }; sz.appendChild(b);
    });
    const ab = g("povAdd"), gone = allOut(p, colo);
    ab.textContent = gone ? "Sold out" : (added ? "Added to cart ✓" : "Add to Cart"); ab.classList.toggle("done", added && !gone); ab.disabled = gone; ab.classList.toggle("soldbtn", gone);
    g("povNote").textContent = worn(c) ? "" : "No fitting-room photo for this piece yet.";
  }
  const fitEl = g("fitside"), fitHome = document.createComment("mq-home");
  fitEl.parentNode.insertBefore(fitHome, fitEl);
  (function () {
    const art = g("povArt"); let sx = null, sy = 0;
    art.addEventListener("touchstart", function (ev) { sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; }, { passive: true });
    art.addEventListener("touchend", function (ev) {
      if (sx === null) return; const dx = ev.changedTouches[0].clientX - sx, dy = ev.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) || !hasBack(entries[pi].p, entries[pi].c)) return;
      pview = dx < 0 ? "back" : "front"; povRender();
    }, { passive: true });
  })();
  function openPov(i) {
    pi = (i + entries.length) % entries.length; pview = "front"; added = false;
    psize = sugSize(entries[pi].p); povRender();
    pov.hidden = false; showEl.classList.add("open");
    let slot = g("povMq"); if (!slot) { slot = document.createElement("div"); slot.id = "povMq"; slot.className = "pov-mq"; pov.appendChild(slot); }
    slot.appendChild(fitEl); try { showEl.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { window.scrollTo(0, 0); }
  }
  function closePov() { PV = null; mqFromCart(); if (fitHome.parentNode) fitHome.parentNode.insertBefore(fitEl, fitHome.nextSibling); pov.hidden = true; showEl.classList.remove("open"); }
  g("povX").onclick = closePov;
  g("povPrev").onclick = function () { openPov(pi - 1); };
  g("povNext").onclick = function () { openPov(pi + 1); };
  // the piece comes off the hanger, lifts a little, and drops into the bag at the top right
  function flyToCart() {
    try {
      const src = g("povImg"), tgt = document.querySelector("#cartLink .ci") || document.getElementById("cartLink");
      if (!src || !tgt || !src.getAttribute("src") || !src.animate) return;
      const a = src.getBoundingClientRect(), t = tgt.getBoundingClientRect();
      if (!a.width || !t.width) return;
      const fly = document.createElement("img"); fly.src = src.getAttribute("src"); fly.alt = ""; fly.setAttribute("aria-hidden", "true");
      fly.style.cssText = "position:fixed;left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px;object-fit:contain;z-index:99999;pointer-events:none;transform-origin:50% 0;filter:drop-shadow(0 12px 16px rgba(0,0,0,.55))";
      document.body.appendChild(fly);
      src.style.visibility = "hidden";   // the real one leaves the hanger
      const dx = (t.left + t.width / 2) - (a.left + a.width / 2), dy = (t.top + t.height / 2) - (a.top + a.height * .08), sc = Math.max(0.06, Math.min(0.16, t.width * 1.1 / a.width));
      const an = fly.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
        { transform: "translate(0,-22px) scale(1.04) rotate(-2deg)", opacity: 1, offset: .2, easing: "cubic-bezier(.5,0,.8,.4)" },
        { transform: "translate(" + dx * .55 + "px," + (dy * .35 - 40) + "px) scale(" + (sc + .3) + ") rotate(8deg)", opacity: 1, offset: .62 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ") rotate(14deg)", opacity: .85, offset: 1 }
      ], { duration: 950, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" });
      const done = function () {
        src.style.visibility = ""; fly.remove(); tgt.classList.remove("bagpop"); void tgt.offsetWidth; tgt.classList.add("bagpop");
        setTimeout(function () { tgt.classList.remove("bagpop"); }, 600);
      };
      an.onfinish = done; an.oncancel = done;
    } catch (err) {}
  }
  g("povAdd").onclick = function () {
    const e0 = entries[pi]; if (isOut(e0.p.colors[e0.c], psize) || allOut(e0.p, e0.p.colors[e0.c])) return;   // sold out: nothing is added
    flyToCart();
    const e = entries[pi]; addToCart(e.p.id, psize, 1, e.p.colors[e.c].name);
    toast("Added: " + e.p.name + " · " + e.p.colors[e.c].name + " (" + psize + ")");
    added = true; povRender();
    setTimeout(closePov, 900);          // back to the rack
  };
  window.addEventListener("keydown", function (ev) { if (pov.hidden) return; if (ev.key === "Escape") closePov(); if (ev.key === "ArrowLeft") openPov(pi - 1); if (ev.key === "ArrowRight") openPov(pi + 1); });

  // ---- show a colour / front / back on the garment itself ----
  function setArt(el, p, ci, view, flip) {
    const sway = el.querySelector(".sway"), old = sway.querySelector(".art");
    const fresh = garmentNode(variant(p, ci, view), { rack: true });
    old.replaceWith(fresh);
    el.classList.toggle("backview", view === "back");
    if (flip && fresh.animate) fresh.animate([{ transform: "rotateY(-90deg)" }, { transform: "rotateY(0deg)" }], { duration: 260, easing: "ease-out" });
  }

  // ---- view card (opens next to the big garment) ----
  const card = document.getElementById("vcard");
  let cur = null, curEl = null, size = "M", ci = 0, view = "front";
  function renderCard() {
    const p = cur;
    const cr = card.querySelector(".colors"); cr.innerHTML = "";
    card.querySelector(".clbl").textContent = p.colors.length > 1 ? "Color: " + p.colors[ci].name : "Color: " + p.colors[0].name;
    p.colors.forEach(function (c, i) {
      const b = document.createElement("button"); b.type = "button"; b.title = c.name; b.setAttribute("aria-label", c.name);
      b.style.background = c.hex; if (i === ci) b.className = "on";
      b.onclick = function () {
        ci = i;
        if (view === "back" && !hasBack(p, ci)) view = "front";
        setArt(curEl, p, ci, view, false); renderCard();
      };
      cr.appendChild(b);
    });
    cr.style.display = p.colors.length > 1 ? "flex" : "none";
    const vt = card.querySelector(".views");
    vt.style.display = hasBack(p, ci) ? "flex" : "none";
    Array.prototype.forEach.call(vt.children, function (b) { b.className = b.dataset.v === view ? "on" : ""; });
  }
  card.querySelectorAll(".views button").forEach(function (b) {
    b.onclick = function () {
      if (!cur || b.dataset.v === view) return;
      view = b.dataset.v; setArt(curEl, cur, ci, view, true); renderCard();
    };
  });
  function closeCard(keepOpenState) {
    card.classList.remove("open");
    items.forEach(function (o) {
      if (o.el.classList.contains("picked")) {
        o.el.classList.remove("picked");
        if (ci !== o.c || view !== "front") setArt(o.el, o.p, o.c, "front", false);   // put the default colour back on the rack
      }
    });
    cur = curEl = null; ci = 0; view = "front";
  }
  card.querySelector(".x").onclick = function () { closeCard(); };
  card.querySelector(".add").onclick = function () {
    if (!cur) return;
    const p = cur, el = curEl, s = size, cn = p.colors[ci].name;
    card.classList.remove("open");
    addWithFly(p, s, el, cn);
    setTimeout(closeCard, 60);
  };
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCard(); });
  document.addEventListener("pointerdown", function (e) {
    if (!card.classList.contains("open")) return;
    if (card.contains(e.target) || e.target.closest(".item")) return;
    closeCard();
  });
})();

/* ===== cart cards band (above the rack) ===== */
(function () {
  const band = document.createElement("div");
  band.id = "cartBand"; band.hidden = true;
  const coll = document.querySelector(".coll");
  coll.parentNode.insertBefore(band, coll);
  function renderBand() {
    const cart = getCart();
    band.innerHTML = "";
    band.hidden = !cart.length;
    cart.forEach(function (it) {
      const p = products.find(function (x) { return x.id === it.id; });
      if (!p) return;
      const d = document.createElement("div"); d.className = "cb-c"; d.dataset.id = p.id; d.dataset.color = p.colors[colorIndex(p, it.color)].name;
      d.title = "Tap to wear it"; d.onclick = function (ev) { if (ev.target.closest("button")) return; window.mqPick(p.id, it.color); };
      const th = document.createElement("div"); th.className = "cb-th";
      try { th.appendChild(garmentNode(variant(p, colorIndex(p, it.color), "front"), { hanger: false })); } catch (e) {}
      const inf = document.createElement("div"); inf.className = "cb-in";
      inf.innerHTML = '<b></b><small></small><div class="cb-q"><button type="button" class="cb-m">\u2212</button><span></span><button type="button" class="cb-p">+</button></div><button type="button" class="cb-r">Remove</button>';
      inf.querySelector("b").textContent = p.name;
      inf.querySelector("small").textContent = (it.color || "") + " \u00b7 " + it.size + " \u00b7 " + fmt(p.price * it.qty);
      inf.querySelector("span").textContent = it.qty;
      inf.querySelector(".cb-m").onclick = function () { it.qty = Math.max(1, it.qty - 1); saveCart(cart); };
      inf.querySelector(".cb-p").onclick = function () { it.qty = Math.min(20, it.qty + 1); saveCart(cart); };
      inf.querySelector(".cb-r").onclick = function () { saveCart(cart.filter(function (x) { return x !== it; })); };
      d.appendChild(th); d.appendChild(inf); band.appendChild(d);
    });
    if (cart.length) {
      const go = document.createElement("a"); go.className = "cb-go"; go.href = "cart.html";
      go.textContent = "Checkout \u00b7 " + fmt(cartTotal());
      band.appendChild(go);
    }
  }
  const ub = updateBadge;
  updateBadge = function () { ub(); renderBand(); if (window.mqFromCart) window.mqFromCart(); };
  renderBand();
})();
