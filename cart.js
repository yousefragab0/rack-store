const WHATSAPP_NUMBER = "201283019346";
const ORDER_ENDPOINT = "https://script.google.com/macros/s/AKfycbzcMRzdljbtt9A0KcS0FdMclPXBtGlycCgP-KKIAMsuAUs5jeFZkfxC1m_CuTb2qcTv/exec";
const SHIPPING_ZONES = [
  { fee: 60,  names: ["Cairo", "Giza"] },
  { fee: 70,  names: ["Alexandria", "Qalyubia"] },
  { fee: 80,  names: ["Sharqia", "Dakahlia", "Beheira", "Gharbia", "Monufia", "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia", "Suez"] },
  { fee: 90,  names: ["Fayoum", "Beni Suef", "Minya"] },
  { fee: 100, names: ["Asyut", "Sohag", "Qena", "Luxor", "Aswan"] },
  { fee: 120, names: ["Red Sea", "New Valley", "Matrouh", "North Sinai", "South Sinai"] }
];
const SHIPPING_FEE = {};
SHIPPING_ZONES.forEach(function (z) { z.names.forEach(function (n) { SHIPPING_FEE[n] = z.fee; }); });
const INSTAGRAM = "https://www.instagram.com/vaerix.eg";
const ANNOUNCEMENT = "Shipping across Egypt · Cash on delivery";
const CART_KEY = "vaerix_rack_cart";

function getCart() { try { return (JSON.parse(localStorage.getItem(CART_KEY)) || []).filter(function (i) { return products.some(function (x) { return x.id === i.id; }); }); } catch (e) { return []; } }
function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateBadge(); }
function cartCount() { return getCart().reduce(function (s, i) { return s + i.qty; }, 0); }
function colorIndex(p, name) {
  const i = p.colors.findIndex(function (c) { return c.name === name; });
  return i < 0 ? 0 : i;
}
function addToCart(id, size, qty, color) {
  const p = products.find(function (x) { return x.id === id; });
  if (!color) color = p.colors[0].name;
  const c = getCart();
  const f = c.find(function (i) { return i.id === id && i.size === size && i.color === color; });
  if (f) f.qty += qty; else c.push({ id: id, size: size, color: color, qty: qty });
  saveCart(c);
}
function cartTotal() {
  return getCart().reduce(function (s, i) {
    const p = products.find(function (x) { return x.id === i.id; });
    return s + (p ? p.price * i.qty : 0);
  }, 0);
}
function updateBadge() {
  const n = cartCount();
  const b = document.getElementById("cartBadge");
  if (b) { b.textContent = n; b.style.display = n ? "flex" : "none"; }
  const t = document.getElementById("cartTotal");
  if (t) { t.textContent = n ? fmt(cartTotal()) : ""; t.style.display = n ? "inline" : "none"; }
}
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 1800);
}
function fmt(n) { return "EGP " + n.toLocaleString("en-US"); }

const ICON = {
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
};

function buildChrome(active) {
  const nav = document.getElementById("nav");
  if (nav) {
    let links = '<a href="shop.html?c=all"' + ("all" === active ? ' class="on"' : '') + '>All</a>';
    Object.keys(CATEGORIES).forEach(function (k) {
      links += '<a href="shop.html?c=' + k + '"' + (k === active ? ' class="on"' : '') + '>' + CATEGORIES[k].title + '</a>';
    });
    let soc = "";
    if (INSTAGRAM) soc += '<a href="' + INSTAGRAM + '" target="_blank" rel="noopener" aria-label="Instagram">' + ICON.ig + '</a>';
    if (WHATSAPP_NUMBER) soc += '<a href="https://wa.me/' + WHATSAPP_NUMBER + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICON.wa + '</a>';
    nav.innerHTML = '<div class="brand"><a class="logo" href="index.html">VÆRIX</a><div class="soc">' + soc + '</div></div>' +
      '<div class="links">' + links + '</div>' +
      '<div class="navr"><button class="lang" type="button" aria-label="Language"><span class="l-en">EN</span><i></i><span class="l-ar">ع</span></button>' +
      '<a class="cartlink" id="cartLink" href="cart.html" aria-label="Cart"><span id="cartTotal"></span><span class="ci">' + ICON.bag + '<span id="cartBadge"></span></span></a></div>';
  }
  const ann = document.getElementById("announce");
  if (ann) {
    let s = ANNOUNCEMENT;
    ann.innerHTML = '<span>' + s + '</span>';
  }
  const foot = document.getElementById("footer");
  if (foot) {
    let h = "";
    if (INSTAGRAM) h += '<a href="' + INSTAGRAM + '" target="_blank" rel="noopener" aria-label="Instagram">' + ICON.ig + '</a>';
    if (WHATSAPP_NUMBER) h += '<a href="https://wa.me/' + WHATSAPP_NUMBER + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICON.wa + '</a>';
    foot.innerHTML = '<div class="logo">VÆRIX</div><div class="soc">' + h + '</div><div class="links2"><a href="info.html#about">About</a><a href="info.html#sizes">Size guide</a><a href="info.html#shipping">Shipping &amp; returns</a><a href="info.html#contact">Contact</a><a href="privacy.html">Privacy</a><a href="track.html">Track order</a></div><div class="copy">© 2026 VÆRIX. All rights reserved.</div>';
  }
  updateBadge();
}

const MQ_FULL = ["ls-black","ls-raglan","arch-burgundy","arch-navy","arch-brown","arch-black","sky","zip-black","zip-grey","polo","ny-blue","ny-maroon","zip2-grey","zip2-navy","zip-zebra","zip-leopard"];
function fullOf(c, bc) {
  if (!c || !c.look) return "";
  const b = c.look.replace(/^look-/, "").replace(/\.jpg$/, "");
  if (MQ_FULL.indexOf(b) < 0) return "";
  if (!bc) return "mq-" + b + ".webp";
  const pb = bc.look ? bc.look.replace(/^look-/, "").replace(/\.jpg$/, "") : "";
  if (pb === "jeans") return "mq-" + b + ".webp";
  if (pb === "boxer-brown") return "mqb-" + b + ".webp";
  if (pb === "boxer-burgundy") return "mqr-" + b + ".webp";
  if (pb === "boxer-black") return "mqk-" + b + ".webp";
  if (pb === "pants-navy") return "mqn-" + b + ".webp";
  return "";
}

function mqScene(tc, bc, view) {
  const t = tc && tc.mq ? tc.mq : "", b = bc && bc.mq ? bc.mq : "";
  let s = view === true ? "b" : (view || "f");
  if (!t && !b) return null;
  if (s === "l" || s === "r") {
    if (t && !b && tc.side) return { base: "m-" + tc.side + "-" + s + ".webp", over: "" };
    if (b && !t && bc.side) return { base: "m-" + bc.side + "-" + s + ".webp", over: "" };
    if (t && b && tc.side && bc.side) return { base: "m-" + bc.side + "-" + s + ".webp", over: "mt-" + tc.side + "-" + s + ".webp" };
    s = "f";
  }
  if (b) return { base: "m-" + b + "-" + s + ".webp", over: t ? "mt-" + t + "-" + s + ".webp" : "" };
  return { base: "m-" + t + "-" + s + ".webp", over: "" };
}

function fullBotOf(bc) {
  if (!bc || !bc.look) return "";
  const pb = bc.look.replace(/^look-/, "").replace(/\.jpg$/, "");
  if (pb === "pants-navy") return "mqp-navy.webp";
  return "";
}

function celebrate() {
  try {
    var cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:9999;pointer-events:none";
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    var COLORS = window.VX_PAL || ["#d4af37", "#f3d98b", "#fff1c1", "#ffffff", "#e8b84a"];
    var rockets = [], sparks = [], t0 = performance.now(), last = t0, launched = 0, nextLaunch = 0, TOTAL = 8, SPAN = 3200;
    function pick() { return COLORS[(Math.random() * COLORS.length) | 0]; }
    function burst(x, y) {
      var n = W < 600 ? 60 : 90, col = pick();
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, sp = (Math.random() * 0.7 + 0.3) * (W < 600 ? 190 : 260);
        sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 1.2 + Math.random() * 0.8, c: Math.random() < 0.75 ? col : pick() });
      }
    }
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      var el = now - t0;
      while (launched < TOTAL && el >= nextLaunch) {
        launched++; nextLaunch += SPAN / TOTAL * (0.6 + Math.random() * 0.8);
        rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, ty: H * (0.15 + Math.random() * 0.35), vy: -H * 1.1 });
      }
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      rockets = rockets.filter(function (r) {
        r.y += r.vy * dt; ctx.fillStyle = "#fff1c1"; ctx.fillRect(r.x - 1.5, r.y, 3, 10);
        if (r.y <= r.ty) { burst(r.x, r.y); return false; }
        return true;
      });
      sparks = sparks.filter(function (s) {
        s.life += dt; if (s.life > s.max) return false;
        s.vy += 140 * dt; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt;
        var a = 1 - s.life / s.max; ctx.globalAlpha = a; ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.8 + a * 1.2, 0, 6.283); ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
      if (launched < TOTAL || rockets.length || sparks.length) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
    setTimeout(function () { if (cv.parentNode) cv.remove(); }, 9000);
  } catch (e) {}
}
