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

  // the mannequin photo is 1080 x 1656 and shows 690 px per metre-ish unit; centre = x 0, eye height 0.97
  const px = function (x) { return 50 + x * 63.89; }, py = function (y) { return 50 - (y - 0.97) * 41.667; };
  function fileOf(src) { return src.split("/").pop().split("?")[0]; }
  function place(img, p) {
    const apply = function () {
      const d = window.TEX && window.TEX[fileOf(img.getAttribute("src") || "")];
      const nw = img.naturalWidth, nh = img.naturalHeight;
      let wW, cx, yTop, y0 = 0;     // wW: world width of the whole picture; cx: picture x (0..1) on the body centre line
      if (isBottom(p)) {
        let f0 = 0.1, f1 = 0.9;
        if (d && d.r) { const R = d.r.slice(1, 15).filter(function (r) { return r[1].length; }); if (R[0]) { f0 = Math.min.apply(null, R[0][1].map(function (q) { return q[0]; })); f1 = Math.max.apply(null, R[0][1].map(function (q) { return q[1]; })); } }
        else if (d) { f0 = d.bx0; f1 = d.bx1; }
        wW = 0.33 / (f1 - f0); cx = (f0 + f1) / 2; yTop = 1.06; y0 = d ? d.y0 : 0;
        const H = ((d ? d.y1 - d.y0 : 1) * nh / nw) * wW;     // length in world units
        if (H > 1.0) wW *= 1.0 / H; else if (H < 0.9) wW *= Math.min(1.35, 0.92 / H);
      } else {
        const b0 = d ? d.bx0 : 0, b1 = d ? d.bx1 : 1, hood = p.type === "hoodie";
        wW = (hood ? 0.78 : 0.61) / (b1 - b0); cx = (b0 + b1) / 2; yTop = hood ? 1.5 : 1.47; y0 = d ? d.y0 : 0;
      }
      const wPct = wW * 63.89, hPct = wPct * 1080 / 1656 * nh / nw;
      img.style.width = wPct + "%"; img.style.height = hPct + "%";
      img.style.left = (50 - cx * wPct) + "%";
      img.style.top = (py(yTop) - y0 * hPct) + "%";
      img.classList.remove("drop"); void img.offsetWidth; img.classList.add("drop");
    };
    if (img.complete && img.naturalWidth) apply(); else img.onload = apply;
  }
  // height / weight -> the whole figure (and what it wears) is stretched
  function body() {
    let H = 175, W = 70;
    try { H = +localStorage.getItem("vx_h") || 175; W = +localStorage.getItem("vx_w") || 70; } catch (e) {}
    const hr = $("hRange"), wr = $("wRange");
    hr.value = H; wr.value = W;
    const upd = function () {
      H = +hr.value; W = +wr.value; $("hOut").textContent = H + " cm"; $("wOut").textContent = W + " kg";
      const sy = H / 175, bmi = W / Math.pow(H / 100, 2), wf = Math.max(0.78, Math.min(1.5, 1 + (bmi - 22.5) * 0.04)) * Math.pow(sy, 0.6);
      $("figIn").style.transform = "scale(" + wf.toFixed(3) + "," + sy.toFixed(3) + ")";
      try { localStorage.setItem("vx_h", H); localStorage.setItem("vx_w", W); } catch (e) {}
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
  // the mannequin wears a top and a bottom at the same time: each is a cut-out photo layered on the bare figure
  function cutOf(c) { return c && c.look ? "w-" + c.look.replace(/^look-/, "").replace(/\.jpg$/, ".webp") : ""; }
  function setLay(id, src) {
    const im = $(id);
    if (!src) { im.removeAttribute("src"); im.style.display = "none"; return; }
    if (im.getAttribute("src") !== src) im.src = src;
    im.style.display = "block";
  }
  function save() {
    try {
      localStorage.setItem("vx_top", top ? JSON.stringify({ id: top.p.id, ci: top.ci }) : "");
      localStorage.setItem("vx_bot", bottom ? JSON.stringify({ id: bottom.p.id, ci: bottom.ci }) : "");
    } catch (e) {}
  }
  function restore() {
    [["vx_top", "top"], ["vx_bot", "bottom"]].forEach(function (k) {
      try {
        const o = JSON.parse(localStorage.getItem(k[0]) || "null"); if (!o) return;
        const p = list.find(function (x) { return x.id === o.id; });
        if (p && p.colors[o.ci] && p.colors[o.ci].look && isBottom(p) === (k[1] === "bottom")) { if (k[1] === "top") top = { p: p, ci: o.ci, view: "front" }; else bottom = { p: p, ci: o.ci, view: "front" }; }
      } catch (e) {}
    });
  }
  function dress() {
    setLay("lBot", bottom ? cutOf(bottom.p.colors[bottom.ci]) : "");
    setLay("lTop", top ? cutOf(top.p.colors[top.ci]) : "");
    $("fitNote").textContent = cutOf(cur.colors[ci]) ? "" : "No fitting-room photo for this piece yet.";
    const w = $("wearing"); w.innerHTML = "";
    [["Top", top, function () { top = null; }], ["Bottom", bottom, function () { bottom = null; }]].forEach(function (s) {
      if (!s[1]) return;
      const b = document.createElement("button"); b.type = "button";
      b.textContent = s[0] + ": " + s[1].p.name + " · " + s[1].p.colors[s[1].ci].name + "  ✕";
      b.onclick = function () { s[2](); save(); dress(); };
      w.appendChild(b);
    });
    renderPicks();
  }
  function wear(p, c, v) {
    if (!p.colors[c].look) return;                // no photo: keep what is on the figure
    if (isBottom(p)) bottom = { p: p, ci: c, view: v || "front" }; else top = { p: p, ci: c, view: v || "front" };
    save();
  }

  function select(p, c) {
    cur = p; ci = c || 0; view = "front"; size = sug();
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
    { $("sugg").innerHTML = "Suggested for your height &amp; weight: <b>" + sug() + "</b>"; }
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
  body();
  restore();
  select(cur, ci);
})();
