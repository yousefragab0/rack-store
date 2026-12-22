(function () {
  var KEY = "vx_lang";
  function saved() { try { return localStorage.getItem(KEY) === "ar" ? "ar" : "en"; } catch (e) { return "en"; } }
  var lang = saved();

  var GOV = {
    "Cairo": "القاهرة", "Giza": "الجيزة", "Alexandria": "الإسكندرية", "Qalyubia": "القليوبية", "Sharqia": "الشرقية",
    "Dakahlia": "الدقهلية", "Beheira": "البحيرة", "Gharbia": "الغربية", "Monufia": "المنوفية", "Kafr El Sheikh": "كفر الشيخ",
    "Damietta": "دمياط", "Port Said": "بورسعيد", "Ismailia": "الإسماعيلية", "Suez": "السويس", "Fayoum": "الفيوم",
    "Beni Suef": "بني سويف", "Minya": "المنيا", "Asyut": "أسيوط", "Sohag": "سوهاج", "Qena": "قنا", "Luxor": "الأقصر",
    "Aswan": "أسوان", "Red Sea": "البحر الأحمر", "New Valley": "الوادي الجديد", "Matrouh": "مطروح",
    "North Sinai": "شمال سيناء", "South Sinai": "جنوب سيناء"
  };

  var D = {
    "Shipping across Egypt · Cash on delivery": "شحن لكل محافظات مصر · الدفع عند الاستلام",
    "All": "الكل", "Hoodies": "هوديز", "Jackets": "جاكيتات", "T-Shirts": "تيشيرتات", "Pants": "بناطيل", "Shop": "المتجر",
    "Close": "إغلاق", "Front": "قدام", "Back": "ضهر", "front": "قدام", "back": "ضهر",
    "Select size": "اختار المقاس", "Size": "المقاس", "Height": "الطول", "Weight": "الوزن", "cm": "سم", "kg": "كجم",
    "Add to Cart": "أضف للسلة", "ADD TO CART": "أضف للسلة", "Add to cart": "أضف للسلة",
    "Added to cart ✓": "اتضافت للسلة ✓", "Sold out": "خلصت", "SOLD OUT": "خلصت", "sold out": "خلصت",
    "NEW COLLECTION": "كولكشن جديد", "PREMIUM STREETWEAR": "ستريت وير فاخر",
    "Add pieces to your cart and they show up here.": "ضيف قطع للسلة وهتظهر هنا.",
    "Tap a piece on the rack to wear it.": "دوس على قطعة من الرف عشان المانيكان يلبسها.",
    "Tap a piece to open it · Drag to slide the rack": "دوس على قطعة عشان تفتحها · اسحب عشان تحرك الرف",
    "Tap to wear it": "دوس عشان المانيكان يلبسها",
    "No fitting-room photo for this piece yet.": "مفيش صورة تجربة للقطعة دي لسه.",
    "EGP": "ج.م",
    "About": "من نحن", "Size guide": "دليل المقاسات", "Shipping & returns": "الشحن والاسترجاع", "Contact": "تواصل معنا",
    "Privacy": "الخصوصية", "Track order": "تتبع الطلب",
    "© 2026 VÆRIX. All rights reserved.": "© 2026 VÆRIX. جميع الحقوق محفوظة.",
    "Cart": "السلة", "Product": "المنتج", "Previous": "السابق", "Next": "التالي", "Slide left": "حرّك لليسار", "Slide right": "حرّك لليمين",
    "Try it on the mannequin": "جرّبها على المانيكان", "Language": "اللغة", "Remove": "شيل",
    "Top": "علوي", "Bottom": "سفلي",
    "Everything you need to know before you order.": "كل اللي محتاج تعرفه قبل ما تطلب.",
    "VÆRIX is a streetwear brand from Egypt. Hoodies, jackets, tees and pants, made in small drops and sold straight to you. You see every piece on a hanger and on a mannequin before you order.": "VÆRIX براند ستريت وير مصري. هوديز وجاكيتات وتيشيرتات وبناطيل، بنطرحها على دفعات صغيرة وبنبيعها ليك مباشرة. بتشوف كل قطعة على الشماعة وعلى المانيكان قبل ما تطلب.",
    "Tell us your height and weight and we suggest a size. It is the same suggestion you see on every product page.": "قولنا طولك ووزنك ونقترح عليك المقاس. هو نفس الاقتراح اللي بيظهر في كل صفحة منتج.",
    "Hoodies, jackets & T-shirts": "هوديز وجاكيتات وتيشيرتات",
    "Height / Weight": "الطول / الوزن",
    "Between two sizes, or unsure? Send us a message on WhatsApp and we will help you choose.": "بين مقاسين أو مش متأكد؟ ابعتلنا على واتساب وهنساعدك تختار.",
    "Delivery": "التوصيل", "We ship across Egypt.": "بنشحن لكل محافظات مصر.",
    "Pay in cash when your order arrives.": "بتدفع كاش لما الطلب يوصلك.",
    "Delivery takes 3 to 5 working days after we confirm your order.": "التوصيل بياخد من 3 لـ5 أيام عمل بعد ما نأكد طلبك.",
    "The delivery fee depends on your governorate. You see it in your cart before you order.": "سعر الشحن بيعتمد على محافظتك. وبتشوفه في السلة قبل ما تطلب.",
    "Delivery fees": "سعر الشحن",
    "Exchanges & returns": "الاستبدال والاسترجاع",
    "You can exchange a piece within 7 days of receiving it.": "تقدر تستبدل القطعة خلال 7 أيام من استلامها.",
    "It must be unworn, unwashed and with its tags.": "لازم تكون غير ملبوسة وغير مغسولة ومعاها التاجات.",
    "Message us on WhatsApp with your order details and we arrange the exchange.": "ابعتلنا على واتساب بتفاصيل طلبك وهنرتب الاستبدال.",
    "How to order": "إزاي تطلب",
    "Pick your pieces and add them to the cart.": "اختار قطعك وضيفها للسلة.",
    "Fill in your name, phone and address and place your order.": "اكتب اسمك وتليفونك وعنوانك وأكد الطلب.",
    "We contact you to confirm it, then ship it. You pay on delivery.": "هنتواصل معاك نأكده وبعدين نشحنه. وبتدفع عند الاستلام.",
    "Follow it any time on the": "تابعه في أي وقت من صفحة",
    "page with your order number and phone.": "برقم طلبك وتليفونك.",
    "The fastest way to reach us is WhatsApp. We also reply on Instagram.": "أسرع طريق للتواصل معانا هو واتساب. وبنرد كمان على إنستجرام.",
    "WhatsApp": "واتساب", "Instagram": "إنستجرام",
    "Privacy policy": "سياسة الخصوصية",
    "Short version: what you type in the order form is sent to us and used only to deliver your order.": "باختصار: اللي بتكتبه في فورم الطلب بيوصلنا، وبنستخدمه بس عشان نوصلك طلبك.",
    "What we collect": "إحنا بنجمع إيه",
    "Only what you type into the order form: your name, phone number, governorate and address, your email if you choose to give it, plus the pieces and sizes in your cart. We use it to confirm and deliver your order.": "بس اللي بتكتبه في فورم الطلب: اسمك ورقم تليفونك ومحافظتك وعنوانك، وإيميلك لو حبيت تكتبه، والقطع والمقاسات اللي في سلتك. بنستخدمهم عشان نأكد طلبك ونوصله.",
    "This website has no accounts, no payment forms and no tracking or advertising tools. We do not collect your data in the background.": "الموقع ده مفيهوش حسابات ولا فورم دفع ولا أدوات تتبع أو إعلانات. ومبنجمعش بياناتك في الخلفية.",
    "Where it goes": "بتروح فين",
    "When you press the order button, your name, phone, address and cart are sent to our order sheet, which is kept in Google Sheets, and we get an email about it. Google hosts that sheet for us, and nobody else receives a copy.": "لما تدوس زرار الطلب، اسمك وتليفونك وعنوانك وسلتك بيتبعتوا لجدول الطلبات بتاعنا، وهو محفوظ على Google Sheets، وبيوصلنا إيميل بالطلب. جوجل بتستضيف الجدول ده لينا، ومحدش غيرنا بيستلم نسخة.",
    "We use your details only to confirm and deliver your order. We never sell them or share them with anyone else.": "بنستخدم بياناتك بس عشان نأكد طلبك ونوصله. ومبنبيعهاش ولا بنشاركها مع حد.",
    "If you give your email, we use it only to send you a copy of your order.": "لو كتبت إيميلك، بنستخدمه بس عشان نبعتلك نسخة من طلبك.",
    "You can follow your order on the Track order page. It needs both the order number and the phone number you ordered with, so nobody else can see it.": "تقدر تتابع طلبك من صفحة تتبع الطلب. محتاجة رقم الطلب ورقم التليفون اللي طلبت بيه، عشان محدش غيرك يشوفه.",
    "Instagram and WhatsApp are run by Meta and have their own privacy policies. Once you leave this site for them, those apply.": "إنستجرام وواتساب تابعين لشركة Meta ولهم سياسات خصوصية خاصة بيهم. أول ما تطلع من موقعنا ليهم، سياساتهم هي اللي بتتطبق.",
    "What stays on your device": "اللي بيفضل على جهازك",
    "To work, the site saves a few small things in your own browser: the pieces in your cart, the height and weight you entered for size suggestions, and what the mannequin is wearing. They stay on your device and are never sent to us. Clear your browser data and they are gone.": "عشان الموقع يشتغل، بيحفظ كام حاجة صغيرة في متصفحك إنت: القطع اللي في السلة، والطول والوزن اللي كتبتهم لاقتراح المقاس، واللي لابسه المانيكان. بيفضلوا على جهازك ومبيتبعتوش لينا. ولو مسحت بيانات المتصفح بيختفوا.",
    "Fonts": "الخطوط",
    "The opening animation loads a font from Google Fonts, so Google may see your IP address when it loads. Nothing else on the site loads from another company.": "أنيميشن الافتتاح بيحمّل خط من Google Fonts، فممكن جوجل تشوف الـIP بتاعك وقت التحميل. مفيش أي حاجة تانية في الموقع بتتحمل من شركة تانية.",
    "How long we keep your details": "بنحتفظ ببياناتك قد إيه",
    "We keep your order only as long as we need it to deliver it, handle an exchange, or keep our sales records. Ask us to delete it and we will, unless the law makes us keep it.": "بنحتفظ بطلبك بس طول ما محتاجينه عشان نوصله أو نعمل استبدال أو نحتفظ بسجلات مبيعاتنا. اطلب مننا نمسحه وهنمسحه، إلا لو القانون بيلزمنا نحتفظ بيه.",
    "Your choices": "اختياراتك",
    "You can ask what we hold about you, ask us to correct it, or ask us to delete it. Message us on WhatsApp or Instagram.": "تقدر تسألنا إحنا ماسكين عنك إيه، أو تطلب تصحيحه، أو تطلب مسحه. ابعتلنا على واتساب أو إنستجرام.",
    "Last updated: December 2026.": "آخر تحديث: ديسمبر 2026.",
    "Track your order": "تتبع طلبك",
    "Enter your order number and the phone number you ordered with.": "اكتب رقم طلبك ورقم التليفون اللي طلبت بيه.",
    "Track": "تتبع", "Checking...": "بنشوف...",
    "Order number (VX-XXXXXXX)": "رقم الطلب (VX-XXXXXXX)",
    "Phone (e.g. 01012345678)": "التليفون (مثلًا 01012345678)",
    "Received": "تم الاستلام", "Cancelled": "اتلغى", "Confirmed": "تم التأكيد", "On its way": "في الطريق", "Delivered": "تم التسليم",
    "What you ordered": "اللي طلبته",
    "This order was cancelled. Message us if you have a question.": "الطلب ده اتلغى. ابعتلنا لو عندك أي سؤال.",
    "Please enter the order number exactly as in your confirmation.": "اكتب رقم الطلب زي ما هو في رسالة التأكيد.",
    "Please enter the phone number you ordered with.": "اكتب رقم التليفون اللي طلبت بيه.",
    "We could not find this order. Check the order number and the phone number you ordered with.": "مقدرناش نلاقي الطلب ده. اتأكد من رقم الطلب ورقم التليفون اللي طلبت بيه.",
    "We could not check your order right now. Please try again in a minute, or message us on WhatsApp with your order number.": "مقدرناش نشوف طلبك دلوقتي. جرب تاني بعد دقيقة، أو ابعتلنا على واتساب برقم طلبك.",
    "This page does not exist.": "الصفحة دي مش موجودة.", "GO TO THE SHOP": "روح للمتجر",
    "Your cart": "سلتك", "Your mannequin": "المانيكان بتاعك", "Your cart is empty.": "سلتك فاضية.", "Start shopping": "ابدأ التسوق",
    "Items": "القطع", "Total": "الإجمالي", "Choose your governorate": "اختار محافظتك",
    "Full name": "الاسم بالكامل", "Email (optional, we send you a copy)": "الإيميل (اختياري، هنبعتلك نسخة)",
    "Governorate": "المحافظة", "Delivery address": "عنوان التوصيل",
    "Place order": "أكد الطلب", "Order via WhatsApp": "اطلب عن طريق واتساب",
    "Please enter your name.": "اكتب اسمك.", "Please enter a valid Egyptian phone number.": "اكتب رقم تليفون مصري صحيح.",
    "That email does not look right. Leave it empty if you prefer.": "الإيميل ده شكله مش صح. سيبه فاضي لو تحب.",
    "Please choose your governorate.": "اختار محافظتك.", "Please enter your delivery address.": "اكتب عنوان التوصيل.",
    "Some pieces in your cart are sold out. Remove them to continue.": "فيه قطع في سلتك خلصت. شيلها عشان تكمل.",
    "Your order was just sent. Please wait a minute before sending another.": "طلبك لسه مبعوت. استنى دقيقة قبل ما تبعت طلب تاني.",
    "Your order is ready in WhatsApp.": "طلبك جاهز في واتساب.",
    "Press send there and we will confirm it with you. Nothing is ordered until you send the message.": "دوس إرسال هناك وهنأكده معاك. مفيش طلب اتعمل لحد ما تبعت الرسالة.",
    "Thank you, your order is in.": "شكرًا ليك، طلبك وصلنا.", "Order number": "رقم الطلب",
    "Track my order": "تتبع طلبي", "Back to the shop": "ارجع للمتجر",
    "We could not send your order. Please try again, or send it on WhatsApp.": "مقدرناش نبعت طلبك. جرب تاني، أو ابعته على واتساب.",
    "Send it on WhatsApp instead": "ابعته على واتساب بدل كده",
    "You already ordered with this number:": "إنت طلبت قبل كده بنفس الرقم ده:",
    "Open Track order and enter your full order number to see the details.": "افتح تتبع الطلب واكتب رقم طلبك كامل عشان تشوف التفاصيل.",
  };

  Object.assign(D, { "Size chart": "جدول المقاسات", "More like this": "قطع شبيهة", "Discount code": "كود الخصم", "Apply": "تطبيق", "Discount": "الخصم",
    "Free": "مجاني", "You get free delivery": "التوصيل عليك مجاني", "Code applied": "تم تطبيق الكود", "That code does not work.": "الكود ده مش شغال.",
    "We could not check the code. Try again.": "مقدرناش نتأكد من الكود. جرب تاني.", "Chest (cm)": "الصدر (سم)", "Length (cm)": "الطول (سم)", "Waist (cm)": "الوسط (سم)" });
  function pieces(n) { n = +n; return n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتين" : (n >= 3 && n <= 10) ? n + " قطع" : n + " قطعة"; }
  function gov(g) { return GOV[g] || g; }
  function egp(s) { return s.replace(/EGP\s*([\d,]+)/g, "$1 ج.م"); }

  var PATTERNS = [
    [/^(\d+) pieces?$/, function (m) { return pieces(m[1]); }],
    [/^(\d+) of (\d+)$/, function (m) { return m[1] + " من " + m[2]; }],
    [/^(\d+) kg$/, function (m) { return m[1] + " كجم"; }],
    [/^(\d+) cm$/, function (m) { return m[1] + " سم"; }],
    [/^Wearing: (.*)$/, function (m) { return "لابس: " + m[1]; }],
    [/^Added: (.*)$/, function (m) { return "اتضاف: " + m[1]; }],
    [/^Delivery \((.+)\) (EGP [\d,]+)$/, function (m) { return "التوصيل (" + gov(m[1]) + ") " + egp(m[2]); }],
    [/^Top: (.*)$/, function (m) { return "علوي: " + m[1]; }],
    [/^Bottom: (.*)$/, function (m) { return "سفلي: " + m[1]; }],
    [/^Color: (.*)$/, function (m) { return "اللون: " + m[1]; }],
    [/^Size (\S+)$/, function (m) { return "المقاس " + m[1]; }],
    [/^Order (VX-\S+)$/, function (m) { return "الطلب " + m[1]; }],
    [/^Order number (VX-\S+)$/, function (m) { return "رقم الطلب " + m[1]; }],
    [/^Total\s+(.+)$/, function (m) { return "الإجمالي  " + egp(m[1]); }],
    [/^Delivery \((.+)\)$/, function (m) { return "التوصيل (" + gov(m[1]) + ")"; }],
    [/^(.+) sold out$/, function (m) { return m[1] + " خلصت"; }],
    [/^SOLD OUT, please remove it$/, function () { return "خلصت، شيلها من السلة"; }],
    [/^Checkout$/, function () { return "إتمام الطلب"; }],
    [/^([A-Za-z' ]+(?:, [A-Za-z' ]+)*): EGP (\d+)$/, function (m) { return m[1].split(", ").map(gov).join("، ") + ": " + m[2] + " ج.م"; }],
    [/^Your order number is (VX-\S+?)\.$/, function (m) { return "رقم طلبك " + m[1] + "."; }],
    [/^We will contact you on (\S+) to confirm the delivery\. You pay when it arrives\.( A copy is on its way to your email\.)?$/, function (m) {
      return "هنتواصل معاك على " + m[1] + " عشان نأكد التوصيل. وبتدفع لما الطلب يوصل." + (m[2] ? " وهتوصلك نسخة من الطلب على إيميلك." : "");
    }],
    [/^Tracking is not available right now\. Message us on WhatsApp with your order number (VX-\S+?)\.$/, function (m) { return "التتبع مش متاح دلوقتي. ابعتلنا على واتساب برقم طلبك " + m[1] + "."; }]
  ];
  var TITLES = {
    "Shop": "المتجر", "Cart": "السلة", "Privacy policy": "سياسة الخصوصية", "Track your order": "تتبع طلبك",
    "Page not found": "الصفحة مش موجودة", "About, sizes, shipping & contact": "من نحن والمقاسات والشحن والتواصل",
    "Hoodies": "هوديز", "Jackets": "جاكيتات", "T-Shirts": "تيشيرتات", "Pants": "بناطيل", "All": "الكل", "Product": "المنتج"
  };

  function seg(t) {
    if (Object.prototype.hasOwnProperty.call(D, t)) return D[t];
    if (Object.prototype.hasOwnProperty.call(GOV, t)) return GOV[t];
    for (var i = 0; i < PATTERNS.length; i++) { var m = PATTERNS[i][0].exec(t); if (m) return PATTERNS[i][1](m); }
    var am = /^Add (EGP [\d,]+) more for free delivery$/.exec(t); if (am) return "ضيف " + egp(am[1]) + " كمان وتاخد توصيل مجاني";
    var mm = /^This code needs an order of at least (EGP [\d,]+)\.$/.exec(t); if (mm) return "الكود ده محتاج طلب بـ " + egp(mm[1]) + " على الأقل.";
    var tm = /^(.+) \| VÆRIX$/.exec(t);
    if (tm && TITLES[tm[1]]) return TITLES[tm[1]] + " | VÆRIX";
    return egp(t);
  }
  function tr(s) {
    var lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s)[0], t = s.trim();
    if (!t) return s;
    var out;
    if (t.indexOf(" · ") > -1 && !Object.prototype.hasOwnProperty.call(D, t)) out = t.split(" · ").map(seg).join(" · ");
    else out = seg(t);
    return out === t ? s : lead + out + trail;
  }

  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  var orig = new WeakMap(), shown = new WeakMap();
  function skipNode(n) {
    var p = n.parentNode; if (!p) return true;
    var nm = p.nodeName; if (nm === "SCRIPT" || nm === "STYLE" || nm === "NOSCRIPT" || nm === "TEXTAREA") return true;
    return false;
  }
  function doText(n) {
    if (skipNode(n)) return;
    var cur = n.nodeValue;
    if (shown.get(n) !== cur) orig.set(n, cur);
    var o = orig.get(n); if (o == null) return;
    var want = lang === "ar" ? tr(o) : o;
    if (want !== cur) n.nodeValue = want;
    shown.set(n, n.nodeValue);
  }
  function doAttr(el, a) {
    var v = el.getAttribute(a); if (v == null) return;
    var rec = orig.get(el); if (!rec) { rec = {}; orig.set(el, rec); }
    var sh = shown.get(el); if (!sh) { sh = {}; shown.set(el, sh); }
    if (sh[a] !== v) rec[a] = v;
    var o = rec[a]; if (o == null) return;
    var want = lang === "ar" ? tr(o) : o;
    if (want !== v) el.setAttribute(a, want);
    sh[a] = el.getAttribute(a);
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { ATTRS.forEach(function (a) { if (root.hasAttribute(a)) doAttr(root, a); }); }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else ATTRS.forEach(function (a) { if (n.hasAttribute(a)) doAttr(n, a); });
    }
  }
  var obs;
  function startObs() {
    if (obs || !document.documentElement) return;
    obs = new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(function (n) { walk(n); });
      });
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function setHtml() {
    var h = document.documentElement;
    h.lang = lang === "ar" ? "ar" : "en";
    h.classList.toggle("ar", lang === "ar");
  }
  function apply() { setHtml(); walk(document); }
  function set(l) {
    lang = l === "ar" ? "ar" : "en";
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
    try { window.dispatchEvent(new CustomEvent("vxlang", { detail: lang })); } catch (e) {}
  }
  window.vxLang = { get: function () { return lang; }, set: set, tr: tr };

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lang");
    if (b) { e.preventDefault(); set(lang === "ar" ? "en" : "ar"); }
  });

  setHtml();
  startObs();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
})();
