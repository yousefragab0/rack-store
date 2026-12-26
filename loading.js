/* VÆRIX loading indicator.
   A thin gold bar at the top of the screen and a small label at the bottom ("Loading…").
   It only shows up when something takes longer than about a second, so on a fast connection nobody sees it.
   Other scripts use it like this:
     VXLoad.start("name", { delay: 800, en: "text", ar: "نص" });   // something started loading
     VXLoad.done("name");                                          // it finished
     VXLoad.watch(imgElement, boxElement);                         // wait for one image (box gets the class vx-ld meanwhile)
*/
(function () {
  var jobs = {}, seq = 0, timer = 0, bar = null, pill = null, txt = null, shownAt = 0, shown = false;

  function isAr() { return document.documentElement.classList.contains("ar"); }
  function offline() { return navigator.onLine === false; }

  function build() {
    if (bar) return;
    bar = document.createElement("div"); bar.className = "vxl-bar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
    pill = document.createElement("div"); pill.className = "vxl-pill"; pill.setAttribute("role", "status");
    pill.innerHTML = "<b></b><span></span>"; txt = pill.lastChild;
    var host = document.body || document.documentElement;
    host.appendChild(bar); host.appendChild(pill);
  }

  function label(oldest, custom) {
    var ar = isAr();
    if (offline()) return ar ? "مفيش اتصال بالإنترنت" : "No internet connection";
    if (custom) return ar ? custom.ar : custom.en;
    if (oldest > 6000) return ar ? "النت بطيء… لسه بيحمّل" : "Slow connection… still loading";
    return ar ? "جاري التحميل…" : "Loading…";
  }

  function show(text) {
    build();
    if (txt.textContent !== text) txt.textContent = text;
    if (!shown) { shown = true; shownAt = Date.now(); }
    bar.classList.add("on"); pill.classList.add("on");
  }
  function hide() {
    if (!shown || Date.now() - shownAt < 600) return;   // stay visible for a moment so it never flickers
    shown = false; bar.classList.remove("on"); pill.classList.remove("on");
  }

  function finish(k) {
    var j = jobs[k]; if (!j) return;
    if (j.box && --j.box._vxn <= 0) j.box.classList.remove("vx-ld");
    delete jobs[k];
  }

  function tick() {
    var now = Date.now(), any = false, visible = false, oldest = 0, custom = null;
    Object.keys(jobs).forEach(function (k) {
      var j = jobs[k], age = now - j.t;
      if ((j.img && j.img.complete) || age > j.max) { finish(k); return; }
      any = true;
      if (age >= j.delay) { visible = true; if (j.en) custom = j; else if (age > oldest) oldest = age; }
    });
    if (visible || offline() && any) show(label(oldest, custom && !oldest ? custom : null));
    else hide();
    if (!any && !shown) { clearInterval(timer); timer = 0; }
  }
  function run() { if (!timer) timer = setInterval(tick, 250); }

  function start(k, o) {
    o = o || {};
    if (jobs[k]) return;
    jobs[k] = { t: Date.now(), delay: o.delay || 800, max: o.max || 25000, en: o.en, ar: o.ar };
    run();
  }
  function watch(img, box) {
    if (!img || img.complete) return;
    var k = "img" + (++seq);
    jobs[k] = { t: Date.now(), delay: 800, max: 15000, img: img, box: box || null };
    if (box) { box._vxn = (box._vxn || 0) + 1; box.classList.add("vx-ld"); }
    run();
  }

  window.VXLoad = { start: start, done: finish, watch: watch };

  // the page itself
  if (document.readyState !== "complete") {
    start("page");
    window.addEventListener("load", function () { finish("page"); });
  }
  window.addEventListener("offline", function () { run(); tick(); });
  window.addEventListener("online", function () { tick(); });
})();
