// Home and Features pages (Dec 2026). No cookies, nothing sent, nothing loaded from another site.
(function () {
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  // Preview pictures load a little before their clip comes into view.
  var posters = $$("[data-poster]"), showPic = function (v) { v.poster = v.dataset.poster; };
  if (!("IntersectionObserver" in window)) posters.forEach(showPic);
  else { var pics = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { showPic(e.target); pics.unobserve(e.target); } }); }, { rootMargin: "450px 0px" }); posters.forEach(function (v) { pics.observe(v); }); }

  // Menu (small screens) and Get the app: Escape, a tap elsewhere or moving on closes them. Only one is open at a time.
  var get = $(".get-app"), btn = $(".menu-btn"), nav = $(".main-nav"), head = $(".site-head");
  function menu(open) { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); if (open) get.open = false; }
  btn.addEventListener("click", function () { menu(!nav.classList.contains("open")); });
  // The links come before the button in the page, so Tab from the button goes into the open menu, and Shift+Tab from its first link comes back.
  btn.addEventListener("keydown", function (e) { if (e.key === "Tab" && !e.shiftKey && nav.classList.contains("open")) { e.preventDefault(); nav.querySelector("a").focus(); } });
  nav.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !nav.classList.contains("open")) return;
    var all = [].filter.call(nav.querySelectorAll("a, button"), function (x) { return x.getClientRects().length; });
    if (document.activeElement === (e.shiftKey ? all[0] : all[all.length - 1])) { e.preventDefault(); btn.focus(); if (!e.shiftKey) menu(false); }
  });
  // Anything moved to by Tab or a link stays clear of the header, however tall large text makes it.
  function clear() { root.style.scrollPaddingTop = head.offsetHeight + 16 + "px"; }
  clear(); if ("ResizeObserver" in window) new ResizeObserver(clear).observe(head);
  get.addEventListener("toggle", function () { if (get.open) menu(false); });
  document.addEventListener("pointerdown", function (e) { if (get.open && !get.contains(e.target)) get.open = false; if (nav.classList.contains("open") && !nav.contains(e.target) && !btn.contains(e.target)) menu(false); });
  head.addEventListener("focusout", function (e) { var t = e.relatedTarget; if (!t) return; if (get.open && !get.contains(t)) get.open = false; if (nav.classList.contains("open") && !nav.contains(t) && t !== btn) menu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (get.open) { get.open = false; get.querySelector("summary").focus(); } else if (nav.classList.contains("open")) { menu(false); btn.focus(); }
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });

  // Clips: only the one most in view plays. Each has its own button. Nothing starts by itself with reduced motion, Data Saver or "Stop animation".
  var clips = $$("[data-clip]"), less = matchMedia("(prefers-reduced-motion: reduce)"), save = navigator.connection && navigator.connection.saveData, seen = new Map();
  function quiet() { return save || root.classList.contains("anim-stopped"); }
  function start(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function label(v) { var b = v.parentNode.querySelector(".video-toggle"), n = v.closest("figure").querySelector("figcaption strong, figcaption h3"); b.textContent = v.paused ? "▶" : "❚❚"; b.setAttribute("aria-label", (v.paused ? "Play this clip" : "Pause this clip") + (n ? ": " + n.textContent : "")); }
  function best() {
    var top = .4, pick = null; if (!quiet()) seen.forEach(function (r, v) { if (r > top && v.dataset.user !== "paused") { pick = v; top = r; } });
    clips.forEach(function (v) { if (v.dataset.user === "playing" && seen.get(v) > .15) return; if (v === pick) { if (v.paused) start(v); } else if (!v.paused) v.pause(); });
  }
  // data-from / data-to: the part of the clip that shows the feature, round and round.
  clips.forEach(function (v) {
    var from = +v.dataset.from || 0, to = +v.dataset.to || 0, b = v.parentNode.querySelector(".video-toggle"); b.hidden = false; label(v);
    v.addEventListener("play", function () { if (v.currentTime < from) v.currentTime = from; label(v); });
    if (to) { v.addEventListener("timeupdate", function () { if (v.currentTime >= to) v.currentTime = from; }); v.addEventListener("ended", function () { v.currentTime = from; start(v); }); }
    v.addEventListener("pause", function () { label(v); });
    function toggle() { if (v.paused) { clips.forEach(function (o) { if (o !== v) { if (o.dataset.user === "playing") o.dataset.user = ""; o.pause(); } }); v.dataset.user = "playing"; start(v); } else { v.dataset.user = "paused"; v.pause(); } }
    v.addEventListener("click", toggle); b.addEventListener("click", toggle);
  });
  if ("IntersectionObserver" in window) {
    var view = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.intersectionRect.width / e.boundingClientRect.width * e.intersectionRect.height / Math.min(innerHeight, (e.target.closest(".tile") || e.target).getBoundingClientRect().height)); if (!e.isIntersecting && e.target.dataset.user === "playing") e.target.dataset.user = ""; }); best(); }, { threshold: [0, .15, .25, .4, .55, .7, .85, 1] });
    clips.forEach(function (v) { view.observe(v); });
    var off = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("mv-off", !e.isIntersecting); }); });
    $$(".volcano:not(.rise), .rise .smoke").forEach(function (e) { off.observe(e); });
  }

  // The film: a clear play button over its picture. The browser's own controls come with it.
  var film = $(".tour-grid video"), big = $(".big-play");
  if (film && big) { film.controls = false; big.hidden = false; big.addEventListener("click", function () { film.controls = true; big.hidden = true; film.focus(); start(film); }); }

  // Stop animation / Start animation. Kept only until the tab is closed (sessionStorage): no cookie, nothing sent.
  var KEY = "chessosaurus-animation", stops = $$("[data-anim]");
  function words() { var s = root.classList.contains("anim-stopped"); stops.forEach(function (b) { b.hidden = false; b.querySelector("span").textContent = s ? "Start animation" : "Stop animation"; b.title = s ? "Start animation" : "Stop animation"; }); }
  stops.forEach(function (b) {
    b.addEventListener("click", function () {
      var stop = root.classList.toggle("anim-stopped");
      try { if (stop) sessionStorage.setItem(KEY, "stopped"); else if (less.matches) sessionStorage.setItem(KEY, "on"); else sessionStorage.removeItem(KEY); } catch (e) {}
      if (stop) clips.forEach(function (v) { if (v.dataset.user === "playing") v.dataset.user = ""; });
      words(); best(); document.dispatchEvent(new Event("animation-choice"));
    });
  });
  words();

  // The cast: a native slider, with two buttons that move it along.
  // On phones the four clip tiles are a slider too.
  ["dinos", "tiles"].forEach(function (id) {
    var row = document.getElementById(id), ways = $$('[data-for="' + id + '"]'); if (!row) return;
    var ends = function () { var m = row.scrollWidth - row.clientWidth - 4; ways.forEach(function (b) { b.setAttribute("aria-disabled", (+b.dataset.slide < 0 ? row.scrollLeft < 4 : row.scrollLeft > m) ? "true" : "false"); }); };
    ways.forEach(function (b) { b.addEventListener("click", function () { var w = row.children[1].offsetLeft - row.children[0].offsetLeft, n = Math.max(1, Math.floor(row.clientWidth / w) - 1); row.scrollBy({ left: b.dataset.slide * w * n, behavior: root.classList.contains("anim-stopped") ? "auto" : "smooth" }); }); });
    row.addEventListener("scroll", ends, { passive: true }); addEventListener("resize", ends); ends();
  });

  // The feature badges under the menu: they drift along by themselves, round and round. A touch, the pointer, the keyboard
  // or the arrows hold them still for a while; "Stop animation" or reduced motion stops them.
  var feats = $("#feats");
  if (feats) (function () {
    var own = feats.children.length, pos = 0, held = 0, over = false, seenF = true, last = 0;
    [].slice.call(feats.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("a").tabIndex = -1; feats.appendChild(c); });
    function lap() { return feats.children[own].offsetLeft - feats.children[0].offsetLeft; }
    function hold(ms) { held = Math.max(held, performance.now() + ms); }
    ["pointerdown", "touchmove", "wheel"].forEach(function (e) { feats.addEventListener(e, function () { hold(5000); }, { passive: true }); });
    feats.parentNode.addEventListener("pointerenter", function (e) { over = e.pointerType === "mouse"; }); feats.parentNode.addEventListener("pointerleave", function () { over = false; });
    feats.parentNode.addEventListener("focusin", function () { hold(1e9); }); feats.parentNode.addEventListener("focusout", function () { held = performance.now() + 2000; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seenF = es[0].isIntersecting; }).observe(feats);
    $$("[data-feat]").forEach(function (b) { b.addEventListener("click", function () {
      var by = b.dataset.feat * Math.max(feats.children[0].offsetWidth, Math.round(feats.clientWidth * .6)), l = lap(), still = root.classList.contains("anim-stopped");
      if (by < 0 && feats.scrollLeft + by < 0) feats.scrollLeft += l; else if (by > 0 && feats.scrollLeft >= l) feats.scrollLeft -= l;
      feats.scrollBy({ left: by, behavior: still ? "auto" : "smooth" }); hold(5000);
    }); });
    (function step(now) {
      var dt = Math.min(60, now - last || 0); last = now;
      if (seenF && !over && now > held && !document.hidden && !root.classList.contains("anim-stopped")) {
        if (Math.abs(pos - feats.scrollLeft) > 2) pos = feats.scrollLeft; // moved by hand since
        pos += dt * .034; var l = lap(); if (pos >= l) pos -= l; feats.scrollLeft = pos;
      }
      requestAnimationFrame(step);
    })(performance.now());
  })();

  // Share: the device's own share sheet where there is one, and a copy-link button.
  var url = "https://www.chessosaurus.com/", item = $("[data-share-item]"), copy = $("[data-copy]"), status = $("[data-copy-status]");
  if (item && navigator.share) { item.hidden = false; $("[data-share]").addEventListener("click", function () { navigator.share({ title: "Chessosaurus", text: "Real chess, languages and maths with friendly dinosaurs.", url: url }).catch(function () {}); }); }
  if (copy) copy.addEventListener("click", function () {
    var was = copy.textContent, say = function (t) { copy.textContent = t; status.textContent = t; setTimeout(function () { copy.textContent = was; status.textContent = ""; }, 3000); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say("Link copied"); }, function () { say("www.chessosaurus.com"); }); else say("www.chessosaurus.com");
  });

  // Home page lessons band: the same closed curtain as the Features page (blurred names); the button plays the reveal
  // (names sharpen, then the 30+ badge and the lessons below fade in); a second tap closes it again.
  // Without JavaScript the button stays hidden and the lessons simply show.
  var gb = $("[data-grow-btn]"), gm = $("#grow-more"), gs = $("[data-grow-stage]");
  if (gb && gm && gs) {
    gm.classList.add("shut"); gb.hidden = false;
    gb.addEventListener("click", function () {
      var o = gm.classList.contains("shut") && !gs.classList.contains("unblur");
      gb.setAttribute("aria-expanded", o ? "true" : "false"); gb.textContent = o ? "Hide the lessons again" : "See the new lessons";
      if (!o) { gs.classList.remove("open", "unblur"); gm.classList.add("shut"); return; }
      var still = root.classList.contains("anim-stopped") || matchMedia("(prefers-reduced-motion: reduce)").matches;
      gm.classList.toggle("still", still); gs.classList.toggle("still", still);
      var show = function () { gs.classList.remove("unblur"); gs.classList.add("open"); gm.classList.remove("shut"); };
      if (still) { show(); return; }
      gs.classList.add("unblur");
      setTimeout(function () { if (gs.classList.contains("unblur")) show(); }, 900);
    });
  }

  // The curtain (Features page): starts closed; a tap opens it (the blurred names fade, then the lessons show), a second tap closes it again. Without JavaScript the lessons show under the curtain.
  var rb = $("[data-reveal-btn]"), stage = $("[data-reveal]");
  if (rb && stage) rb.addEventListener("click", function () {
    var o = !stage.classList.contains("open") && !stage.classList.contains("unblur");
    rb.setAttribute("aria-expanded", o ? "true" : "false"); rb.textContent = o ? "Hide the lessons again" : "See the 30+ new lessons";
    if (!o) { stage.classList.remove("open", "unblur"); return; }
    var still = root.classList.contains("anim-stopped") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { stage.classList.add("open"); return; }
    stage.classList.add("unblur"); // the names come out of the blur first (0.8 s), then the lessons show
    setTimeout(function () { if (stage.classList.contains("unblur")) { stage.classList.remove("unblur"); stage.classList.add("open"); } }, 900);
  });
})();
