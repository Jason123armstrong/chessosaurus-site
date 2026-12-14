// The volcano's small hearts rise from the crater to the very top of the page, however tall the page is.
// Each heart is bright in clear space, pale while it passes behind dark words, and out of sight behind light words
// on a dark band, so everything stays easy to read. Its path is checked against the real words on the page.
(function () {
  var root = document.documentElement, box = document.querySelector(".hearts.only-moves"), main = document.getElementById("main");
  if (!root.classList.contains("moves") || !box) return;
  var SPEED = 70, EVERY = 130, BRIGHT = .8, PALE = .22, SIZES = [26, 18, 34, 16, 30, 22, 38, 20, 28], made = 0, wide = 0, hearts = [], time = 0, timer;
  var style = document.head.appendChild(document.createElement("style"));

  // Every line of words as [left, right, lowest, highest, strength behind it], in px from the middle and up from the crater.
  function words(floor, mid) {
    var list = [], add = function (r, o) { if (r.width && r.height) list.push([r.left - mid, r.right - mid, floor - r.bottom, floor - r.top, o]); };
    main.querySelectorAll("*").forEach(function (e) {
      if (e.classList.contains("shots")) add(e.getBoundingClientRect(), PALE); // its pictures slide sideways
      if (e.closest(".visually-hidden, .shots")) return;
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) {
        var c = getComputedStyle(e).color.match(/[\d.]+/g), o = c[0] * .3 + c[1] * .59 + c[2] * .11 > 150 ? 0 : PALE;
        var r = document.createRange(); r.selectNodeContents(n); Array.prototype.forEach.call(r.getClientRects(), function (q) { add(q, o); });
      }
    });
    return list;
  }
  function draw() {
    var b = box.getBoundingClientRect(), w = root.clientWidth, h = Math.round(b.bottom - main.getBoundingClientRect().top);
    if (h < 600 || (h === made && w === wide)) return;
    var at = function (px) { return (px / h * 100).toFixed(3) + "%"; }, lines = words(b.bottom, w / 2);
    var fan = [[0, 0], [280, .35], [560, .7], [1200, 1], [h, 1]]; // how far out to its own side a heart is, on the way up
    var out = function (d) { for (var i = 1; i < fan.length; i++) if (d <= fan[i][0]) { var p = fan[i - 1], q = fan[i]; return p[1] + (q[1] - p[1]) * (d - p[0]) / (q[0] - p[0]); } return 1; };
    var go = function (d, size) { return at(Math.max(0, d)) + "{transform:translate(calc(var(--x)*" + out(d) + ")," + -d + "px) scale(" + size + ")}"; };
    var css = "@keyframes roam-heart{" + go(-10, .65) + go(280, .8) + go(560, 1) + go(1200, 1.1) + go(h, 1.1) + "}", html = "";
    var n = Math.min(110, Math.round(h / EVERY)), again = w !== wide || Math.abs(h - made) > made * .15;
    if (again) time = h / SPEED;
    for (var i = 0; i < n; i++) {
      var s = SIZES[i % SIZES.length], x = Math.round(((i * .618034) % 1 - .5) * (w - 56)), half = s * .62 + 20, runs = [];
      lines.filter(function (l) { var c = x * out(Math.max(0, (l[2] + l[3]) / 2)); return l[0] < c + half && l[1] > c - half; })
        .map(function (l) { return [l[2] - s * 1.15 - 8, l[3] + 8, l[4]]; }).sort(function (p, q) { return p[0] - q[0]; })
        .forEach(function (l) { var last = runs[runs.length - 1]; if (last && l[0] < last[1] + 90) { last[1] = Math.max(last[1], l[1]); last[2] = Math.min(last[2], l[2]); } else runs.push(l); });
      css += "@keyframes rh" + i + "{0%{opacity:0}" + at(30) + "{opacity:" + BRIGHT + "}";
      runs.forEach(function (r) {
        var up = r[0] - 30, down = r[1] + 30;
        if (up > 30) css += at(up) + "{opacity:" + BRIGHT + "}";
        css += at(Math.max(31, r[0])) + "," + at(Math.min(h - 41, r[1])) + "{opacity:" + r[2] + "}";
        if (down < h - 40) css += at(down) + "{opacity:" + BRIGHT + "}";
      });
      if (!runs.length || runs[runs.length - 1][1] + 30 < h - 40) css += at(h - 40) + "{opacity:" + BRIGHT + "}";
      css += "100%{opacity:0}}";
      html += '<span style="--s:' + s + "px;--x:" + x + "px;--p:rh" + i + '"><svg viewBox="0 0 64 60"><use href="#heart"/></svg></span>';
    }
    style.textContent = css;
    box.style.setProperty("--climb", h + "px");
    // Opening a list makes the page a little taller: the same hearts carry on. A new width or a very different page: start again.
    if (again) { box.style.setProperty("--time", time + "s"); box.innerHTML = html; hearts = Array.prototype.slice.call(box.children); }
    made = h; wide = w;
    near();
  }
  // Only the hearts on or near the screen are drawn and moved, so a long page costs no more than a short one.
  // Each has its own place in the same clock, so one that comes into view is already where it should be.
  function near() {
    if (!hearts.length || root.classList.contains("anim-stopped") || document.hidden) return;
    var floor = box.getBoundingClientRect().bottom, now = performance.now() / 1000, high = made + 10;
    hearts.forEach(function (e, i) {
      var t = (now + i * time / hearts.length) % time, y = floor - t / time * high + 10, on = y > -innerHeight * .6 && y < innerHeight * 1.6;
      if (on && !e.classList.contains("on")) e.style.setProperty("--d", -t.toFixed(2) + "s");
      e.classList.toggle("on", on);
    });
  }
  setInterval(near, 700);
  addEventListener("scroll", near, { passive: true });
  document.addEventListener("animation-choice", function () { hearts.forEach(function (e) { e.classList.remove("on"); }); near(); });
  function soon() { clearTimeout(timer); timer = setTimeout(draw, 150); }
  draw();
  addEventListener("load", soon);
  if ("ResizeObserver" in window) new ResizeObserver(soon).observe(main); else addEventListener("resize", soon);
})();

// ROAM: Blue, the Hatchling and Castle Dino travel round the whole page.
// How: the page is marked out in small cells; every cell with words, pictures, buttons or cards is "busy".
// A character only ever takes a path whose whole width is free, so he never goes over or under the words.
// They belong to the page, not the screen: they scroll with it, and come in again wherever the visitor is.
(function () {
  var root = document.documentElement, layer = document.querySelector(".roam");
  if (!root.classList.contains("moves") || !layer || !layer.animate) return;
  var CELL = 4, GAP = 5, sat, gw, gh, pageW, top0, end0, K, run = 0, main = document.getElementById("main");
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  function survey() {
    var sx = scrollX, sy = scrollY, vol = document.getElementById("volcano"), els = main.querySelectorAll("*"), list = [];
    pageW = root.clientWidth; K = pageW < 700 ? .62 : pageW < 1100 ? .82 : 1;
    top0 = main.getBoundingClientRect().top + sy; end0 = vol.getBoundingClientRect().top + sy;
    gw = Math.ceil(pageW / CELL); gh = Math.ceil((end0 - top0) / CELL);
    var g = new Uint8Array(gw * gh);
    function busy(r) {
      if (!r.width || !r.height) return;
      var x0 = Math.max(0, Math.floor((r.left + sx - GAP) / CELL)), x1 = Math.min(gw, Math.ceil((r.right + sx + GAP) / CELL));
      var y0 = Math.max(0, Math.floor((r.top + sy - top0 - GAP) / CELL)), y1 = Math.min(gh, Math.ceil((r.bottom + sy - top0 + GAP) / CELL));
      for (var y = y0; y < y1; y++) g.fill(1, y * gw + x0, y * gw + x1);
    }
    els.forEach(function (e) {
      if (e.closest(".visually-hidden")) return;
      var t = e.tagName;
      if (e.classList.contains("shots")) return busy(e.getBoundingClientRect()); // its pictures slide sideways
      if (/^(IMG|VIDEO|svg|BUTTON|A|LI|FIGURE|PICTURE|I)$/i.test(t) && t !== "LI" && t !== "FIGURE") busy(e.getBoundingClientRect());
      else if (t !== "SECTION" && !e.classList.contains("hero") && !e.classList.contains("wrap")) {
        var c = getComputedStyle(e);
        if (c.backgroundImage !== "none" || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) || parseFloat(c.borderLeftWidth)) busy(e.getBoundingClientRect());
      }
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) {
        var r = document.createRange(); r.selectNodeContents(n); Array.prototype.forEach.call(r.getClientRects(), busy);
      }
    });
    // The playable board keeps the whole first part of the page to itself: the travellers come in below it.
    var play = main.querySelector(".play");
    if (play) { var t0 = main.getBoundingClientRect().top, t1 = play.getBoundingClientRect().bottom; busy({ left: 0, right: pageW, top: t0, bottom: t1, width: pageW, height: t1 - t0 }); }
    // running totals, so "is this box free?" is four look-ups
    sat = new Int32Array((gw + 1) * (gh + 1));
    for (var y = 0; y < gh; y++) for (var x = 0, s = 0; x < gw; x++) { s += g[y * gw + x]; sat[(y + 1) * (gw + 1) + x + 1] = sat[y * (gw + 1) + x + 1] + s; }
  }
  function free(b) {
    if (b[1] < top0 || b[3] > end0) return false;
    var x0 = Math.max(0, Math.floor(b[0] / CELL)), x1 = Math.min(gw, Math.ceil(b[2] / CELL)), y0 = Math.floor((b[1] - top0) / CELL), y1 = Math.min(gh, Math.ceil((b[3] - top0) / CELL)), w = gw + 1;
    return x1 <= x0 || sat[y1 * w + x1] - sat[y0 * w + x1] - sat[y1 * w + x0] + sat[y0 * w + x0] === 0;
  }
  function hit(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
  function view() { return [scrollY + document.querySelector(".site-head").getBoundingClientRect().bottom + 4, scrollY + innerHeight - 6]; }

  // h: height on a desktop; hw: half the width at rest and on the move, as a share of the height.
  var cast = [
    { name: "castle", h: 132, rest: .33, go: .52, up: 4, speed: 430, dirs: [[1, 0], [-1, 0], [0, 1], [0, -1]] },
    { name: "blue", h: 128, rest: .2, go: .2, up: 2, speed: 190, dirs: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, .5], [1, -.5], [-1, .5], [-1, -.5]] },
    { name: "hatch", h: 92, rest: .26, go: .26, up: 22, speed: 62, dirs: [[1, 0], [-1, 0]] }
  ];
  cast.forEach(function (c) { c.el = layer.querySelector("." + c.name); c.pic = c.el.querySelector(".rc-pic"); });
  function box(c, x, y, moving) { var h = c.h * K, w = h * (moving ? c.go : c.rest) + 2; return [x - w, y - h - c.up, x + w, y + 7]; }
  function around(a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }
  function clear(c, b) { return free(b) && cast.every(function (o) { return o === c || !o.claim || !hit(o.claim, b); }); }

  // The furthest free points from (x, y) in one direction. "edge": may start or end off the side of the page.
  function reach(c, x, y, d, v, edge) {
    var step = 6, side = d[1] === 0, out = [], a = box(c, x, y, side), n = 0;
    for (; n < 400; n++) {
      var X = x + d[0] * step * (n + 1), Y = y + d[1] * step * (n + 1), b = box(c, X, Y, side);
      if (Y - c.h * K - c.up < v[0] || Y + 7 > v[1] || !clear(c, b)) break;
      var r = box(c, X, Y, false), inside = r[0] >= 1 && r[2] <= pageW - 1;
      if (!inside && !edge && (d[0] < 0 ? r[0] < 1 : r[2] > pageW - 1)) break;
      if (inside) out.push([X, Y, around(a, b)]);
      else if (edge === "out" && (d[0] < 0 ? b[2] < 0 : b[0] > pageW)) { out = [[X, Y, around(a, b)]]; break; }
    }
    return out;
  }
  function pickEnd(c, ends) {
    var far = ends.length, lo = Math.floor(far * .55);
    return ends[Math.floor(rnd(lo, far))];
  }
  function entry(c) {
    var v = view(), best = null, score = 0, h = c.h * K;
    for (var y = v[0] + h + c.up + 2; y < v[1] - 8; y += 10) for (var s = 0; s < 2; s++) {
      var d0 = s ? -1 : 1, x = s ? pageW + h * c.go + 4 : -h * c.go - 4;
      c.dirs.forEach(function (d) {
        if (d[0] !== d0) return;
        var ends = reach(c, x, y, d, v, "in"); if (!ends.length) return;
        var e = pickEnd(c, ends), len = Math.abs(e[0] - x), mid = (y - v[0]) / (v[1] - v[0]);
        var q = Math.min(len, c.name === "hatch" ? 150 : 520) + rnd(0, 260) - Math.abs(mid - .55) * 260 + (c.last ? Math.min(160, Math.abs(y - c.last) * .5) : 0);
        if (q > score || !best) { best = [x, y, e]; score = q; }
      });
    }
    return best;
  }
  function next(c) {
    var v = view(), all = [];
    c.dirs.forEach(function (d) {
      if (c.turns > 2 && d[0]) { var o = reach(c, c.x, c.y, d, v, "out"), z = o[o.length - 1]; if (z && (z[0] < 0 || z[0] > pageW)) all.push({ e: z, q: 900 + rnd(0, 200) }); }
      var ends = reach(c, c.x, c.y, d, v, false); if (!ends.length) return;
      var e = pickEnd(c, ends), len = Math.hypot(e[0] - c.x, e[1] - c.y);
      if (len < (c.name === "hatch" ? 24 : 22)) return;
      all.push({ e: e, q: Math.min(len, 600) + rnd(0, 320) - (c.from && Math.hypot(c.from[0] - e[0], c.from[1] - e[1]) < 40 ? 200 : 0) });
    });
    all.sort(function (a, b) { return b.q - a.q; });
    return all.length ? all[0].e : null;
  }

  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var put = function (x, y) { return "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; };
  function bit(cls, x, y, w, h, frames, time, delay) {
    var e = document.createElement("i"); e.className = cls; e.style.cssText = "left:" + (x - w / 2) + "px;top:" + (y - h / 2) + "px;width:" + w + "px;height:" + h + "px";
    layer.insertBefore(e, layer.firstChild);
    var a = e.animate(frames, { duration: time, delay: delay, easing: "ease-out", fill: "both" }); a.onfinish = a.oncancel = function () { e.remove(); };
  }
  async function glide(c, x, y, e, me) {
    var X = e[0], Y = e[1], dx = X - x, dy = Y - y, len = Math.hypot(dx, dy), h = c.h * K, dir = dx < 0 ? -1 : 1, time;
    c.claim = e[2]; c.el.style.transform = put(x, y); c.el.classList.add("on"); // in place before being shown
    if (c.name === "castle") {
      time = 420 + len / (c.speed * (.6 + .4 * K)) * 1000;
      if (dx) { c.el.classList.toggle("left", dir < 0); c.el.classList.add("side"); c.pic.animate([{ transform: "scaleX(.82)" }, { transform: "none" }], 200);
        c.pic.animate([{ transform: "none" }, { transform: "rotate(" + 3.5 * dir + "deg)", offset: .22 }, { transform: "rotate(" + 3 * dir + "deg)", offset: .68 }, { transform: "rotate(" + -1.5 * dir + "deg)", offset: .93 }, { transform: "none" }], { duration: time, delay: 120, easing: "ease-in-out" }); }
      var sw = h * (dx ? .5 : .56), sh = h * .16, gap = dx ? sw : sh * 1.15, n = Math.floor(len / gap), i, f;
      for (i = 1; i <= n; i++) { f = i / n; bit("rc-square", x + dx * f, y + dy * f - sh * .1, sw - 3, sh, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .95, offset: .6 }, { opacity: 0 }], 1400, Math.max(0, time * (.1 + f * .6) - 320)); }
      for (i = 0; i < Math.min(9, 3 + len / 60); i++) { f = i / 10; var r = h * rnd(.1, .17), px = x + dx * f - (dx ? dir * h * .3 : rnd(-.25, .25) * h), py = y + dy * f - r * .35;
        bit("rc-dust", px, py, r, r, [{ transform: "scale(.4)", opacity: 0 }, { opacity: .85, offset: .2 }, { transform: "translate(" + (dx ? -dir * h * .07 : 0) + "px," + -h * .08 + "px) scale(1.2)", opacity: 0 }], 760, 100 + time * f * .8); }
      await wait(120); if (me !== run) return;
    } else if (c.name === "hatch") {
      var hop = Math.max(1, Math.round(len / (30 * K + 6))); time = hop * 520;
      c.pic.animate([{ transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: "translateY(" + -19 * K + "px)", easing: "cubic-bezier(.6,0,.8,.3)" }, { transform: "none" }], { duration: 520, iterations: hop });
    } else time = 500 + len / (c.speed * (.6 + .4 * K)) * 1000;
    var a = c.el.animate([{ transform: put(x, y) }, { transform: put(X, Y) }], { duration: time, easing: c.name === "hatch" ? "linear" : "cubic-bezier(.4,0,.2,1)", fill: "both" });
    c.move = a; try { await a.finished; } catch (err) { return; }
    if (me !== run) return;
    c.el.style.transform = put(X, Y); a.cancel(); c.el.classList.remove("side");
    if (c.name === "castle" && dx) c.pic.animate([{ transform: "scaleX(.86)" }, { transform: "scale(1.03)", offset: .6 }, { transform: "none" }], 320);
    c.from = [x, y]; c.x = X; c.y = Y; c.claim = box(c, X, Y, false); c.last = Y;
  }
  function away(c) { c.el.classList.remove("on", "side"); c.claim = null; c.on = false; }
  function unseen(c) { var v = view(); return c.y - c.h * K * .25 < v[0] || c.y - c.h * K * .75 > v[1] || c.x < 0 || c.x > pageW; }

  async function live(c, me, first) {
    await wait(first);
    while (me === run) {
      if (!c.on) {
        var n = sat && !document.hidden && entry(c);
        if (!n) { await wait(350); continue; }
        c.on = true; c.turns = 0; c.from = null;
        await glide(c, n[0], n[1], n[2], me);
      } else {
        for (var t = rnd(900, 2100); t > 0 && me === run && !unseen(c); t -= 150) await wait(150);
        if (me !== run) return;
        if (unseen(c)) { away(c); continue; }
        var e = next(c); c.turns++;
        if (e) await glide(c, c.x, c.y, e, me);
        else if (c.name === "hatch") { c.pic.animate([{ transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: "translateY(" + -19 * K + "px)", easing: "cubic-bezier(.6,0,.8,.3)" }, { transform: "none" }], { duration: 520, iterations: 2 }); await wait(1040); }
        else if (c.turns > 4) { away(c); await wait(400); }
      }
    }
  }
  function start() { if (!sat) survey(); var me = ++run; cast.forEach(function (c, i) { away(c); live(c, me, 250 + i * 900); }); }
  function stop() { // fade first (0.3 s, in the style sheet), then put everything away
    var me = ++run; setTimeout(function () { if (me !== run) return; cast.forEach(function (c) { if (c.move) c.move.cancel(); away(c); }); layer.querySelectorAll("i").forEach(function (e) { e.remove(); }); }, 320);
  }
  function now() { if (root.classList.contains("anim-stopped")) stop(); else start(); }
  document.addEventListener("animation-choice", now);

  // The page changed shape (a resize, or "Peek at the lessons"): mark it out again and bring them back in clear places.
  var later, size = "";
  function changed() {
    var s = root.clientWidth + "x" + main.offsetHeight; if (s === size) return; size = s;
    clearTimeout(later); later = setTimeout(function () { survey(); if (!root.classList.contains("anim-stopped")) start(); }, 200);
  }
  new ResizeObserver(changed).observe(main);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size = ""; changed(); });
})();
