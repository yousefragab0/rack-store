// ALL products live here. Rule: every product ends with "}," except the last one ends with "}"
// type: "hoodie" | "tee" | "pants"      (pants can also have variant: "straight" | "wide" | "jogger")
// colors: the colours the customer can pick. Each colour has:
//    name  - shown to the customer
//    hex   - the colour (used to draw the garment when there is no photo)
//    img   - (optional) transparent PNG photo of the FRONT, e.g. img: "hoodie1.png" (photo of it worn on the mannequin)
//    back  - (optional) transparent PNG photo of the BACK. Without it, the Back button is hidden for photo colours.
//    out   - (optional) what is SOLD OUT in this colour:  out: ["XL"]  = only size XL is sold out;  out: true  = the whole colour is sold out.
//            Delete the line when it is back in stock. Example:  { name: "Black", hex: "#111", img: "h-x.webp", out: ["S", "XL"] }
// A colour with no img is drawn by the code (front and back are both drawn).
const CATEGORIES = {
  hoodies: { title: "Hoodies",  sizes: ["S", "M", "L", "XL"],       defaultSize: "M" },
  jackets: { title: "Jackets",  sizes: ["S", "M", "L", "XL"],       defaultSize: "M" },
  tshirts: { title: "T-Shirts", sizes: ["S", "M", "L", "XL"],       defaultSize: "M" },
  pants:   { title: "Pants",    sizes: ["30", "32", "34", "36"],    defaultSize: "32" }
};

const products = [

  // ---- new products: front + back photos ----
  { id: 41, cat: "pants", type: "pants", name: "Track Pants", price: 850,
    colors: [ { name: "Black", mq: "trk", side: "trk", hex: "#1d1d20", img: "h-trk.webp", back: "n-trk-back.webp" } ],
    desc: "Wide-leg track pants with a pintuck front, side slits at the hem and an embroidered chest logo." },
  { id: 42, cat: "tshirts", type: "tee", name: "247 Mesh Tee", price: 600,
    colors: [ { name: "White", mq: "t247", hex: "#ecebe6", img: "h-t247.webp", back: "n-t247-back.webp" } ],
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
    colors: [ { name: "White", mq: "heart", hex: "#f1f0ec", img: "h-heart.webp", back: "n-heart-back.webp" } ],
    desc: "Soft cotton boxy tee with a small embroidered heart on the chest." },
  { id: 48, cat: "tshirts", type: "tee", name: "Duck Tee", price: 600,
    colors: [ { name: "Black", mq: "duck", hex: "#111114", img: "h-duck.webp", back: "n-duck-back.webp" } ],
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
// (don't touch) is this size sold out in this colour?  (size left out = is the whole colour sold out?)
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
// (don't touch) the first colour is the default one
products.forEach(function (p) { p.color = p.colors[0].hex; });
