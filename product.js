(function () {
  const list = products.filter(function (p) { return !p.hide; });
  const q = new URLSearchParams(location.search);
  let cur = list.find(function (p) { return String(p.id) === q.get("id"); }) || list[0];
  let ci = Math.max(0, Math.min(cur.colors.length - 1, parseInt(q.get("color"), 10) || 0));
  let view = "front", size = CATEGORIES[cur.cat].defaultSize;
  let top = null, bottom = null;                 // what the mannequin wears: {p, ci, view}
  const $ = function (id) { return document.getElementById(id); };
  const isBottom = function (p) { return p.type === "pants"; };

  buildChrome(cur.cat);

  // where each piece sits on the mannequin (the figure is 300 x 620 units)
  const FIG = { w: 300, h: 620 };
  function place(img, p) {
    const apply = function () {
      let w, t, h;
      if (isBottom(p)) { h = 312; t = 268; w = h * img.naturalWidth / img.naturalHeight; }
      else { w = p.type === "hoodie" ? 272 : 256; t = p.type === "hoodie" ? 78 : 94; h = w * img.naturalHeight / img.naturalWidth; }
      img.style.left = ((FIG.w - w) / 2 / FIG.w * 100) + "%";
      img.style.top = (t / FIG.h * 100) + "%";
      img.style.width = (w / FIG.w * 100) + "%";
      img.style.height = (h / FIG.h * 100) + "%";
      img.classList.remove("drop"); void img.offsetWidth; img.classList.add("drop");
    };
    if (img.complete && img.naturalWidth) apply(); else img.onload = apply;
  }
  let f3 = null;
  try { if (window.Fit3D && window.TEX) { f3 = Fit3D($("fig")); $("fig").classList.add("is3d"); $("fig").appendChild(f3.canvas); $("hint3d").style.display = "block"; } } catch (e) { f3 = null; }
  if (f3) {
    let H = 175, W = 70;
    try { H = +localStorage.getItem("vx_h") || 175; W = +localStorage.getItem("vx_w") || 70; } catch (e) {}
    const hr = $("hRange"), wr = $("wRange");
    hr.value = H; wr.value = W; $("bodySet").style.display = "block";
    const upd = function () {
      H = +hr.value; W = +wr.value; $("hOut").textContent = H + " cm"; $("wOut").textContent = W + " kg";
      f3.setBody(H, W); try { localStorage.setItem("vx_h", H); localStorage.setItem("vx_w", W); } catch (e) {}
    };
    const upd2 = function () { upd(); size = sug(); renderInfo(); };
    hr.oninput = upd2; wr.oninput = upd2; upd();
  }
  function sug() {
    const L = CATEGORIES[cur.cat].sizes, n = L.length, H = +$("hRange").value, W = +$("wRange").value;
    const score = (W - 70) / 12 + (H - 175) / 15 * 0.5;
    const idx = Math.max(0, Math.min(n - 1, Math.round((n - 1) / 3 * (1 + score))));
    return L[idx];
  }
  function dress3() {
    const t = top && { p: top.p, img: variant(top.p, top.ci, top.view).img, back: (top.p.colors[top.ci] || {}).back, hex: top.p.colors[top.ci].hex };
    const b = bottom && { p: bottom.p, img: variant(bottom.p, bottom.ci, "front").img };
    f3.setOutfit(t, b);
    f3.turn(view === "back" ? Math.PI : 0);
    renderPicks();
  }
  function dress() {
    if (f3) return dress3();
    [["wTop", top], ["wBottom", bottom]].forEach(function (s) {
      const img = $(s[0]), w = s[1];
      if (!w) { img.removeAttribute("src"); img.style.display = "none"; return; }
      const src = variant(w.p, w.ci, w.view).img;
      img.style.display = "block";
      if (img.getAttribute("src") !== src) { img.onload = null; img.src = src; }
      place(img, w.p);
    });
    $("defTop").style.display = top ? "none" : "block";
    $("defBottom").style.display = bottom ? "none" : "block";
    renderPicks();
  }
  function wear(p, c, v) { if (isBottom(p)) bottom = { p: p, ci: c, view: v || "front" }; else top = { p: p, ci: c, view: v || "front" }; }

  function select(p, c) {
    cur = p; ci = c || 0; view = "front"; size = CATEGORIES[p.cat].defaultSize; if (f3) { cur = p; size = sug(); }
    wear(p, ci, view);
    try { history.replaceState(null, "", "product.html?id=" + p.id + "&color=" + ci); } catch (e) {}
    document.title = p.name + " | VÆRIX";
    $("back").href = "shop.html?c=" + p.cat;
    renderInfo(); dress();
  }
  function renderInfo() {
    $("crumb").textContent = CATEGORIES[cur.cat].title;
    $("pName").textContent = cur.name;
    $("pPrice").textContent = cur.price.toLocaleString("en-US");
    $("pDesc").textContent = cur.desc || "";
    $("cLbl").textContent = "Colour: " + cur.colors[ci].name;
    const cb = $("pColors"); cb.innerHTML = "";
    cur.colors.forEach(function (c, i) {
      const b = document.createElement("button"); b.type = "button"; b.title = c.name; b.setAttribute("aria-label", c.name);
      b.style.background = c.hex; if (i === ci) b.className = "on";
      b.onclick = function () { ci = i; view = "front"; wear(cur, ci, view); renderInfo(); dress(); };
      cb.appendChild(b);
    });
    const pv = $("pViews"), hb = hasBack(cur, ci);
    pv.style.display = hb ? "flex" : "none";
    Array.prototype.forEach.call(pv.children, function (b) {
      b.className = b.dataset.v === view ? "on" : "";
      b.onclick = function () { view = b.dataset.v; wear(cur, ci, view); renderInfo(); dress(); };
    });
    const sz = $("pSizes"); sz.innerHTML = "";
    CATEGORIES[cur.cat].sizes.forEach(function (s) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = s;
      if (s === size) b.className = "on";
      b.onclick = function () { size = s; Array.prototype.forEach.call(sz.children, function (x) { x.className = ""; }); b.className = "on"; };
      sz.appendChild(b);
    });
    if (f3) { $("sugg").style.display = "block"; $("sugg").innerHTML = "Suggested for your height &amp; weight: <b>" + sug() + "</b>"; }
  }
  function renderPicks() {
    const box = $("picks"); box.innerHTML = "";
    list.forEach(function (p) {
      const b = document.createElement("button"); b.type = "button"; b.title = p.name; b.setAttribute("aria-label", "Wear " + p.name);
      const worn = (top && top.p === p) || (bottom && bottom.p === p);
      b.className = "pk" + (worn ? " on" : "") + (p === cur ? " cur" : "");
      const im = document.createElement("img"); im.src = variant(p, 0, "front").img; im.alt = ""; b.appendChild(im);
      b.onclick = function () { select(p, 0); };
      box.appendChild(b);
    });
    $("pickCount").textContent = list.length + " pieces";
  }

  $("pAdd").onclick = function () {
    addToCart(cur.id, size, 1, cur.colors[ci].name);
    toast(cur.name + " added to cart");
    const b = $("pAdd"); b.textContent = "ADDED ✓"; setTimeout(function () { b.textContent = "ADD TO CART"; }, 1200);
  };
  select(cur, ci);
})();
