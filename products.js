// Free delivery from this order amount (EGP). 0 turns it off. Keep it the same as FREE_SHIP_FROM in the Apps Script.
const FREE_SHIP = 1500;
// The colour of the site: light (white page, black text), mono (black page, white text), gold, silver, crimson, emerald, ice or rose. Add ?look=gold to any page address to try one.
const SITE_LOOK = "light";
(function () {
  var L = { light: "#111111", mono: "#ffffff", gold: "#d4af37", silver: "#c9ccd3", crimson: "#d63b4b", emerald: "#2fbf8a", ice: "#5fbcff", rose: "#e58fb3" };
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(h, w, k) { var a = rgb(h), t = w ? 255 : 0; return "#" + a.map(function (v) { return ("0" + Math.round(v + (t - v) * k).toString(16)).slice(-2); }).join(""); }
  var look = SITE_LOOK, q = (location.search.match(/[?&]look=([a-z]+)/i) || [])[1];
  try { if (q && L[q.toLowerCase()]) sessionStorage.setItem("vx_look", q.toLowerCase()); var sv = sessionStorage.getItem("vx_look"); if (sv && L[sv]) look = sv; } catch (e) {}
  var ac = L[look] || L.gold, g1 = ac === L.gold ? "#f1d98a" : mix(ac, true, .5), g2 = ac === L.gold ? "#8a6d17" : mix(ac, false, .4);
  var st = document.documentElement.style, cl = document.documentElement.classList;
  cl.toggle("mono", look === "mono"); cl.toggle("light", look === "light");   // black and white colours live in style.css under html.mono and html.light
  if (ac !== L.gold && look !== "mono" && look !== "light") {
    st.setProperty("--gold", ac); st.setProperty("--ac", ac); st.setProperty("--gold2", g1); st.setProperty("--gold3", g2);
    st.setProperty("--g1", g1); st.setProperty("--g2", g2); st.setProperty("--gr", rgb(ac).join(",")); st.setProperty("--g1r", rgb(g1).join(","));
  }
  window.VX_PAL = look === "light" ? ["#111111", "#333333", "#666666", "#999999", "#bdbdbd"] : look === "mono" ? ["#ffffff", "#d9d9d9", "#bfbfbf", "#8c8c8c", "#f2f2f2"] : [ac, g1, "#ffffff", mix(ac, true, .75), mix(ac, true, .25)];
})();

// The size charts below are examples. Replace the numbers with your real measurements (one row per line, columns split by |).
const CATEGORIES = {
  hoodies: { title: "Hoodies",  sizes: ["S", "M", "L", "XL"],       defaultSize: "M",
    sizeChart: "Size|Chest (cm)|Length (cm)\nS|58|68\nM|60|70\nL|62|72\nXL|64|74"
  },
  jackets: { title: "Jackets",  sizes: ["S", "M", "L", "XL"],       defaultSize: "M",
    sizeChart: "Size|Chest (cm)|Length (cm)\nS|58|68\nM|60|70\nL|62|72\nXL|64|74"
  },
  tshirts: { title: "T-Shirts", sizes: ["S", "M", "L", "XL"],       defaultSize: "M",
    sizeChart: "Size|Chest (cm)|Length (cm)\nS|52|70\nM|54|72\nL|56|74\nXL|58|76"
  },
  pants:   { title: "Pants",    sizes: ["30", "32", "34", "36"],    defaultSize: "32",
    sizeChart: "Size|Waist (cm)|Length (cm)\n30|78|100\n32|82|102\n34|86|104\n36|90|106"
  }
};

const products = [

  { id: 41, cat: "pants", type: "pants", name: "Track Pants", price: 850,
    colors: [ { name: "Black", mq: "trk", side: "trk", hex: "#1d1d20", img: "h-trk.webp", back: "n-trk-back.webp" } ],
    desc: "Wide-leg track pants with a pintuck front, side slits at the hem and an embroidered chest logo." },
  { id: 42, cat: "tshirts", type: "tee", name: "247 Mesh Tee", price: 600,
    colors: [ { name: "White", mq: "t247", side: "t247", hex: "#ecebe6", img: "h-t247.webp", back: "n-t247-back.webp" } ],
    desc: "Lightweight mesh tee with a small front mark and a big 247 print on the back." },
  { id: 43, cat: "pants", type: "pants", name: "Pleated Trousers", price: 950,
    colors: [ { name: "Grey", mq: "trou", side: "trou", hex: "#8a8a8c", img: "h-trou.webp", back: "n-trou-back.webp" } ],
    desc: "Wide-leg pleated trousers with a leather patch and a flap pocket at the back." },
  { id: 44, cat: "pants", type: "pants", name: "Double Knee Pants", price: 1000,
    colors: [ { name: "Brown", mq: "dk", side: "dk", hex: "#8b5e34", img: "h-carp.webp", back: "n-carp-back.webp" } ],
    desc: "Heavy canvas work pants with double knees, carpenter loop and back patch pockets." },
  { id: 45, cat: "jackets", type: "hoodie", name: "Fleece Zip Jacket", price: 1250,
    colors: [ { name: "Sand", mq: "fleece", side: "fleece", hex: "#c19a6b", img: "h-fleece.webp", back: "n-fleece-back.webp" } ],
    desc: "Warm high-neck sherpa fleece jacket with a zip chest pocket and contrast trims." },
  { id: 46, cat: "pants", type: "pants", name: "Baggy Jeans", price: 980,
    colors: [ { name: "Indigo", mq: "jns", side: "jns", hex: "#1f2a4a", img: "h-jns.webp", back: "n-jns-back.webp" } ],
    desc: "Baggy dark-indigo denim with contrast stitching and a relaxed barrel leg." },
  { id: 47, cat: "tshirts", type: "tee", name: "Heart Tee", price: 550,
    colors: [ { name: "White", mq: "heart", side: "heart", hex: "#f1f0ec", img: "h-heart.webp", back: "n-heart-back.webp" } ],
    desc: "Soft cotton boxy tee with a small embroidered heart on the chest." },
  { id: 48, cat: "tshirts", type: "tee", name: "Duck Tee", price: 600,
    colors: [ { name: "Black", mq: "duck", side: "duck", hex: "#111114", img: "h-duck.webp", back: "n-duck-back.webp" } ],
    desc: "Oversized black tee with a big duck graphic on the front." },
  { id: 49, cat: "hoodies", type: "hoodie", name: "Logo Sweatshirt", price: 900,
    colors: [ { name: "Heather Grey", mq: "sweat", side: "sweat", hex: "#d6d6d4", img: "h-sweat.webp", back: "n-sweat-back.webp" } ],
    desc: "Heavy crewneck sweatshirt in heather grey with a bold embroidered chest logo." },
  { id: 51, cat: "hoodies", type: "hoodie", name: "Acid Wash Half-Zip", price: 1100,
    colors: [ { name: "Washed Black", mq: "acd", side: "acd", hex: "#3a3a3c", img: "h-acd.webp", back: "n-acd-back.webp" } ],
    desc: "Heavy washed half-zip sweatshirt with a collar and a tonal embroidered logo." },
  { id: 52, cat: "jackets", type: "hoodie", name: "Camo Work Jacket", price: 1600,
    colors: [ { name: "Camo", mq: "camo", side: "camo", hex: "#5a5040", img: "h-camo.webp", back: "n-camo-back.webp" } ],
    desc: "Boxy work jacket in a woodland camo print with a corduroy collar and chest zip pocket." },
  { id: 53, cat: "jackets", type: "hoodie", name: "Denim Work Jacket", price: 1500,
    colors: [ { name: "Black", mq: "den", side: "den", hex: "#1a1a1c", img: "h-den.webp", back: "n-den-back.webp" } ],
    desc: "Washed black denim work jacket with a corduroy collar, snap cuffs and slanted pockets." },
  { id: 54, cat: "jackets", type: "hoodie", name: "Hooded Work Jacket", price: 1450,
    colors: [ { name: "Black", mq: "bhd", side: "bhd", hex: "#17171a", img: "h-bhd.webp", back: "n-bhd-back.webp" }, { name: "Green", mq: "grn", side: "grn", hex: "#2f3a2a", img: "h-grn.webp", back: "n-grn-back.webp" } ],
    desc: "Padded hooded work jacket with a front kangaroo pocket, brass zip and ribbed hem." },
  { id: 55, cat: "hoodies", type: "hoodie", name: "Zip Hoodie", price: 1000,
    colors: [ { name: "Burgundy", mq: "burg", side: "burg", hex: "#5b2a32", img: "h-burg.webp", back: "n-burg-back.webp" }, { name: "Brown", mq: "brn", side: "brn", hex: "#9a6a30", img: "h-brn.webp", back: "n-brn-back.webp" } ],
    desc: "Soft full-zip hoodie with a small embroidered chest logo and kangaroo pockets." },
  { id: 56, cat: "jackets", type: "hoodie", name: "Detroit Jacket", price: 1500,
    colors: [ { name: "Brown", mq: "det", side: "det", hex: "#9a6a30", img: "h-det.webp", back: "n-det-back.webp" } ],
    desc: "Classic duck canvas jacket with a corduroy collar, blanket lining and snap cuffs." },
  { id: 57, cat: "jackets", type: "hoodie", name: "Padded Hood Jacket", price: 1400,
    colors: [ { name: "Black", mq: "bhd2", side: "bhd2", hex: "#17171a", img: "h-bhd2.webp", back: "n-bhd2-back.webp" } ],
    desc: "Black padded hooded jacket with a big front pocket, ribbed cuffs and hem." },
  { id: 58, cat: "jackets", type: "hoodie", name: "Track Jacket", price: 1100,
    colors: [ { name: "Black", mq: "trk2", side: "trk2", hex: "#1d1d20", img: "h-trk2.webp", back: "n-trk2-back.webp" } ],
    desc: "Oversized high-neck track jacket with elastic cuffs and an embroidered chest logo." }
];
function isOut(c, size) {
  if (!c || !c.out) return false;
  if (c.out === true) return true;
  if (size == null) return false;
  return c.out.indexOf(String(size)) >= 0;
}
function allOut(p, c) {
  if (!c || !c.out) return false;
  if (c.out === true) return true;
  const L = (CATEGORIES[p.cat] || { sizes: [] }).sizes;
  return L.length > 0 && L.every(function (z) { return c.out.indexOf(String(z)) >= 0; });
}
products.forEach(function (p) { p.color = p.colors[0].hex; });

(function () {
  var KEY = "vx_sheet";
  var BASE = JSON.parse(JSON.stringify(products));
  function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
  function outFor(c, text) {
    var list = String(text || "").split(/[,;\u060c]/), sizes = [], all = false;
    list.forEach(function (raw) {
      var t = raw.trim(); if (!t) return;
      var i = t.indexOf(":"), col = i > 0 ? t.slice(0, i).trim() : "", v = (i > 0 ? t.slice(i + 1) : t).trim();
      if (col && !same(col, c.name)) return;
      if (same(v, "all")) all = true; else if (v) sizes.push(v.toUpperCase());
    });
    return all ? true : (sizes.length ? sizes : undefined);
  }
  function apply(list, target) {
    if (!Array.isArray(list)) return;
    var hide = {};
    list.forEach(function (r) {
      var p = target.find(function (x) { return String(x.id) === String(r.id); });
      if (!p) return;
      if (r.name) p.name = String(r.name).slice(0, 60);
      var pr = Number(r.price); if (pr > 0 && pr < 100000) p.price = Math.round(pr);
      p.colors.forEach(function (c) { var o = outFor(c, r.out); if (o === undefined) delete c.out; else c.out = o; });
      if (r.show === false) hide[p.id] = true;
    });
    for (var i = target.length - 1; i >= 0; i--) if (hide[target[i].id]) target.splice(i, 1);
  }
  function sig(list) {
    return JSON.stringify(list.map(function (p) { return [p.id, p.name, p.price, p.colors.map(function (c) { return c.out || null; })]; }));
  }
  try {
    var d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && Array.isArray(d.products)) apply(d.products, products);
  } catch (e) {}
  window.addEventListener("load", function () {
    if (typeof ORDER_ENDPOINT === "undefined" || !ORDER_ENDPOINT || !window.fetch) return;
    var ctl = window.AbortController ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    var endCheck = function () { if (window.VXLoad) VXLoad.done("sheet"); };
    if (window.VXLoad) VXLoad.start("sheet", { delay: 3000, max: 9000, en: "Checking for new prices…", ar: "بنشوف الأسعار الجديدة…" });
    fetch(ORDER_ENDPOINT + "?products=1", ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(tm);
        if (!j || !j.ok || !Array.isArray(j.products)) return;
        try { localStorage.setItem(KEY, JSON.stringify({ products: j.products })); } catch (e) { return; }
        var fresh = JSON.parse(JSON.stringify(BASE)); apply(j.products, fresh);
        if (sig(fresh) === sig(products)) return;
        var onIntro = /(\/|index\.html)$/.test(location.pathname);
        var busy = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        try {
          if (!onIntro && !busy && performance.now() < 8000 && !sessionStorage.getItem("vx_sheet_reload")) {
            sessionStorage.setItem("vx_sheet_reload", "1"); location.reload();
          }
        } catch (e) {}
      })
      .catch(function () {})
      .then(endCheck);
  });
})();
