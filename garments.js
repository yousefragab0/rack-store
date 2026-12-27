let _gid = 0;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return "#" + [r, g, b].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

const HOOK = '<path d="M100 36 V24 C100 16 104 9 111 9 C118 9 121 15 120 20 C119 24 115 26 112 25" fill="none" stroke="#b9b9c1" stroke-width="3" stroke-linecap="round"/>';
const HANGER_ARMS = '<path d="M100 32 L38 66 Q32 70 40 72 H160 Q168 70 162 66 Z" fill="none" stroke="#9a6a3a" stroke-width="4.5" stroke-linejoin="round"/>';
const HANGER_BAR = '<path d="M100 32 V38 M50 38 H150" fill="none" stroke="#9a6a3a" stroke-width="4.5" stroke-linecap="round"/>';

function garmentSVG(p, opts) {
  opts = opts || {};
  const id = "g" + (_gid++);
  const c = p.color, dark = shade(c, -0.3), darker = shade(c, -0.5), light = shade(c, 0.25);
  const rim = "rgba(255,255,255,.12)";
  const back = p.view === "back";

  function fill(d) {
    const cid = id + "c" + (k++);
    return '<path d="' + d + '" fill="' + c + '" stroke="' + rim + '" stroke-width="1" stroke-linejoin="round"/>' +
           '<path d="' + d + '" fill="url(#' + id + 's)"/>' +
           '<path d="' + d + '" fill="url(#' + id + 'v)"/>' +
           '<clipPath id="' + cid + '"><path d="' + d + '"/></clipPath>' +
           '<rect x="0" y="0" width="200" height="260" filter="url(#' + id + 'n)" clip-path="url(#' + cid + ')" opacity=".2" style="mix-blend-mode:multiply"/>';
  }
  function line(d, col, w, op) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (op || 1) + '"/>';
  }

  let hanger = "", body = "", after = "", k = 0;

  if (p.type === "hoodie" && back) {
    hanger = "";
    body = '<g transform="translate(0,14)">' +
      fill("M66 64 L34 80 L16 196 L42 204 L58 120 L58 232 Q100 240 142 232 L142 120 L158 204 L184 196 L166 80 L134 64 Z") +
      '<path d="M14 196 L42 204 L40 213 L12 205 Z" fill="' + dark + '"/>' +
      '<path d="M186 196 L158 204 L160 213 L188 205 Z" fill="' + dark + '"/>' +
      '<path d="M58 226 Q100 234 142 226 L142 235 Q100 243 58 235 Z" fill="' + dark + '"/>' +
      fill("M66 66 Q56 18 100 14 Q144 18 134 66 Q100 84 66 66 Z") +
      line("M100 18 Q103 48 100 78", dark, 1.6, .8) +
      line("M72 62 Q100 80 128 62", dark, 2, .6) +
      line("M70 124 Q78 160 66 200 M130 122 Q122 152 134 196 M44 92 Q36 140 30 182", "#000", 2, .13) + '</g>';
    after = HOOK;
  } else if (p.type === "hoodie") {
    hanger = "";
    body = '<g transform="translate(0,14)">' +
      '<path d="M66 66 Q56 18 100 14 Q144 18 134 66 Z" fill="' + dark + '" stroke="' + rim + '"/>' +
      fill("M66 64 L34 80 L16 196 L42 204 L58 120 L58 232 Q100 240 142 232 L142 120 L158 204 L184 196 L166 80 L134 64 Z") +
      '<path d="M74 64 Q100 96 126 64 Q120 34 100 32 Q80 34 74 64 Z" fill="' + darker + '"/>' +
      line("M74 64 Q100 96 126 64", light, 3, .6) +
      '<path d="M66 172 H134 L142 214 H58 Z" fill="' + shade(c, -0.12) + '" stroke="' + dark + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      line("M70 172 L62 212 M130 172 L138 212", dark, 1.5, .8) +
      '<path d="M14 196 L42 204 L40 213 L12 205 Z" fill="' + dark + '"/>' +
      '<path d="M186 196 L158 204 L160 213 L188 205 Z" fill="' + dark + '"/>' +
      '<path d="M58 226 Q100 234 142 226 L142 235 Q100 243 58 235 Z" fill="' + dark + '"/>' +
      line("M91 84 L89 126 M109 84 L111 126", "#e9e5da", 2.5) +
      '<circle cx="89" cy="128" r="2.6" fill="#e9e5da"/><circle cx="111" cy="128" r="2.6" fill="#e9e5da"/>' +
      line("M70 124 Q78 160 66 200 M130 122 Q122 152 134 196 M44 92 Q36 140 30 182", "#000", 2, .13) + '</g>';
    after = HOOK;
  } else if (p.type === "tee" && back) {
    hanger = HOOK + HANGER_ARMS;
    body =
      fill("M72 62 L40 76 L22 118 L46 128 L58 108 L58 230 Q100 238 142 230 L142 108 L154 128 L178 118 L160 76 L128 62 Q100 70 72 62 Z") +
      line("M72 62 Q100 71 128 62", dark, 5) +
      '<rect x="92" y="71" width="16" height="9" rx="1" fill="#e9e5da" opacity=".75"/>' +
      line("M58 224 Q100 232 142 224", dark, 2, .5) +
      line("M62 108 L64 84", "#000", 2, .14) + line("M138 108 L136 84", "#000", 2, .14) +
      line("M76 120 Q84 170 70 214 M126 120 Q118 160 132 208", "#000", 2, .1);
  } else if (p.type === "tee") {
    hanger = HOOK + HANGER_ARMS;
    const tc = lum(c) > 0.6 ? "#1c1c1f" : "#f1eee6";
    body =
      fill("M72 62 L40 76 L22 118 L46 128 L58 108 L58 230 Q100 238 142 230 L142 108 L154 128 L178 118 L160 76 L128 62 Q100 84 72 62 Z") +
      '<path d="M72 62 Q100 52 128 62 Q100 84 72 62 Z" fill="' + darker + '"/>' +
      line("M72 62 Q100 84 128 62", dark, 5) +
      line("M58 224 Q100 232 142 224", dark, 2, .5) +
      line("M62 108 L64 84", "#000", 2, .14) +
      line("M138 108 L136 84", "#000", 2, .14) +
      line("M76 120 Q84 170 70 214 M126 120 Q118 160 132 208", "#000", 2, .1);
    if (p.print && !back) {
      after = '<text x="100" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="800" letter-spacing="3" fill="' + tc + '" opacity=".9">VÆRIX</text>';
    }
  } else if (back) {
    hanger = HOOK + HANGER_BAR;
    const v = p.variant || "straight";
    const legs = v === "wide"   ? "M54 40 H146 L164 252 H108 L100 118 L92 252 H36 Z"
               : v === "jogger" ? "M54 40 H146 L142 236 H108 L100 116 L94 236 H58 Z".replace("L94 236","L92 236")
               :                  "M54 40 H146 L152 250 H106 L100 116 L94 250 H48 Z";
    body = fill(legs) +
      '<path d="M54 40 H146 V52 H54 Z" fill="' + dark + '"/>' +
      '<rect x="64" y="38" width="4" height="15" fill="' + dark + '"/><rect x="88" y="38" width="4" height="15" fill="' + dark + '"/>' +
      '<rect x="108" y="38" width="4" height="15" fill="' + dark + '"/><rect x="132" y="38" width="4" height="15" fill="' + dark + '"/>' +
      line("M54 62 L100 76 L146 62", dark, 2, .8) + line("M100 76 V118", dark, 2) +
      '<path d="M62 70 H92 V98 L77 106 L62 98 Z" fill="none" stroke="' + dark + '" stroke-width="2"/>' +
      '<path d="M108 70 H138 V98 L123 106 L108 98 Z" fill="none" stroke="' + dark + '" stroke-width="2"/>' +
      line("M74 112 L72 238 M126 112 L128 238", "#000", 2, .12);
    if (v === "jogger") body += '<path d="M58 234 L92 234 L92 249 L58 249 Z" fill="' + dark + '"/><path d="M108 234 L142 234 L142 249 L108 249 Z" fill="' + dark + '"/>';
    after = '<rect x="46" y="34" width="11" height="16" rx="2" fill="#8d8d95"/><rect x="143" y="34" width="11" height="16" rx="2" fill="#8d8d95"/>';
  } else {
    hanger = HOOK + HANGER_BAR;
    const v = p.variant || "straight";
    const legs = v === "wide"   ? "M54 40 H146 L164 252 H108 L100 118 L92 252 H36 Z"
               : v === "jogger" ? "M54 40 H146 L142 236 H108 L100 116 L92 236 H58 Z"
               :                  "M54 40 H146 L152 250 H106 L100 116 L94 250 H48 Z";
    body =
      fill(legs) +
      '<path d="M54 40 H146 V52 H54 Z" fill="' + dark + '"/>' +
      '<rect x="64" y="38" width="4" height="15" fill="' + dark + '"/><rect x="88" y="38" width="4" height="15" fill="' + dark + '"/>' +
      '<rect x="108" y="38" width="4" height="15" fill="' + dark + '"/><rect x="132" y="38" width="4" height="15" fill="' + dark + '"/>' +
      line("M100 52 V102", dark, 2) +
      '<circle cx="100" cy="58" r="2.8" fill="' + light + '"/>' +
      line("M58 54 Q64 88 92 78 M142 54 Q136 88 108 78", dark, 2) +
      line("M74 112 L72 238 M126 112 L128 238", "#000", 2, .12);
    if (v === "jogger") {
      body += '<path d="M58 234 L92 234 L92 249 L58 249 Z" fill="' + dark + '"/><path d="M108 234 L142 234 L142 249 L108 249 Z" fill="' + dark + '"/>';
    }
    if (p.stitch) {
      body += '<path d="M58 54 Q64 88 92 78 M142 54 Q136 88 108 78 M100 52 V102" fill="none" stroke="#d8a95a" stroke-width="1.2" stroke-dasharray="3 3" transform="translate(0,3)"/>';
    }
    after = '<rect x="46" y="34" width="11" height="16" rx="2" fill="#8d8d95"/><rect x="143" y="34" width="11" height="16" rx="2" fill="#8d8d95"/>';
  }

  return '<svg class="garment" viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs>' +
    '<linearGradient id="' + id + 's" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>' +
    '<linearGradient id="' + id + 'v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>' +
    '<filter id="' + id + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .7" numOctaves="3" seed="4" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 .95"/></filter>' +
    '</defs>' + (opts.hanger === false ? "" : hanger) + body + after + '</svg>';
}

const HANG = {"n-trk-front.webp": [447, 800], "n-trk-back.webp": [453, 800], "n-trou-front.webp": [511, 800], "n-trou-back.webp": [492, 800], "n-carp-front.webp": [373, 800], "n-carp-back.webp": [371, 800], "n-fleece-front.webp": [907, 800], "n-fleece-back.webp": [874, 800], "n-jns-front.webp": [547, 800], "n-jns-back.webp": [578, 800], "n-duck-front.webp": [911, 800, 0.156, 0.02], "n-duck-back.webp": [919, 800, 0.156, 0.024], "n-sweat-front.webp": [779, 800], "n-sweat-back.webp": [778, 800], "n-acd-front.webp": [872, 800], "n-acd-back.webp": [853, 800], "n-camo-front.webp": [963, 800], "n-camo-back.webp": [1007, 800], "n-den-front.webp": [1042, 800], "n-den-back.webp": [1044, 800], "n-bhd-front.webp": [764, 800], "n-bhd-back.webp": [761, 800], "n-burg-front.webp": [770, 800], "n-burg-back.webp": [804, 800], "n-brn-front.webp": [740, 800], "n-brn-back.webp": [744, 800], "n-det-front.webp": [949, 800], "n-det-back.webp": [953, 800], "n-bhd2-front.webp": [804, 800], "n-bhd2-back.webp": [814, 800], "n-trk2-front.webp": [748, 800], "n-trk2-back.webp": [744, 800], "n-grn-front.webp": [764, 800], "n-grn-back.webp": [764, 800]};
function rackHanger(p) {
  const d = HANG[p.img];
  if (!d) return null;
  const isPants = p.type === "pants", isHood = p.type === "hoodie";
  const T = 0.26, bh = isPants ? 1.04 : 1.0, cx = 0.5;
  const s = Math.min(1 / d[0], bh / d[1]), gw = d[0] * s, gh = d[1] * s;
  const open = '<svg class="garment top exact" viewBox="0 0 1 1.3" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
  const openF = open.replace("garment top exact", "garment exact front");
  const metal = function (y1) {
    return '<path d="M' + cx + ' ' + y1 + ' V0.105 C' + cx + ' 0.085 ' + (cx - 0.035) + ' 0.075 ' + (cx - 0.035) + ' 0.058 C' + (cx - 0.035) + ' 0.03 ' + (cx + 0.035) + ' 0.03 ' + (cx + 0.035) + ' 0.058" fill="none" stroke="#b9b9c1" stroke-width="0.013" stroke-linecap="round"/>';
  };
  const wood = "#9a6a3a";
  if (isHood) return { back: open + metal(T + 0.03) + "</svg>", front: "" };
  if (isPants) {
    const barY = T - 0.012, half = Math.min(0.21, 0.36 * gw), cw = 0.058, chh = 0.09;
    return {
      back: open + metal(barY) + '<path d="M' + (cx - half) + ' ' + barY + ' H' + (cx + half) + '" stroke="' + wood + '" stroke-width="0.018" stroke-linecap="round"/></svg>',
      front: openF + '<g fill="' + wood + '" stroke="#6b4522" stroke-width="0.004"><rect x="' + (cx - half - cw / 2) + '" y="' + (barY - 0.016) + '" width="' + cw + '" height="' + chh + '" rx="0.012"/><rect x="' + (cx + half - cw / 2) + '" y="' + (barY - 0.016) + '" width="' + cw + '" height="' + chh + '" rx="0.012"/></g></svg>'
    };
  }
  if (d.length < 4) return null;
  const tipDx = 0.27 * gw, tipY = T + gh * d[2], slope = 0.36, ext = 0.05;
  const apexY = tipY - slope * tipDx, endDx = tipDx + ext, endY = tipY + slope * ext;
  const neckEnd = T + gh * d[3] + 0.075;
  return {
    back: open + metal(T + 0.012) + "</svg>",
    front: ""
  };
}
// The hanger hook on the rack. Each hung photo has a short chrome bar at its top (the studio rail). On the shop the real
// rail is drawn by the page, so that bar is cut off and the hook wire is carried up behind the rail instead.
// [row where the bar ends, x of the wire right under it], both in pixels of the photo.
const HOOKX = {"h-acd.webp": [30, 306], "h-bhd.webp": [31, 310], "h-bhd2.webp": [30, 312], "h-brn.webp": [27, 300], "h-burg.webp": [27, 296], "h-camo.webp": [29, 327], "h-carp.webp": [26, 168], "h-den.webp": [30, 332], "h-det.webp": [29, 332], "h-duck.webp": [31, 294], "h-fleece.webp": [29, 320], "h-grn.webp": [34, 304], "h-heart.webp": [30, 276], "h-jns.webp": [26, 174], "h-sweat.webp": [29, 308], "h-t247.webp": [29, 277], "h-trk.webp": [26, 178], "h-trk2.webp": [31, 298], "h-trou.webp": [26, 178]};
const HOOKFIT = [];
// On the rack the trouser photos use a cleaned copy: the pale smudge that the old dark page hid around the hanger is removed. The originals (h-*.webp) are untouched and still used everywhere else.
const RACKIMG = {"h-trou.webp": "r-trou.webp", "h-carp.webp": "r-carp.webp", "h-jns.webp": "r-jns.webp", "h-trk.webp": "r-trk.webp"};
function hookFit(wrap, im, file) {
  const hx = HOOKX[file]; if (!hx) return;
  const NS = "http://www.w3.org/2000/svg";
  const go = function () {
    const W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) return;
    let sv = wrap.querySelector(".hkw");
    if (!sv) {
      sv = document.createElementNS(NS, "svg");
      sv.setAttribute("class", "hkw"); sv.setAttribute("aria-hidden", "true"); sv.setAttribute("preserveAspectRatio", "xMidYMin meet");
      const d = "M" + hx[1] + " " + (hx[0] + 4) + " V14";
      sv.innerHTML = '<path d="' + d + '" fill="none" stroke="#2b2b30" stroke-width="5.4"/><path d="' + d + '" fill="none" stroke="#b9b9c1" stroke-width="1.9"/>';
      wrap.appendChild(sv);
    }
    sv.setAttribute("viewBox", "0 0 " + W + " " + H);
    const s = Math.min(im.clientWidth / W, im.clientHeight / H);
    if (s > 0) { im.style.setProperty("--cut", (hx[0] * s).toFixed(1) + "px"); wrap.classList.add("hkc"); }
  };
  HOOKFIT.push(go);
  if (im.complete && im.naturalWidth) go(); else im.addEventListener("load", go);
}
let hookT = 0;
window.addEventListener("resize", function () {
  cancelAnimationFrame(hookT);
  hookT = requestAnimationFrame(function () { HOOKFIT.forEach(function (f) { f(); }); });
});
function hangerSVG(p) {
  if (p.type === "hoodie") {
    return '<svg class="garment top" viewBox="0 0 200 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + HOOK + '</svg>';
  }
  const bar = p.type === "pants";
  return '<svg class="garment top" viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    (bar ? HANGER_BAR : HANGER_ARMS) + HOOK + '</svg>';
}

function variant(p, ci, view) {
  const c = (p.colors && p.colors[ci || 0]) || { name: "Standard", hex: p.color };
  const v = Object.assign({}, p, { color: c.hex, img: undefined, view: "front" });
  if (view === "back") {
    if (c.back) { v.img = c.back; v.view = "back"; }
    else if (!c.img) { v.view = "back"; }
    else { v.img = c.img; }
  } else if (c.img) { v.img = c.img; }
  return v;
}
function hasBack(p, ci) {
  const c = (p.colors && p.colors[ci || 0]) || {};
  return !c.img || !!c.back;
}

function garmentNode(p, opts) {
  opts = opts || {};
  const wrap = document.createElement("div");
  wrap.className = "art";
  wrap.dataset.type = p.type;
  if (p.img) {
    wrap.classList.add("photo");
    if (opts.rack) wrap.classList.add("rk");
    if (p.type === "hoodie") wrap.classList.add("hk");
    const hung = /^[hn]-/.test(p.img);
    if (hung) wrap.classList.add("hz");
    const rh = !hung && opts.hanger !== false && opts.rack ? rackHanger(p) : null;
    wrap.innerHTML = (opts.hanger === false || hung) ? "" : (rh ? rh.back : hangerSVG(p));
    const im = new Image();
    im.className = "garment-img";
    im.alt = p.name;
    im.onerror = function () { wrap.className = "art"; wrap.innerHTML = garmentSVG(Object.assign({}, p, { view: "front" }), opts); };
    if (opts.rack && p.type === "pants" && !rh && !hung) {
      im.onload = function () {
        const gw = Math.min(1, 1.12 * im.naturalWidth / im.naturalHeight);
        const k = Math.min(1, gw / 0.6).toFixed(3);
        Array.prototype.forEach.call(wrap.querySelectorAll(".garment.top, .garment.clip"), function (s) { s.style.transform = "scaleX(" + k + ")"; });
      };
    }
    im.src = (opts.rack && RACKIMG[p.img]) || p.img;
    if (!im.complete) {   // soft glow until the photo arrives (see .vx-ld in style.css)
      im.classList.add("vx-ld");
      const clr = function () { im.classList.remove("vx-ld"); };
      im.addEventListener("load", clr); im.addEventListener("error", clr);
    }
    wrap.appendChild(im);
    if (opts.rack && hung) hookFit(wrap, im, p.img);
    if (opts.rack && p.type === "pants" && !rh && !hung) {
      wrap.insertAdjacentHTML("beforeend", '<svg class="garment clip" viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#9a6a3a" stroke="#6b4522" stroke-width="1"><rect x="44" y="35" width="12" height="17" rx="3"/><rect x="144" y="35" width="12" height="17" rx="3"/></g></svg>');
    }
    if (rh && rh.front) wrap.insertAdjacentHTML("beforeend", rh.front);
  } else {
    wrap.innerHTML = garmentSVG(p, opts);
  }
  return wrap;
}
