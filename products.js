// ALL products live here. Rule: every product ends with "}," except the last one ends with "}"
// type: "hoodie" | "tee" | "pants"      (pants can also have variant: "straight" | "wide" | "jogger")
// colors: the colours the customer can pick. Each colour has:
//    name  - shown to the customer
//    hex   - the colour (used to draw the garment when there is no photo)
//    img   - (optional) transparent PNG photo of the FRONT, e.g. img: "hoodie1.png"
//    back  - (optional) transparent PNG photo of the BACK. Without it, the Back button is hidden for photo colours.
// A colour with no img is drawn by the code (front and back are both drawn).
const CATEGORIES = {
  hoodies: { title: "Hoodies",  sizes: ["S", "M", "L", "XL"],       defaultSize: "M" },
  tshirts: { title: "T-Shirts", sizes: ["S", "M", "L", "XL"],       defaultSize: "M" },
  pants:   { title: "Pants",    sizes: ["30", "32", "34", "36"],    defaultSize: "32" }
};

const products = [
  // ---- Hoodies (real photos) ----
  { id: 12, cat: "hoodies", type: "hoodie", name: "Blue Graphic Hoodie", price: 900,
    colors: [ { name: "Sky Blue", hex: "#9cc3ec", img: "hoodie1.png" } ],
    desc: "Soft sky-blue fleece hoodie with a bold back print. Relaxed oversized fit." },
  { id: 13, cat: "hoodies", type: "hoodie", name: "Zip Hoodie", price: 1100,
    colors: [ { name: "Black", hex: "#1d1d20", img: "hoodie2.png" }, { name: "Grey", hex: "#c9cacd", img: "hoodie3.png" } ],
    desc: "Full-zip heavyweight hoodie with a checkered letter patch. Warm and soft inside." },
  // ---- NEW photo products (colours of the same product are grouped in one product) ----
  { id: 23, cat: "tshirts", type: "tee", name: "NY 9 Varsity Tee", price: 850,
    colors: [ { name: "Blue", hex: "#3d6585", img: "tee-ny-front.png", back: "tee-ny-back.png" } ],
    desc: "Cropped boxy tee with a big NY front print, a giant 9 on the back and layered sleeves." },
  { id: 24, cat: "tshirts", type: "tee", name: "Pinstripe Polo Tee", price: 800,
    colors: [ { name: "Navy", hex: "#1d2a4a", img: "polo-front.png", back: "polo-back.png" } ],
    desc: "Navy polo tee with white pinstripes. Chest print on the front, number 7 on the back." },
  { id: 31, cat: "pants", type: "pants", name: "Barrel Jeans", price: 1000,
    colors: [ { name: "Indigo", hex: "#25355a", img: "jeans-indigo.png" } ],
    desc: "Barrel-leg indigo denim with metal clasp details at the waist." },

  // ---- 12 more photos (DOLT demo photos): colours of the same product are grouped ----
  { id: 32, cat: "hoodies", type: "hoodie", name: "Arch Hoodie", price: 900,
    colors: [ { name: "Brown", hex: "#3b2a22", img: "arch-hoodie-brown.png" }, { name: "Navy", hex: "#1c2540", img: "arch-hoodie-navy.png" }, { name: "Burgundy", hex: "#5a1f2b", img: "arch-hoodie-burgundy.png" }, { name: "Black", hex: "#16161a", img: "arch-hoodie-black.png" } ],
    desc: "Heavyweight oversized hoodie with a big embroidered arch logo and a kangaroo pocket." },
  { id: 33, cat: "pants", type: "pants", name: "Boxer Waist Sweatpants", price: 800,
    colors: [ { name: "Brown", hex: "#3b2a22", img: "boxer-pants-brown.png" }, { name: "Navy", hex: "#1c2540", img: "boxer-pants-navy.png" }, { name: "Burgundy", hex: "#5a1f2b", img: "boxer-pants-burgundy.png" }, { name: "Black", hex: "#16161a", img: "boxer-pants-black.png" } ],
    desc: "Wide-leg fleece sweatpants with a layered boxer-style waistband and an embroidered logo." },
  { id: 34, cat: "pants", type: "pants", name: "Arch Sweatpants", price: 950,
    colors: [ { name: "Heather Grey", hex: "#d4d4d2", img: "arch-pants-grey.png" }, { name: "Navy", hex: "#1c2540", img: "arch-pants-navy.png" } ],
    desc: "Straight wide-leg sweatpants with a drawcord waist and an embroidered arch logo." },
  { id: 35, cat: "tshirts", type: "tee", name: "Better Off Long Sleeve", price: 800,
    colors: [ { name: "White / Black", hex: "#ecebe6", img: "ls-raglan.png" }, { name: "Black", hex: "#16161a", img: "ls-black.png" } ],
    desc: "Long sleeve tee with a bilingual Arabic and English chest print." },
  { id: 36, cat: "hoodies", type: "hoodie", name: "Wild Zip Hoodie", price: 1100,
    colors: [ { name: "Leopard", hex: "#3c3c42", img: "zip-leopard.png" }, { name: "Zebra", hex: "#e9e9e6", img: "zip-zebra.png" } ],
    desc: "Full-zip hoodie with an all-over animal print, double metal zip and ribbed cuffs." },
  { id: 37, cat: "hoodies", type: "hoodie", name: "Two-Tone Zip Hoodie", price: 1050,
    colors: [ { name: "Navy", hex: "#1c2540", img: "zip2-navy.png" }, { name: "Grey", hex: "#d4d4d2", img: "zip2-grey.png" } ],
    desc: "Full-zip hoodie with a contrast hood, embroidered arch logo and double metal zip." },

  // ---- OLD drawn products (hidden on the rack; kept because the home slider draws some of them) ----
  { id: 8, hide: true, cat: "tshirts", type: "tee", name: "Boxy Tee", price: 700, print: true,
    colors: [ { name: "White", hex: "#ecebe6" }, { name: "Black", hex: "#2a2a2f" }, { name: "Sand", hex: "#cdb892" } ],
    desc: "A boxy cotton tee with a small chest print. Light, breathable, easy to style." },
  { id: 9, hide: true, cat: "tshirts", type: "tee", name: "Oversized Tee", price: 900, print: true,
    colors: [ { name: "Black", hex: "#2a2a2f" }, { name: "Olive", hex: "#6b7a4a" }, { name: "White", hex: "#ecebe6" } ],
    desc: "Oversized fit in soft cotton. Drops off the shoulder for a relaxed look." },
  { id: 10, hide: true, cat: "tshirts", type: "tee", name: "Washed Tee", price: 1050, print: true,
    colors: [ { name: "Sand", hex: "#cdb892" }, { name: "Olive", hex: "#6b7a4a" }, { name: "Black", hex: "#2a2a2f" } ],
    desc: "Garment-washed for a worn-in feel from day one." },
  { id: 11, hide: true, cat: "tshirts", type: "tee", name: "Heavy Tee", price: 1050, print: true,
    colors: [ { name: "Olive", hex: "#6b7a4a" }, { name: "Sand", hex: "#cdb892" }, { name: "White", hex: "#ecebe6" } ],
    desc: "A thicker, structured tee that holds its shape, with a subtle print." },

  // ---- Pants (drawn: front and back) ----
  { id: 4, hide: true, cat: "pants", type: "pants", variant: "straight", name: "Classic Pants", price: 900,
    colors: [ { name: "Orange", hex: "#e2662c" }, { name: "Black", hex: "#232327" }, { name: "Navy", hex: "#25324f" } ],
    desc: "Straight-cut pants with clean lines and a comfortable mid rise." },
  { id: 5, hide: true, cat: "pants", type: "pants", variant: "straight", name: "Premium Pants", price: 1100,
    colors: [ { name: "Black", hex: "#232327" }, { name: "Grey", hex: "#8b8e94" }, { name: "Olive", hex: "#6b7a4a" } ],
    desc: "Our sharpest pair: premium fabric and a perfect straight leg." },
  { id: 6, hide: true, cat: "pants", type: "pants", variant: "jogger", name: "Sweat Pants", price: 950,
    colors: [ { name: "Grey", hex: "#8b8e94" }, { name: "Black", hex: "#232327" }, { name: "Navy", hex: "#25324f" } ],
    desc: "Soft jogger fit with ribbed cuffs. Made for lazy days and long walks." },
  { id: 7, hide: true, cat: "pants", type: "pants", variant: "wide", stitch: true, name: "Wide Jeans", price: 1050,
    colors: [ { name: "Washed Blue", hex: "#5d84b8" }, { name: "Dark Blue", hex: "#27406b" }, { name: "Black", hex: "#2a2a2e" } ],
    desc: "A wide-leg denim cut with a faded wash and contrast stitching." }
];
// (don't touch) the first colour is the default one
products.forEach(function (p) { p.color = p.colors[0].hex; });
