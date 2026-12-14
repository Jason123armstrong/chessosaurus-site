// PLAY FIRST: three tiny chess puzzles at the top of the home page.
// Real chess rules, worked out here on the page. Nothing is loaded from elsewhere, saved or sent. Sound is off until somebody asks for it.
(function () {
  "use strict";
  var root = document.documentElement, play = document.querySelector(".play");
  if (!play) return;
  var $ = function (s) { return play.querySelector(s); }, board = $(".pf-board"), bubble = $(".pf-say"), hint = $(".pf-hint"), nextB = $(".pf-next"), again = $(".pf-again"), snd = $(".pf-sound");
  var still = function () { return root.classList.contains("anim-stopped"); };
  var waits = [], wait = function (ms) { return new Promise(function (r) { waits.push(r); setTimeout(function () { waits = waits.filter(function (w) { return w !== r; }); r(); }, ms); }); }; // "Stop animation" ends a wait at once

  // --- Sound, made in code. No sound files. ---
  var ctx = null, out, noise, on = false;
  function setSound(v) {
    if (v && !ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) { snd.hidden = true; return; }
      ctx = new C(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    on = v; snd.querySelector("span").textContent = v ? "Stop sound" : "Play sound"; snd.classList.toggle("on", v);
    if (v) ctx.resume();
    if (ctx) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v ? .32 : 0, ctx.currentTime, .02); if (!v) setTimeout(function () { if (!on) ctx.suspend(); }, 150); }
  }
  function tone(f, o) {
    if (!on) return; o = o || {}; var t = ctx.currentTime + (o.at || 0), d = o.d || .3, n = ctx.createOscillator(), e = ctx.createGain();
    n.type = o.type || "sine"; n.frequency.setValueAtTime(f, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + d);
    e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(o.g || .4, t + (o.a || .006)); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    n.connect(e).connect(out); n.start(t); n.stop(t + d + .05);
  }
  function puff(f, to, d, g) {
    if (!on) return; var t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = noise; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(to, t + d);
    e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(g, t + d * .3); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(b).connect(e).connect(out); s.start(t, 0, d + .1);
  }
  function tock() { tone(340, { to: 190, d: .09, type: "triangle", g: .7, a: .002 }); puff(1600, 1600, .03, .35); }
  function bell(f, at) { tone(f, { d: .9, g: .34, at: at }); tone(f * 2.76, { d: .35, g: .07, at: at }); }
  snd.addEventListener("click", function () { setSound(!on); if (on) bell(784); });
  document.addEventListener("visibilitychange", function () { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

  // --- A small chess referee. Squares are numbered 0 (a1) to 63 (h8). ---
  var F = "abcdefgh", at = function (s) { return (s[1] - 1) * 8 + F.indexOf(s[0]); }, name = function (k) { return F[k % 8] + ((k >> 3) + 1); };
  var LINES = [[1, 0], [-1, 0], [0, 1], [0, -1]], SLANTS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], HOPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  function reach(b, k) {
    var p = b[k], f = k % 8, r = k >> 3, o = [], ok = function (x, y) { return x >= 0 && x < 8 && y >= 0 && y < 8; };
    var go = function (ds, far) { ds.forEach(function (d) { for (var n = 1; n <= far; n++) { var x = f + d[0] * n, y = r + d[1] * n; if (!ok(x, y)) break; var z = y * 8 + x, q = b[z]; if (q && q[0] === p[0]) break; o.push(z); if (q) break; } }); };
    if (p[1] === "R") go(LINES, 7); else if (p[1] === "B") go(SLANTS, 7); else if (p[1] === "K") go(LINES.concat(SLANTS), 1); else if (p[1] === "N") go(HOPS, 1);
    else if (p[1] === "P") { // no two-square or en passant cases arise in these puzzles except a first step of two
      var d = p[0] === "w" ? 1 : -1, one = (r + d) * 8 + f;
      if (ok(f, r + d) && !b[one]) { o.push(one); if (r === (d > 0 ? 1 : 6) && !b[one + 8 * d]) o.push(one + 8 * d); }
      [-1, 1].forEach(function (x) { if (ok(f + x, r + d)) { var z = one + x; if (b[z] && b[z][0] !== p[0]) o.push(z); } });
    }
    return o;
  }
  function move(b, a, z) { var n = Object.assign({}, b); n[z] = n[a]; delete n[a]; return n; }
  function side(b, c) { return Object.keys(b).map(Number).filter(function (k) { return b[k][0] === c; }); }
  function checked(b, c) { var k = side(b, c).find(function (x) { return b[x][1] === "K"; }); return k !== undefined && side(b, c === "w" ? "b" : "w").some(function (q) { return reach(b, q).indexOf(k) >= 0; }); }
  function legal(b, k) { return reach(b, k).filter(function (z) { return !checked(move(b, k, z), b[k][0]); }); }
  function mated(b, c) { return checked(b, c) && side(b, c).every(function (k) { return !legal(b, k).length; }); }

  // --- The three puzzles. ---
  var set = "royals", BISHOP = { royals: "Parasaur", crowns: "Blue" }; // the app starts children on the Royals
  var NAME = { wR: "Castle Dino, your Rook", wB: "", wK: "your King", bN: "the other side’s Knight", bR: "the other side’s Rook", bP: "the other side’s Pawn", bK: "the other side’s King" };
  var STEPS = [
    { set: { c7: "wR" }, egg: "g6", hint: ["c7", "g7"], say: "Tap Castle Dino. Can you get to the golden egg?", go: "Now tap a dot to glide there.", on: "Good glide! Where next?", far: "Too far for one glide! Tap a dot first.", ok: "You did it! Castle Dino is a Rook. Rooks glide in straight lines." },
    { set: { d4: "wB", f6: "bN", d7: "bR", h4: "bP" }, hint: ["d4", "f6"], say: "You are {C}! {B} glides on the slant. Which piece can {B} take?", go: "Tap a dot, or tap a piece with a ring to take it.", on: "Nice glide! Can {B} take a piece from here?", far: "{B} can’t reach that one yet. Look for a ring, or tap a dot.", ok: "Nice capture! {B} always stays on the slant." },
    { set: { d3: "wR", f3: "wK", g8: "bK", f7: "bP", g7: "bP", h7: "bP" }, hint: ["d3", "d8"], say: "The big one! Can Castle Dino trap the other King in one move?", go: "Where would trap the other King?", far: "Castle Dino can’t reach there in one glide. Tap a dot.", ok: "Checkmate! The King can’t get away. That’s real chess, and you did it!" }
  ];
  var step = 0, b = {}, els = {}, sel = null, busy = false, rolling = false, asked = false, won = false, egg = null, sqs = {}, focus, turn = 0;
  function pos(k) { return "translate(" + (k % 8 - 2) * 100 + "%," + (7 - (k >> 3)) * 100 + "%)"; }
  for (var r = 7; r > 1; r--) for (var f = 2; f < 8; f++) (function (k) {
    var e = document.createElement("button"); e.type = "button"; e.className = "pf-sq" + ((f + r) % 2 ? "" : " d"); e.tabIndex = -1; e.dataset.sq = name(k);
    e.addEventListener("click", function (ev) { tap(aim(k, ev)); }); board.appendChild(e); sqs[k] = e;
  })(r * 8 + f);
  // The pieces are taller than their squares. A tap on a head lands in the square above, so it counts as a tap on that piece.
  function aim(k, ev) {
    var low = k - 8, q = sqs[k].getBoundingClientRect();
    if (!ev || !ev.detail || b[k] || !b[low] || k === egg || ev.clientY < q.top + q.height * .58 || Math.abs(ev.clientX - q.left - q.width / 2) > q.width * .36) return k;
    return b[low][0] === "w" || sqs[low].classList.contains("take") || !sqs[k].classList.contains("can") ? low : k;
  }
  function setFocus(k) { if (focus !== undefined) sqs[focus].tabIndex = -1; focus = k; sqs[k].tabIndex = 0; }
  board.addEventListener("keydown", function (e) {
    var m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 8, ArrowDown: -8 }[e.key]; if (!m || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault();
    var from = at(document.activeElement.dataset.sq || name(focus)), n = from + m; if (!sqs[n] || (Math.abs(m) === 1 && n >> 3 !== from >> 3)) return; setFocus(n); sqs[n].focus();
  });
  var said = "";
  function say(t) { said = t; bubble.textContent = t.replace(/\{B\}/g, BISHOP[set]).replace("{C}", set === "royals" ? "gold" : "cream"); }
  function names() { for (var k in sqs) { var c = sqs[k].classList; sqs[k].setAttribute("aria-label", name(+k) + (b[k] ? ", " + (b[k] === "wB" ? BISHOP[set] + ", your Bishop" : NAME[b[k]]) : egg === +k ? ", golden egg" : "") + (c.contains("take") ? ", can be taken" : c.contains("can") ? ", can glide here" : "") + (c.contains("from") ? ", chosen" : "") + (c.contains("show") ? ", star: try this one" : "")); } }
  function clear() { for (var k in sqs) sqs[k].classList.remove("can", "take", "from", "show"); play.querySelectorAll(".pf-pc.sel").forEach(function (e) { e.classList.remove("sel"); }); sel = null; }
  function choose(k) { clear(); sel = k; els[k].classList.remove("land"); els[k].classList.add("sel"); sqs[k].classList.add("from"); legal(b, k).forEach(function (z) { if (sqs[z]) { sqs[z].classList.add("can"); if (b[z]) sqs[z].classList.add("take"); } }); }
  function picture(p) { return (window.PLAY_PICTURES || {})[set + "/" + p] || "img/play/" + set + "/" + p + ".webp"; }
  function put(k, p) {
    var e = document.createElement("div"), i = new Image(); e.className = "pf-pc" + (p[0] === "b" ? " dk" : ""); i.alt = ""; i.onload = function () { e.classList.remove("plain"); }; i.onerror = function () { e.classList.add("plain"); e.dataset.sign = { R: "♜", B: "♝", K: "♚", N: "♞", P: "♟" }[p[1]]; }; i.width = i.height = 192; e.dataset.p = p; i.src = picture(p);
    e.appendChild(i); e.style.transform = pos(k); e.style.zIndex = 9 - (k >> 3); board.appendChild(e); els[k] = e; b[k] = p;
  }
  function load(i) {
    turn++; step = i; won = busy = rolling = asked = false; clear(); board.querySelectorAll(".pf-pc,.pf-egg,.pf-line,.pf-burst").forEach(function (e) { e.remove(); }); b = {}; els = {}; egg = null;
    var s = STEPS[i]; Object.keys(s.set).forEach(function (q) { put(at(q), s.set[q]); });
    if (s.egg) { egg = at(s.egg); var e = document.createElement("div"); e.className = "pf-egg"; e.style.transform = pos(egg); e.innerHTML = '<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M20 2c9 0 17 15 17 28a17 17 0 0 1-34 0C3 17 11 2 20 2z" fill="#ffc933" stroke="#b27a00" stroke-width="2.5"/><circle cx="14" cy="24" r="4" fill="#fff" opacity=".75"/><circle cx="25" cy="33" r="5" fill="#e79a00"/><circle cx="26" cy="17" r="3" fill="#e79a00"/></svg>'; board.appendChild(e); }
    hint.hidden = false; nextB.hidden = true; play.classList.remove("done"); shop(false);
    play.querySelectorAll(".pf-pips i").forEach(function (l, n) { l.classList.toggle("on", n < i); });
    setFocus(at(s.hint[0])); say(s.say); names();
  }
  async function glide(a, z) {
    var e = els[a], g = els[z]; delete els[a]; els[z] = e; e.style.zIndex = 9; var far = Math.max(Math.abs(a % 8 - z % 8), Math.abs((a >> 3) - (z >> 3))), ms = 320 + far * 80; e.style.transitionDuration = ms + "ms, .4s"; e.style.transform = pos(z); puff(420, 900, ms / 1000, .13);
    if (!still()) await wait(ms); e.classList.remove("land"); void e.offsetWidth; e.classList.add("land");
    tock(); e.style.zIndex = 9 - (z >> 3); if (g) { g.classList.add("gone"); setTimeout(function () { g.remove(); }, still() ? 0 : 520); }
  }
  async function tap(k) {
    if (rolling) { waits.splice(0).forEach(function (r) { r(); }); return; } if (busy || won) return; setFocus(k); var s = STEPS[step], me = turn;
    if (sel !== null && sqs[k].classList.contains("can")) {
      var a = sel, took = b[k], old = b; busy = true; clear(); b = move(b, a, k); await glide(a, k); if (me !== turn) return; names();
      if (step === 0 ? k === egg : step === 1 ? took : mated(b, "b")) { busy = false; return win(k); }
      if (step === 2) {
        say(checked(b, "b") ? "Check! The King is in danger, but he can still get away. Try again." : "Not yet! The King isn’t in danger. Try again.");
        rolling = true; await wait(2000); rolling = false; if (me !== turn) return; b = old; await glide(k, a); if (me !== turn) return; names(); setFocus(a); if (board.contains(document.activeElement)) sqs[a].focus({ preventScroll: true });
      } else { choose(k); names(); say(s.on); }
      busy = false; if (asked) { asked = false; hint.click(); } return;
    }
    if (b[k] && b[k][0] === "w") { tone(520, { d: .12, g: .25 }); if (b[k] === "wK") { clear(); say((set === "royals" ? "T. Rex King" : "Your King") + " is safe here. Try Castle Dino."); } else { choose(k); say(s.go); } }
    else if (sel !== null) say(s.far);
    else { clear(); say(b[k] ? "That one is on the other side. You are {C}." : "Tap your piece first, then tap a dot."); }
    names();
  }
  function win(k) {
    won = true; say(STEPS[step].ok);
    // Bring the next button into view on small screens.
    setTimeout(function () { var low = $(".pf-row").getBoundingClientRect().bottom - innerHeight + 16; if (low > 0) scrollBy({ top: low, behavior: still() ? "auto" : "smooth" }); }, 700);
    // Queenie hops.
    var q = $(".pf-talk img"); q.classList.remove("hop"); void q.offsetWidth; if (!still()) q.classList.add("hop");
    play.querySelectorAll(".pf-pips i")[step].classList.add("on"); if (egg !== null) $(".pf-egg").style.opacity = 0;
    (step === 2 ? [523, 659, 784, 1047] : [659, 784, 988]).forEach(function (f, i) { bell(f, i * .1); });
    if (!still()) burst(k);
    if (step === 2) line(k); var had = document.activeElement === hint || board.contains(document.activeElement); hint.hidden = true;
    if (step < 2) nextB.hidden = false; else play.classList.add("done");
    if (had) (step < 2 ? nextB : again).focus({ preventScroll: true });
  }
  // A warm line from Castle Dino to the King, to show why it is checkmate.
  function line(k) { var e = document.createElement("div"); e.className = "pf-line"; e.style.transform = pos(k); e.innerHTML = "<i></i>"; board.appendChild(e); }
  // A short burst of hearts and stars, once, inside the board's own box.
  function burst(k) {
    var h = document.createElement("div"), cols = ["#ff8fa8", "#ffd24a", "#ffb3c4", "#ff7a59"]; h.className = "pf-burst"; h.style.transform = pos(k); board.appendChild(h);
    for (var i = 0; i < 14; i++) {
      var e = document.createElement("i"), a = Math.PI * (1.1 + .8 * i / 13), d = 70 + Math.random() * 80;
      e.innerHTML = i % 2 ? '<svg viewBox="0 0 32 30" fill="' + cols[i % 4] + '"><path d="M16 29C9 23 1 17 1 9 1 4 5 1 9 1c3 0 6 2 7 5 1-3 4-5 7-5 4 0 8 3 8 8 0 8-8 14-15 20z"/></svg>' : '<svg viewBox="0 0 32 32" fill="' + cols[i % 4] + '"><path d="M16 1l4.6 9.6L31 12l-7.6 7.3L25.3 30 16 24.8 6.7 30l1.9-10.7L1 12l10.4-1.4z"/></svg>';
      h.appendChild(e); if (e.animate) e.animate([{ transform: "scale(.3)", opacity: 0 }, { opacity: 1, offset: .15 }, { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d - 30) + "px) rotate(" + (i - 7) * 9 + "deg)", opacity: 0 }], { duration: 1500 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    }
    setTimeout(function () { h.remove(); }, 2300);
  }
  document.addEventListener("animation-choice", function () { if (!still()) return; waits.splice(0).forEach(function (r) { r(); }); board.querySelectorAll(".pf-burst").forEach(function (e) { e.remove(); }); });
  hint.addEventListener("click", function () {
    if (rolling) { asked = true; waits.splice(0).forEach(function (r) { r(); }); return; }
    if (busy || won) return; var s = STEPS[step], a = side(b, "w").find(function (k) { return b[k] !== "wK"; }), moves = legal(b, a), z;
    if (step === 0) z = moves.indexOf(egg) >= 0 ? egg : (a >> 3) * 8 + egg % 8;
    else if (step === 1) z = moves.find(function (q) { return b[q]; });
    else z = at(s.hint[1]);
    var back = moves.indexOf(z) < 0; if (back) { load(step); a = at(s.hint[0]); z = at(s.hint[1]); }
    choose(a); sqs[z].classList.add("show"); setFocus(z); say((back ? "Back to the start! " : "") + "Tap the star to glide " + (b[a] === "wB" ? "{B}" : "Castle Dino") + " there."); tone(440, { to: 493, d: .3, g: .3, a: .05 }); names(); sqs[z].focus({ preventScroll: true });
  });
  // The two sets. Choosing one changes the pieces where they stand; the puzzle carries on. The choice is not kept.
  var picks = [].slice.call(play.querySelectorAll("[data-set]"));
  function dress(s) {
    set = s; board.dataset.pieces = s; picks.forEach(function (e) { e.setAttribute("aria-pressed", e.dataset.set === s ? "true" : "false"); });
    board.querySelectorAll(".pf-pc").forEach(function (e) { e.firstChild.src = picture(e.dataset.p); }); say(said); names();
  }
  picks.forEach(function (e) { e.addEventListener("click", function () { if (set !== e.dataset.set) { dress(e.dataset.set); tone(523, { d: .2, g: .25 }); } }); });
  // "Grown-ups: get the app": the page's own two store buttons, shown on the finished board.
  var card = $(".pf-card"), get = $(".pf-get");
  function shop(open) {
    if (open && !card.querySelector(".store-btn")) document.querySelectorAll(".get-panel .store-btn").forEach(function (a) { card.querySelector("div").appendChild(a.cloneNode(true)); });
    card.hidden = !open; get.setAttribute("aria-expanded", open ? "true" : "false"); board.style.visibility = open ? "hidden" : "";
  }
  get.addEventListener("click", function () { shop(card.hidden); if (!card.hidden) card.querySelector(".store-btn").focus(); });
  card.querySelector("button").addEventListener("click", function () { shop(false); get.focus(); });
  card.addEventListener("keydown", function (e) { if (e.key === "Escape") { shop(false); get.focus(); } });
  function fresh(i) { load(i); sqs[focus].focus({ preventScroll: true }); }
  nextB.addEventListener("click", function () { fresh(step + 1); });
  again.addEventListener("click", function () { fresh(0); });
  load(0); dress(set); play.classList.add("first");
  board.addEventListener("click", function () { play.classList.remove("first"); }, { once: true });
  addEventListener("load", function () { setTimeout(function () { ["wB", "bN", "bR", "bP", "wK", "bK"].forEach(function (p) { new Image().src = picture(p); }); }, 1500); });
})();
