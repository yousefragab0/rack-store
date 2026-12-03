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
  document.getElementById("count").textContent = list.length + " pieces";
  let tabs = '<a href="shop.html?c=all"' + (cat === "all" ? ' class="on"' : '') + '>All</a>';
  Object.keys(CATEGORIES).forEach(function (k) {
    tabs += '<a href="shop.html?c=' + k + '"' + (k === cat ? ' class="on"' : '') + '>' + CATEGORIES[k].title + '</a>';
  });
  document.getElementById("tabs").innerHTML = tabs;

  const viewport = document.getElementById("viewport");
  const track = document.getElementById("track");
  const items = [];
  list.forEach(function (p, i) {
    const it = document.createElement("div");
    it.className = "item";
    it.tabIndex = 0;
    it.dataset.type = p.type;
    it.setAttribute("role", "button");
    it.setAttribute("aria-label", p.name + ", " + fmt(p.price));
    const sw = document.createElement("div");
    sw.className = "sway";
    sw.style.setProperty("--d", (-i * 0.9) + "s");
    sw.appendChild(garmentNode(variant(p, 0, "front"), { rack: true }));
    it.appendChild(sw);
    track.appendChild(it);
    items.push({ el: it, p: p });
    let timer = null;
    function activate() {
      if (it._dragged) return;
      if (timer) { clearTimeout(timer); timer = null; quickAdd(p, it); }
      else timer = setTimeout(function () { timer = null; openCard(p, it); }, 260);
    }
    it.addEventListener("click", activate);
    it.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); openCard(p, it); } });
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
  function quickAdd(p, itemEl) { closeCard(); addWithFly(p, CC(p).defaultSize, itemEl, p.colors[0].name); }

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
  function openCard(p, el) {   // a click opens the product page straight away (no spin) (fitting room)
    location.href = "product.html?id=" + p.id;
  }
  function closeCard(keepOpenState) {
    card.classList.remove("open");
    items.forEach(function (o) {
      if (o.el.classList.contains("picked")) {
        o.el.classList.remove("picked");
        if (ci !== 0 || view !== "front") setArt(o.el, o.p, 0, "front", false);   // put the default colour back on the rack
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
