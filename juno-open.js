// Juno's picture book on the home page (Dec 2026): a small closed book that opens to fill the screen.
// The book's pages are in the page itself, inside <noscript id="juno-pages">. Without JavaScript they are simply shown, one under the other.
// With it, the browser leaves them as plain text, so none of the book's pictures are fetched until it is opened.
(function () {
  var link = document.querySelector(".jb-open"), closed = document.querySelector(".jb"), text = document.getElementById("juno-pages"), root = document.documentElement;
  if (!link || !text) return;
  var name = document.getElementById("book-title").textContent, box, room, book, coming, sheet, late = 0, flip = 0, on = false, returning = false, shutting = false, place = { junoBook: 1 };
  link.hidden = false;
  // a link to #juno: browsers now and then miss the place while the page is still loading. Only if the reader hasn't moved yet.
  function arrive() { var y = scrollY; if (location.hash === "#juno" && y < 5) setTimeout(function () { if (scrollY < 5) document.getElementById("juno").scrollIntoView({ behavior: "instant" }); }, 250); }
  if (document.readyState === "complete") arrive(); else addEventListener("load", arrive);
  function pages() { return document.adoptNode(new DOMParser().parseFromString(text.textContent, "text/html").querySelector(".book")); }
  function add(tag, a) { return new Promise(function (yes, no) { var e = document.createElement(tag); for (var k in a) e[k] = a[k]; e.onload = yes; e.onerror = no; document.head.appendChild(e); }); }
  // for a browser too old for the big book, or if its script can't be fetched: the pages one under the other, as without JavaScript
  function flat() {
    if (sheet) return;
    var b = pages(); sheet = document.createElement("div"); sheet.className = "juno jb-flat"; b.tabIndex = -1; sheet.appendChild(b);
    if (!window.CSS || !CSS.supports("aspect-ratio", "1")) [].forEach.call(b.querySelectorAll(".stage"), function (s) { var m = /aspect-ratio:\s*([\d.]+)/.exec(s.getAttribute("style") || ""); if (m) s.insertAdjacentHTML("afterbegin", '<i style="display:block;padding-top:' + 100 / m[1] + '%"></i>'); });
    add("link", { rel: "stylesheet", href: "juno/book.css?v=20261223" }).catch(function () { // no styles either: the words alone
      sheet.style.cssText = "max-width:620px;margin:34px auto 0;padding:0 16px";
      [].forEach.call(b.querySelectorAll(".stage,.cov,.endp,.bd,.bctl,.lab,.note,.us,.fw,.fs,.live,.lastp button"), function (e) { e.parentNode.removeChild(e); });
    }).then(function () { closed.parentNode.appendChild(sheet); link.hidden = true; b.focus({ preventScroll: true }); bring(); });
  }
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal || !history.pushState || !window.CSS || !CSS.supports("aspect-ratio", "1") || !CSS.supports("inset", "0")) { link.addEventListener("click", flat); return; }
  link.setAttribute("aria-haspopup", "dialog");
  if (mine()) history.back(); // the page was loaded again while the book was open
  function mine() { return !!(history.state && history.state.junoBook); }
  function still() { return root.classList.contains("anim-stopped") || matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function build() {
    box = document.createElement("dialog"); box.className = "jb-box juno"; box.setAttribute("aria-label", name);
    box.innerHTML = '<button type="button" class="jb-close" aria-label="Close"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button><div class="jb-room" aria-busy="true"></div>';
    room = box.lastChild; var wait = closed.querySelector(".jb-cover").cloneNode(true); wait.setAttribute("aria-hidden", "true"); [].forEach.call(wait.querySelectorAll("[id]"), function (e) { e.removeAttribute("id"); }); room.appendChild(wait);
    box.firstChild.addEventListener("click", shut);
    box.addEventListener("click", function (e) { if (e.target === box) shut(); }); // a tap outside the panel
    box.addEventListener("cancel", function (e) { if (e.target === box && e.cancelable) { e.preventDefault(); shut(); } });
    new MutationObserver(function () { if (!box.open) closedNow(); }).observe(box, { attributes: true, attributeFilter: ["open"] }); // surer than the close event, which waits for the next frame
    // older iPhones scroll the page behind unless told not to
    box.addEventListener("touchmove", function (e) { var s = e.target.closest(".bkbox"); if (e.touches.length === 1 && e.cancelable && !(s && s.scrollHeight > s.clientHeight)) e.preventDefault(); }, { passive: false });
    document.body.appendChild(box);
  }
  function fetchBook() {
    return coming || (coming = add("link", { rel: "stylesheet", href: "juno/book.css?v=20261223" }).then(function () {
      book = pages(); book.setAttribute("data-fit", "box"); room.textContent = ""; room.appendChild(book); room.removeAttribute("aria-busy"); if (!still() && book.animate) book.animate([{ opacity: 0 }, { opacity: 1 }], 180);
      return add("script", { src: "juno/book.js?v=20261223" });
    }));
  }
  function open(again) {
    if (sheet || returning || (box && box.open)) return;
    if (!box) build();
    [].forEach.call(document.querySelectorAll("video"), function (v) { if (!v.muted) v.pause(); }); // the film, if it is playing
    root.classList.toggle("jb-large", parseFloat(getComputedStyle(root).fontSize) > 21); seen(); root.style.setProperty("--jb-bar", innerWidth - root.clientWidth + "px"); root.classList.add("jb-on");
    clearTimeout(late); box.showModal(); on = true; shutting = false; if (again !== true) history.pushState(place, "");
    grow(false); if (book && book.fit) book.fit();
    fetchBook().then(function () {
      if (!box.open || shutting) return;
      book.fit(); book.focus({ preventScroll: true });
      clearTimeout(flip); // the cover opens by itself, unless the reader has already begun to turn it
      if (book.querySelector("[data-b=back]").disabled) flip = setTimeout(function () { if (box.open && !shutting && !book.querySelector(".bk.go") && book.querySelector("[data-b=back]").disabled) book.querySelector("[data-b=next]").click(); }, still() ? 0 : 1300);
    }).catch(function () { // part of the book could not be fetched. If the reader is still waiting, show the pages in the page itself; if not, try again next time
      coming = null; if (!on || shutting) return;
      box.close(); closedNow(); flat();
    });
  }
  // the height that can really be seen, with the browser's own bars showing. Not while the reader has zoomed in.
  function seen() { var v = window.visualViewport; if (box && v && Math.abs(v.scale - 1) < .02) box.style.setProperty("--jb-h", Math.round(v.height) + "px"); }
  if (window.visualViewport) visualViewport.addEventListener("resize", seen);
  // from the little book on the page to the big one, and back again
  function grow(back) {
    if (still() || !box.animate) return null;
    var a = closed.querySelector(".jb-cover").getBoundingClientRect(), b = box.getBoundingClientRect(), k = Math.max(.12, a.width / b.width);
    var small = { transform: "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + k + ")", opacity: .2 }, big = { transform: "none", opacity: 1 };
    return box.animate(back ? [big, small] : [small, big], { duration: back ? 260 : 380, easing: "cubic-bezier(.3,.7,.3,1)", fill: back ? "forwards" : "none" });
  }
  function shut() {
    if (!box || !box.open || shutting) return; shutting = true; document.dispatchEvent(new Event("hushbook"));
    var g = grow(true), end = function () { if (box.open) box.close(); if (g) g.cancel(); closedNow(); };
    if (g) { g.onfinish = end; late = setTimeout(end, 600); } else end();
  }
  // however it was closed: the button, Escape, a tap outside, or the device's own Back
  function closedNow() {
    if (!on) return; on = false;
    clearTimeout(late); clearTimeout(flip); shutting = false; root.classList.remove("jb-on"); document.dispatchEvent(new Event("hushbook"));
    if (book && book.reset && book.querySelector("[data-b=next]").disabled) book.reset(); // finished: start again next time
    if (mine()) { returning = true; setTimeout(function () { returning = false; }, 1000); history.back(); }
    link.focus({ preventScroll: true }); bring();
  }
  addEventListener("popstate", function () { if (mine()) open(true); else if (returning) { returning = false; setTimeout(bring, 60); } else shut(); });
  // the device may have been turned while the book was open: keep the little book in sight
  function bring() {
    if (sheet && sheet.parentNode) { sheet.scrollIntoView(true); return; }
    var r = link.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight) (closed.offsetHeight > innerHeight - 120 ? link : closed).scrollIntoView({ block: "center", behavior: "instant" });
  }
  link.addEventListener("click", function () { open(); });
})();
