/* Scroll animation engine. One loop drives every scene and only moves things on the screen,
   using transform, opacity and clip-path, so it stays smooth. It never runs when less motion is preferred. */
(function () {
  "use strict";
  var root = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  matchMedia("(prefers-reduced-motion:reduce)").addEventListener("change", function () { location.reload(); });

  // Background colour follows the section in the middle of the screen (a plain colour change, also fine without motion).
  var tones = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) document.body.dataset.tone = e.target.dataset.bg; }); }, { rootMargin: "-55% 0px -45%" });
  $$("[data-bg]").forEach(function (e) { tones.observe(e); });
  if (!root.classList.contains("motion")) return;

  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };                       // part of a scene as 0 to 1
  var io = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out = function (t) { return 1 - Math.pow(1 - t, 3); };
  var small = function () { return innerWidth <= 700; };
  var list = [], VH = innerHeight, Y = scrollY, running = false, S = {};

  // Headings: each line rises after the one above it.
  $$("[data-hl]").forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/); h.innerHTML = words.map(function (w) { return '<span class="w"><i>' + w.replace(/&/g, "&amp;") + "</i></span>"; }).join(" ");
  });
  function lines() { $$("[data-hl]").forEach(function (h) { var t = null, l = -1; $$(".w", h).forEach(function (w) { if (t === null || w.offsetTop > t + 4) { l++; t = w.offsetTop; } w.style.setProperty("--l", l); }); }); }
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }); }, { rootMargin: "0px 0px -14%" });
  $$("[data-hl]:not(.calm h2),[data-in]").forEach(function (e) { seen.observe(e); });

  function add(name, make) { S[name] = make; }
  function measure() {
    VH = innerHeight; lines();
    list.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; if (s.size) s.size(); s.p = -9; });
    kick();
  }
  function frame() {
    var d = scrollY - Y; Y = Math.abs(d) < .4 ? scrollY : Y + d * (matchMedia("(pointer:coarse)").matches ? .4 : .2);
    for (var i = 0; i < list.length; i++) {
      var s = list[i], p = s.pin ? (Y - s.top) / Math.max(1, s.h - VH) : (Y + VH - s.top) / (VH + s.h); p = clamp(p, 0, 1);
      if (p !== s.p) { s.p = p; s.draw(p, d); }
    }
    if (Y !== scrollY) requestAnimationFrame(frame); else { running = false; list.forEach(function (s) { if (s.rest) s.rest(); }); }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  window.ORLA_MOTION = { list: list, measure: measure };

  /* ---------- Shared: footer letters climb in ---------- */
  add("foot", function (el) { var L = $$(".big i", el); return { draw: function (p) { var end = this.h / (VH + this.h), q = seg(p, end * .55, end * .985); L.forEach(function (l, i) { l.style.transform = "translateY(" + (1 - out(seg(q, i * .06, .5 + i * .05))) * 105 + "%)"; }); } }; });

  /* ---------- Home: the fan opens and the middle photo fills the screen ---------- */
  add("hero", function (el) {
    var li = $$(".fan li", el), win = $(".win", el), im = $("img", win), calm = $(".calm", el), h = $("h2", calm), A = $(".ha", el), B = $(".hb", el), sub = $(".sub", el), mid = $("img", li[2]), a, W, H, g = {};
    document.body.classList.add("deal"); setTimeout(function () { document.body.classList.remove("deal"); }, 1700);
    return {
      pin: true,
      size: function () {
        var st = $(".stage", el), c = li[2]; W = st.clientWidth; H = st.clientHeight; a = small() ? 10.6 : 8.2;
        var x = $(".fan", el).offsetLeft + c.offsetLeft + mid.offsetLeft, y = $(".fan", el).offsetTop + mid.offsetTop, w = mid.offsetWidth, ht = mid.offsetHeight, iw = 1600, ih = 2400;
        var k0 = Math.max(w / iw, ht / ih), wide = innerWidth > 1000, k1 = Math.max(W / (wide ? 2240 : iw), H / ih);  // the photo file has 640px of extra backdrop on its left
        g = { x: x, y: y, w: w, h: ht, k0: k0, k1: k1, x0: x + (w - iw * k0) * .42 - 640 * k0, y0: y + (ht - ih * k0) * .4, x1: wide ? W - 2240 * k1 : (W - iw * k1) * .5 - 640 * k1, y1: clamp(H * .44 - ih * k1 * .47, H - ih * k1, 0) };
      },
      draw: function (p) {
        var q = io(seg(p, .04, .62)), o = seg(p, 0, .5);
        li.forEach(function (c, i) { var n = i - 2; c.style.transform = n ? "rotate(" + n * (a + o * 11) + "deg) translateY(" + o * 120 + "px)" : ""; });
        A.style.transform = "translate(" + -o * W * .3 + "px," + -o * 60 + "px)"; B.style.transform = "translate(" + o * W * .3 + "px," + -o * 60 + "px)";
        A.style.opacity = B.style.opacity = 1 - seg(p, .22, .45); sub.style.opacity = 1 - seg(p, .02, .2); sub.style.pointerEvents = p > .15 ? "none" : "";
        win.style.visibility = p > .001 ? "visible" : "hidden"; win.style.pointerEvents = p > .5 ? "auto" : "none";
        win.style.clipPath = "inset(" + lerp(g.y, 0, q) + "px " + lerp(W - g.x - g.w, 0, q) + "px " + Math.max(0, lerp(H - g.y - g.h, 0, q)) + "px " + lerp(g.x, 0, q) + "px round " + lerp(9, 0, q) + "px)";
        var z = 1 + seg(p, .62, 1) * .05; im.style.transform = "translate(" + (lerp(g.x0, g.x1, q) - W * (z - 1) / 2) + "px," + (lerp(g.y0, g.y1, q) - H * (z - 1) / 2) + "px) scale(" + lerp(g.k0, g.k1, q) * z + ")";
        win.style.setProperty("--s", seg(p, .5, .75)); calm.style.visibility = p > .6 ? "visible" : "hidden"; h.classList.toggle("in", p > .64); $(".tl", calm).style.opacity = seg(p, .74, .86);
      }
    };
  });

  var wide = function () { return matchMedia("(min-width:1001px) and (min-height:640px)").matches; };
  /* Home: the row of treatments slides sideways while the page scrolls down */
  add("pop", function (el) {
    var tr = $(".track", el), li = $$("li", tr), im = $$("img", tr), d = 0, w = [], cx = [];
    // Keyboard users: bring the focused card into view.
    tr.addEventListener("focusin", function (e) { if (!e.target.matches(":focus-visible")) return; var k = li.indexOf(e.target.closest("li")), s = list.filter(function (x) { return x.el === el; })[0]; scrollTo(0, s.top + (s.h - VH) * clamp((li[k].offsetLeft - innerWidth * .3) / d, 0, 1)); });
    return { pin: true, size: function () { d = Math.max(1, tr.scrollWidth - document.documentElement.clientWidth); cx = li.map(function (l) { return l.offsetLeft + l.offsetWidth / 2; }); w = im.map(function (i) { return i.offsetWidth; }); },
      draw: function (p) { var x = -d * p; tr.style.transform = "translate3d(" + x + "px,0,0)"; im.forEach(function (i, k) { var q = clamp((cx[k] + x) / innerWidth, 0, 1); i.style.transform = "translate3d(" + -q * w[k] * .19 + "px,0,0)"; }); } };
  });

  /* Home: nails are painted one by one */
  add("try", function (el) {
    var svg = $(".hz", el), was = [], r = $$(".wipe", el), box = $$("clipPath[id^=n] path", el).map(function (p) { return p.getAttribute("d").match(/-?\d+/g).map(Number).reduce(function (b, v, i) { if (i % 2) { b[0] = Math.min(b[0], v); b[1] = Math.max(b[1], v); } return b; }, [9999, 0]); }), done = false;
    addEventListener("orla-paint", function () { done = true; r.forEach(function (x) { x.setAttribute("height", 1180); }); });
    return { pin: true, size: function () { this.pin = wide(); }, draw: function (p) {
      var a = this.pin ? 0 : .3, b = this.pin ? .78 : .62; if (this.pin) svg.style.transform = "scale(" + (1.16 - .16 * out(seg(p, 0, .8))) + ")"; else svg.style.transform = "";
      if (!done) r.forEach(function (x, i) { var q = io(seg(p, lerp(a, b, i / 6), lerp(a, b, (i + 1.3) / 6))); if (was[i] === q) return; was[i] = q; x.setAttribute("height", q <= 0 ? 0 : box[i][0] + (box[i][1] - box[i][0]) * q); });
    } };
  });

  /* Home: the dial rolls in and the hand sweeps to an hour */
  add("time", function (el) { var s = $(".dial svg", el); return { draw: function (p) { var q = out(seg(p, .08, .5)); s.style.transform = "translate3d(" + (1 - q) * (small() ? 60 : 260) + "px,0,0) rotate(" + (1 - q) * 80 + "deg)"; if (window.ORLA_DIAL) ORLA_DIAL(Math.round(lerp(3, 12, seg(p, .16, .52))) * 5); } }; });

  /* Home: portraits travel at their own speeds */
  add("crew", function (el) { var li = $$("li", el), im = $$("img", el), v = [90, 210, 40, 270]; return { draw: function (p) { var c = p - .5, k = small() ? .34 : 1; li.forEach(function (l, i) { l.style.transform = "translate3d(0," + -c * v[i] * k + "px,0)"; im[i].style.transform = "scale(" + (1.18 - .16 * seg(p, .05, .8)) + ")"; }); } }; });

  /* Home: comments light up word by word */
  add("said", function (el) {
    var q = $$("blockquote", el), w = q.map(function (b) { var p = $("p", b); p.innerHTML = p.textContent.split(" ").map(function (x) { return "<span>" + x + "</span>"; }).join(" "); return $$("span", p); }), f = q.map(function (b) { return $("footer", b); });
    return { pin: true, draw: function (p) { q.forEach(function (b, i) {
      var x = p * 3 - i, on = x > -.12 && (x < 1.06 || i === 2); b.style.visibility = on ? "visible" : "hidden"; if (!on) return; var inn = i ? out(seg(x, -.1, .12)) : 1, o = i < 2 ? seg(x, .88, 1.02) : 0;
      b.style.transform = "translate3d(0,calc(-50% + " + ((1 - inn) * 120 - o * 120) + "px),0)"; b.style.opacity = inn * (1 - o); w[i].forEach(function (s, k) { var a = .04 + k / w[i].length * .56; s.style.opacity = .16 + .84 * seg(x, a, a + .12); }); f[i].style.opacity = seg(x, .6, .72);
    }); } };
  });

  /* Home: milk polish pours over the footer */
  add("offer", function (el) { var d = $$(".drips i", el), L = [40, 120, 66, 176, 90, 30, 140, 196, 70, 112, 36, 160, 84, 50], h = $(".wrap", el); return { draw: function (p) { d.forEach(function (x, i) { x.style.transform = "translate3d(0," + (-200 + L[i] * out(seg(p, .5 + (i * 7 % 5) * .03, 1))) + "px,0)"; }); } }; });

  /* Treatments: photo slices grow to different heights */
  add("mhero", function (el) { var a = $$(".slices li", el), im = $$("img", el), sp = $("h1 span", el), v = [.34, .12, .46, .2, .4]; return { pin: true, size: function () { this.h = VH + el.offsetHeight * .75; }, draw: function (p) { var q = out(seg(p, 0, .62)); a.forEach(function (l, i) { l.style.clipPath = "inset(" + v[i] * 100 * (1 - q) + "% 0 0 round 14px 14px 0 0)"; im[i].style.transform = "translate3d(0," + (1 - q) * v[i] * 40 + "%,0) scale(1.12)"; }); sp.style.transform = "translate3d(" + p * W() * .12 + "px,0,0)"; } }; });
  function W() { return document.documentElement.clientWidth; }

  /* Treatments: the photo wipes to the next one as you reach each part of the menu */
  add("menu", function (el) { var g = $$(".mlist>section", el), im = $$(".mphoto img", el), t = []; return { size: function () { t = g.map(function (x) { return x.getBoundingClientRect().top + scrollY; }); }, draw: function (p) { var y = this.top + p * (VH + this.h) - VH; im.forEach(function (m, i) { var q = i ? io(seg(y, t[i] - VH * .8, t[i] - VH * .3)) : 1; m.style.clipPath = i % 2 ? "inset(0 0 0 " + (1 - q) * 100 + "%)" : "inset(" + (1 - q) * 100 + "% 0 0)"; m.style.transform = "scale(" + (1.16 - .12 * q) + ")"; }); } }; });

  /* Treatments: the line draws itself and each step lands */
  add("ready", function (el) { var l = $("path", el), li = $$("li", el); return { draw: function (p) { var q = seg(p, .2, .62); l.style.strokeDashoffset = 1 - q; li.forEach(function (x, i) { var k = out(seg(q, i * .22, i * .22 + .3)); x.style.transform = "translate3d(0," + (1 - k) * 60 + "px,0) rotate(" + (1 - k) * (i % 2 ? 5 : -5) + "deg)"; x.style.opacity = k; }); } }; });

  /* Salon: two doors open onto the room */
  add("doors", function (el) { var l = $(".door.l", el), r = $(".door.r", el), im = $(".room", el), c = $(".cap", el); return { pin: true, draw: function (p) { var q = io(seg(p, .04, .8)); l.style.transform = "translate3d(" + -q * 51 + "%,0,0)"; r.style.transform = "translate3d(" + q * 51 + "%,0,0)"; l.style.visibility = r.style.visibility = q >= 1 ? "hidden" : ""; im.style.transform = "scale(" + (1.35 - .35 * out(seg(p, 0, 1))) + ")"; c.style.opacity = seg(p, .78, .9); } }; });

  /* Salon: photos drift past the story */
  add("story", function (el) { var f = $$("figure", el), im = $$("img", el); return { draw: function (p) { var c = p - .5, k = small() ? .3 : 1; f[0].style.transform = "translate3d(0," + -c * 120 * k + "px,0)"; f[1].style.transform = "translate3d(" + c * 60 * k + "px," + -c * 360 * k + "px,0) rotate(" + c * 9 + "deg)"; im[0].style.transform = "scale(1.2) translate3d(0," + c * 12 + "%,0)"; } }; });

  /* Salon: team cards are dealt from one pile */
  add("flips", function (el) { var li = $$("li", el), dx = []; return { size: function () { var c = li[0].parentNode.offsetWidth / 2; dx = li.map(function (l) { return c - l.offsetLeft + l.offsetParent.offsetLeft * 0 - l.offsetWidth / 2; }); }, draw: function (p) { var s = small(); li.forEach(function (l, i) { var q = out(seg(p, .1 + i * .035, .42 + i * .035)); l.style.transform = "translate3d(" + dx[i] * (1 - q) * (s ? .4 : 1) + "px," + (1 - q) * 140 + "px,0) rotate(" + (1 - q) * (i * 7 - 10) + "deg)"; }); } }; });

  /* Salon: start inside one photo, then step back to see the whole wall */
  add("look", function (el) { var ul = $("ul", el), c = $(".g2", el), h = $("h2", el), k = 1, x = 0, y = 0, cx = 0, cy = 0; return { pin: true, size: function () { var w = ul.offsetWidth, t = ul.offsetHeight; cx = c.offsetLeft + c.offsetWidth / 2; cy = c.offsetTop + c.offsetHeight / 2; k = Math.max(w / c.offsetWidth, t / c.offsetHeight) * 1.03; x = w / 2 - cx; y = t / 2 - cy; ul.style.transformOrigin = cx + "px " + cy + "px"; }, draw: function (p) { var q = io(seg(p, .08, .85)); ul.style.transform = "translate3d(" + x * (1 - q) + "px," + y * (1 - q) + "px,0) scale(" + lerp(k, 1, q) + ")"; h.style.opacity = 1 - seg(p, .06, .3); h.style.transform = "translate3d(0," + -seg(p, .06, .3) * 60 + "px,0)"; } }; });

  /* Salon: cards stack on top of each other */
  add("care", function (el) { var li = $$("li", el), t = []; return { size: function () { li.forEach(function (l) { l.style.position = "static"; }); t = li.map(function (l) { return l.getBoundingClientRect().top + scrollY; }); li.forEach(function (l) { l.style.position = ""; }); }, draw: function (p) { var y = this.top + p * (VH + this.h) - VH; li.forEach(function (l, i) { var q = i < 3 ? seg(y, t[i + 1] - VH * .8, t[i + 1] - 110) : 0; l.firstElementChild.style.transform = "scale(" + (1 - q * .05 * (3 - i) * .7) + ") rotate(" + q * (i % 2 ? .8 : -.8) + "deg)"; }); } }; });

  /* Gifts: the card tilts as you scroll */
  add("gift", function (el) { var c = $(".gcwrap", el); return { draw: function (p) { var end = VH / (VH + this.h), q = clamp((p - end) / .4, 0, 1); c.style.setProperty("--ry", -16 + q * 46 + "deg"); c.style.setProperty("--rx", 8 - q * 20 + "deg"); } }; });

  /* Gifts: packages arrive from opposite sides */
  add("packs", function (el) { var a = $$("article", el), t = [], h = [], L = a.map(function (x) { return [$("figure", x), $("div", x), $("img", x)]; }); return { size: function () { t = a.map(function (x) { return x.getBoundingClientRect().top + scrollY; }); h = a.map(function (x) { return x.offsetHeight; }); }, draw: function (p) { var y = this.top + p * (VH + this.h) - VH, w = small() ? 60 : 340; L.forEach(function (x, i) { var q = out(seg(y, t[i] - VH, t[i] - VH * .42)), s = i % 2 ? 1 : -1, all = seg(y, t[i] - VH, t[i] + h[i]); x[0].style.transform = "translate3d(" + s * (1 - q) * w + "px,0,0)"; x[1].style.transform = "translate3d(" + -s * (1 - q) * w * .6 + "px,0,0)"; x[2].style.transform = "scale(1.14) translate3d(0," + (all - .5) * 10 + "%,0)"; }); } }; });

  /* Gifts: stamps land one at a time */
  add("loyal", function (el) { var s = $$("svg", el), c = $(".lcard", el); return { draw: function (p) { s.forEach(function (x, i) { var q = seg(p, .3 + i * .055, .36 + i * .055); x.style.opacity = q ? Math.min(1, q * 3) : 0; x.style.transform = "scale(" + (2.2 - 1.2 * out(q)) + ") rotate(" + ((i * 37 % 17) - 8) + "deg)"; }); c.style.transform = "rotate(" + (5 - p * 8) + "deg)"; } }; });

  /* Gifts: the figure slides in huge from the side */
  add("firsto", function (el) { var h = $(".huge", el); return { draw: function (p) { var q = out(seg(p, .1, .6)); h.style.transform = "translate3d(" + -(1 - q) * 60 + "%,0,0) skewX(" + (1 - q) * -14 + "deg)"; } }; });

  /* Book: the route is walked, and the opening hours grow */
  add("find", function (el) { var r = $(".route", el), m = $(".pinm", el), b = $$(".bars i", el), n = $$(".bars", el); return { draw: function (p) { r.style.strokeDashoffset = 1 - seg(p, .22, .52); var q = out(seg(p, .5, .6)); m.style.transform = "translateY(" + (1 - q) * -120 + "px)"; m.style.opacity = seg(p, .5, .53); b.forEach(function (x, i) { x.style.clipPath = "inset(0 " + (100 - out(seg(p, .2 + i * .03, .45 + i * .03)) * 100) + "% 0 0 round 4px 20px 20px 4px)"; }); } }; });

  /* Book: the sentence comes together from both sides */
  add("note2", function (el) { var x = $$(".say p:first-child>*", el); return { draw: function (p) { var q = out(seg(p, .06, .44)); x.forEach(function (s, i) { s.style.transform = q >= 1 ? "" : "translate3d(" + (i % 2 ? 1 : -1) * (1 - q) * 90 + "px,0,0)"; }); } }; });

  /* Book: questions open out like a hand of cards */
  add("faq", function (el) { var li = $$("li button", el); return { draw: function (p) { var q = out(seg(p, .04, .42)); li.forEach(function (l, i) { l.style.transform = q >= 1 ? "" : "translate3d(0," + -(1 - q) * i * 34 + "px,0)"; }); } }; });

  $$("[data-scene]").forEach(function (el) { var m = S[el.dataset.scene]; if (!m) return; var s = m(el); s.el = el; s.p = -9; list.push(s); });
  measure(); addEventListener("scroll", kick, { passive: true });
  // Get the photos ready while the page is resting, so none has to be unpacked in the middle of a scroll.
  addEventListener("load", function () {
    var q = $$("img"), next = function () { var i = q.shift(); if (!i) return; i.loading = "eager"; (i.decode ? i.decode() : Promise.resolve()).catch(function () {}).then(function () { (window.requestIdleCallback || setTimeout)(next); }); }; setTimeout(next, 300);
  });
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); }); addEventListener("load", measure);
  if (document.fonts) document.fonts.ready.then(measure);
  new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(measure, 120); }).observe(document.body);
})();
