(function () {
  "use strict";
  var V = VARRICK, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var S = {}; V.services.forEach(function (s) { S[s.id] = s; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var fmt = function (n, d) { return n.toLocaleString("en-AU", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  // What the visitor has chosen so far is kept while the tab is open, so it follows them to the quote page.
  var store = {
    get: function (k, d) { try { return JSON.parse(sessionStorage.getItem("varrick-" + k)) || d; } catch (e) { return d; } },
    set: function (k, v) { try { sessionStorage.setItem("varrick-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function melbourne() {
    var p = {}; new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { day: new Date(Date.UTC(p.year, p.month - 1, p.day)), h: p.hour + p.minute / 60 };
  }
  var add = function (d, n) { return new Date(d.getTime() + n * 864e5); };
  var key = function (d) { return d.toISOString().slice(0, 10); };
  var hoursOn = function (d) { return V.closedDates.indexOf(key(d).slice(5)) > -1 ? null : V.hours[d.getUTCDay()]; };
  var longDate = function (d) { return DAY[d.getUTCDay()] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()]; };
  var clock = function (h) { var m = Math.round(h % 1 * 60), H = Math.floor(h); return (H % 12 || 12) + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (H < 12 ? "am" : "pm"); };
  function openText() {
    var n = melbourne(), t = hoursOn(n.day);
    if (t && n.h >= t[0] && n.h < t[1]) return [true, "Open now, until " + clock(t[1])];
    if (t && n.h < t[0]) return [false, "Closed now, opens " + clock(t[0]) + " today"];
    for (var i = 1; i < 9; i++) { var d = add(n.day, i), x = hoursOn(d); if (x) return [false, "Closed now, opens " + clock(x[0]) + " " + (i === 1 ? "tomorrow" : DAY[d.getUTCDay()])]; }
  }
  $$("[data-open]").forEach(function (el) { var f = function () { var o = openText(); el.textContent = o[1]; el.classList.toggle("yes", o[0]); }; f(); setInterval(f, 30000); });
  var td = $('.hrs [data-d="' + melbourne().day.getUTCDay() + '"]'); if (td) td.classList.add("now");
  $$("[data-year]").forEach(function (e) { e.textContent = melbourne().day.getUTCFullYear(); });

  /* Header and menu */
  var head = $("header"), burger = $(".burger"), menu = $("#menu");
  function setMenu(on) { menu.classList.toggle("on", on); menu.inert = !on; burger.setAttribute("aria-expanded", on); document.body.style.overflow = on ? "hidden" : ""; }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("on")); });
  matchMedia("(min-width:1081px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

  /* Photos cut to the outline of a steel section. k goes from 0 (full photo) to 1 (finished shape). */
  function outline(kind, W, H, k) {
    var r = Math.min(44, H * .09), n = function (x) { return x.toFixed(1); }, a = function (rr, x, y) { return "A" + n(rr) + " " + n(rr) + " 0 0 0 " + n(x) + " " + n(y); };
    var t, x1, x2, s, b;
    if (kind === "beam") {
      t = H * (W < 900 ? .235 : .19); x1 = W * .356 * k; x2 = W - x1; r = Math.min(r, x1);
      return "M0 0H" + n(W) + "V" + n(t) + "H" + n(x2 + r) + a(r, x2, t + r) + "V" + n(H - t - r) + a(r, x2 + r, H - t) + "H" + n(W) + "V" + n(H) + "H0V" + n(H - t) + "H" + n(x1 - r) + a(r, x1, H - t - r) + "V" + n(t + r) + a(r, x1 - r, t) + "H0Z";
    }
    if (kind === "channel") {
      t = H * (W < 900 ? .235 : .17); s = W - W * .64 * k; r = Math.min(r, W - s);
      return "M0 0H" + n(W) + "V" + n(t) + "H" + n(s + r) + a(r, s, t + r) + "V" + n(H - t - r) + a(r, s + r, H - t) + "H" + n(W) + "V" + n(H) + "H0Z";
    }
    if (kind === "angle") {
      s = W - W * .64 * k; b = H - H * (W < 900 ? .3 : .2); r = Math.min(r, W - s);
      return "M0 0H" + n(s) + "V" + n(b - r) + a(r, s + r, b) + "H" + n(W) + "V" + n(H) + "H0Z";
    }
    var f = Math.min(H * .2, 120), R = r * 1.2, w = (W - 2 * f) * k; r = Math.min(r * .7, w / 2); x1 = (W - w) / 2; x2 = W - x1;
    var q = function (rr, x, y) { return "A" + n(rr) + " " + n(rr) + " 0 0 1 " + n(x) + " " + n(y); };
    var box = function (l, tp, rt, bt, c) { return "M" + n(l + c) + " " + n(tp) + "H" + n(rt - c) + q(c, rt, tp + c) + "V" + n(bt - c) + q(c, rt - c, bt) + "H" + n(l + c) + q(c, l, bt - c) + "V" + n(tp + c) + q(c, l + c, tp) + "Z"; };
    return box(0, 0, W, H, R) + (w > 1 ? box(x1, f, x2, H - f, r) : "");
  }
  $$(".shape").forEach(function (el) {
    var k = calm ? 1 : 0, kind = el.dataset.shape;
    var paint = function () { if (innerWidth <= 920) { el.style.clipPath = "none"; return; } var p = outline(kind, el.clientWidth, el.clientHeight, k); el.style.clipPath = 'path(evenodd,"' + p + '")'; };
    paint(); new ResizeObserver(paint).observe(el);
    if (!calm) {
      var t0 = null, D = 1150, go = function (t) { if (t0 === null) t0 = t; var u = Math.min(1, (t - t0) / D); k = 1 - Math.pow(1 - u, 4); paint(); if (u < 1) requestAnimationFrame(go); };
      setTimeout(function () { requestAnimationFrame(go); }, 250);
    }
  });
  var homeImg = $(".home .shape img"), ol = $(".proc ol"), tick = false;
  function onScroll() {
    tick = false; head.classList.toggle("st", scrollY > 8);
    if (homeImg && !calm && innerWidth > 920) homeImg.style.setProperty("--py", Math.min(60, scrollY * .08) + "px");
    if (ol) { var b = ol.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .62 - b.top) / b.height)); ol.style.setProperty("--p", p); $$("li", ol).forEach(function (li) { li.classList.toggle("on", li.getBoundingClientRect().top < innerHeight * .62); }); }
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* Gentle reveal, only for things below the first screen */
  if (!calm) {
    var hid = $$(".rv").filter(function (el) { return el.getBoundingClientRect().top > innerHeight; });
    hid.forEach(function (el) { el.classList.add("wait"); });
    var reveal = function () { if (!hid.length) return; var end = scrollY + innerHeight > document.documentElement.scrollHeight - 40; hid = hid.filter(function (el) { if (!end && el.getBoundingClientRect().top - 34 > innerHeight * .92) return true; el.classList.remove("wait"); return false; }); };
    addEventListener("scroll", reveal, { passive: true }); addEventListener("resize", reveal); addEventListener("beforeprint", function () { hid.forEach(function (el) { el.classList.remove("wait"); }); hid = []; });
  }

  /* Toast */
  var toast = $(".toast"), tt;
  function say(html) { toast.innerHTML = html; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 5000); }

  /* Home: quick quote */
  var quick = $("[data-quick]");
  if (quick) {
    var qf = $("input[type=file]", quick);
    qf.addEventListener("change", function () { var n = qf.files.length; $(".drop span", quick).textContent = n ? (n === 1 ? qf.files[0].name : n + " files added") : "Add a drawing (PDF or DWG)"; });
    quick.addEventListener("submit", function (e) {
      e.preventDefault();
      if (qf.files.length) store.set("files", store.get("files", []).concat([].map.call(qf.files, function (f) { return { name: f.name, size: f.size }; })));
      location.href = "quote.html?job=" + quick.job.value + "&step=2";
    });
  }

  /* Home: what we make */
  var acc = $(".acc");
  if (acc) {
    var pics = $$(".stage img");
    acc.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.parentNode.parentNode.classList.contains("on")) return;
      $$(".it", acc).forEach(function (it) { var on = it.contains(b); it.classList.toggle("on", on); $("button", it).setAttribute("aria-expanded", on); });
      pics.forEach(function (p, i) { var on = i === +b.dataset.i; p.classList.toggle("was", p.classList.contains("on")); p.classList.toggle("on", on); if (on) { p.loading = "eager"; p.removeAttribute("aria-hidden"); } else p.setAttribute("aria-hidden", "true"); });
    });
  }

  /* Home: steel weight calculator */
  var calc = $("[data-calc]");
  if (calc) {
    // kg per metre from size in mm; steel weighs 7850 kg per cubic metre
    var perM = { angle: function (b, t) { return (2 * b - t) * t * .00785; }, flat: function (b, t) { return b * t * .00785; }, round: function (d, t) { return Math.PI * (d - t) * t * .00785; },
      square: function (b, t) { var o = t > 3 ? 2.5 : 2, i = o - 1; return (4 * t * (b - t) - (4 - Math.PI) * t * t * (o * o - i * i)) * .00785; } };
    var sizesOf = function (k) { var c = V.sections[k]; return c.sizes || c.dims.map(function (d) { var n = k === "round" ? d[0] + " x " + d[1] : k === "flat" ? d[0] + " x " + d[1] : d[0] + " x " + d[0] + " x " + d[1]; return [n + " mm", perM[k](d[0], d[1])]; }); };
    var kgOut = $("[data-kg]"), note = $("[data-note]"), shown = 1524, cur = null, raf;
    var fill = function () { var k = calc.shape.value; calc.size.innerHTML = sizesOf(k).map(function (s, i) { return '<option value="' + i + '"' + (i === V.sections[k].start ? " selected" : "") + ">" + s[0] + "</option>"; }).join(""); };
    var count = function (to) {
      cancelAnimationFrame(raf); var from = shown, t0 = performance.now(), dp = to < 100 ? 1 : 0;
      if (calm) { shown = to; kgOut.textContent = fmt(to, dp) + " kg"; return; }
      (function f(t) { var u = Math.min(1, Math.max(0, (t - t0) / 500)); shown = from + (to - from) * (1 - Math.pow(1 - u, 3)); kgOut.textContent = fmt(shown, dp) + " kg"; if (u < 1) raf = requestAnimationFrame(f); })(t0);
    };
    var work = function () {
      var k = calc.shape.value, c = V.sections[k], s = sizesOf(k)[calc.size.value], L = parseFloat(calc.len.value), q = parseInt(calc.qty.value, 10);
      var ok = L > 0 && L <= 18 && q >= 1 && q <= 999; cur = null;
      calc.len.setAttribute("aria-invalid", !(L > 0 && L <= 18)); calc.qty.setAttribute("aria-invalid", !(q >= 1 && q <= 999));
      if (!ok) { cancelAnimationFrame(raf); shown = 0; kgOut.textContent = "0 kg"; note.textContent = !(L > 0 && L <= 18) ? "Enter a length from 0.1 to 18 metres" : "Enter a number from 1 to 999"; return; }
      var each = s[1] * L; count(each * q); note.textContent = q + " " + (q === 1 ? c.one : c.many) + " at " + fmt(each, 1) + " kg each";
      cur = { t: q + " x " + c.label + " " + s[0] + ", " + L + " m", kg: each * q };
    };
    calc.addEventListener("input", function (e) { if (e.target.name === "shape") fill(); work(); });
    calc.addEventListener("submit", function (e) { e.preventDefault(); if (!cur) return; store.set("steel", store.get("steel", []).concat(cur)); say('Added to your quote.<a href="quote.html">View quote</a>'); });
    fill(); work();
  }

  /* Home: client comments */
  var sy = $("[data-say]");
  if (sy) { var figs = $$("figure", sy), at = 0; $$(".ar button", sy).forEach(function (b, i) { b.addEventListener("click", function () { figs[at].hidden = true; at = (at + (i ? 1 : figs.length - 1)) % figs.length; figs[at].hidden = false; }); }); }

  /* What we make: finder */
  var fb = $("[data-find]");
  if (fb) {
    var Q = [
      ["What do you need the steel to do?", [["structural", "Hold up a building or roof"], ["stairs", "Get people up or down"], ["platforms", "Give safe access to plant"], ["tanks", "Store or move liquid or grain"], ["cutting", "Make parts from a file"], ["repairs", "Fix something broken"]]],
      ["Where will it live?", [["in", "Indoors"], ["out", "Outdoors"], ["sea", "Near the coast"], ["food", "Food or washdown area"]]],
      ["What do you have so far?", [["file", "Finished drawings"], ["sketch", "A sketch or photo"], ["idea", "Just the idea"]]]];
    var MAT = { "in": ["Mild steel", "Painted or powder coated"], out: ["Mild steel", "Galvanised"], sea: ["Mild or 316 stainless steel", "Galvanised and painted, or bare stainless"], food: ["304 or 316 stainless steel", "Brushed or polished"] };
    var NEXT = { file: "Send the drawings for a fixed price", sketch: "Send it with rough sizes and we draw it up", idea: "Call us, or we can visit and measure" };
    var ans = [];
    var draw = function (focus) {
      var i = ans.length, h = '<div class="pb" aria-hidden="true">' + Q.map(function (_, n) { return '<i class="' + (n < i ? "on" : "") + '"></i>'; }).join("") + '</div><div class="in">';
      if (i < 3) h += '<p class="big" tabindex="-1">' + Q[i][0] + '</p><div class="op">' + Q[i][1].map(function (o) { return '<button data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div></div>" + (i ? '<button class="bk">Back</button>' : "");
      else {
        var s = S[ans[0]], m = MAT[ans[1]], fix = ans[0] === "repairs";
        h += '<div class="res"><p class="big" tabindex="-1">' + s.name + "</p><p>" + s.short + "</p><dl><div><dt>Suggested material</dt><dd>" + (fix ? "Matched to what is there" : m[0]) + "</dd></div><div><dt>Suggested finish</dt><dd>" + (fix ? "Touched up to match" : m[1]) + "</dd></div><div><dt>Usual time</dt><dd>" + s.spec["Usual time"] + "</dd></div><div><dt>Next step</dt><dd>" + NEXT[ans[2]] + '</dd></div></dl><div class="cta"><a class="btn q" href="quote.html?job=' + s.id + '&step=2">Start my quote</a><a class="btn o" href="#' + s.id + '">See sizes</a></div></div></div><button class="bk" data-new>Start again</button>';
      }
      fb.innerHTML = h; if (focus) $(".big", fb).focus({ preventScroll: true });
    };
    fb.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.v) ans.push(b.dataset.v); else if ("new" in b.dataset) ans = []; else ans.pop(); draw(true); });
    draw();
    var jl = $$(".jump a"), secs = $$(".svc"), jw = $(".jump .wrap"), last;
    var spy = function () { var n = -1; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .4) n = i; }); if (n === last) return; last = n; jl.forEach(function (a, i) { a.classList.toggle("on", i === n); }); jw.scrollTo({ left: n < 0 ? 0 : jl[n].offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); };
    addEventListener("scroll", spy, { passive: true }); spy();
  }

  /* Projects */
  var pg = $(".pg");
  if (pg) {
    var cards = $$(".pj", pg), dlg = $(".dlg"), vis = cards.slice(), idx = 0, P = {};
    V.projects.forEach(function (p) { P[p.id] = p; });
    cards.forEach(function (c) { c.style.viewTransitionName = "p-" + c.dataset.id; });
    var lay = function () { vis.forEach(function (c, i) { var lone = i === vis.length - 1 && i % 2 === 0; c.classList.toggle("full", lone); c.classList.toggle("solo", lone); c.classList.toggle("wide", !lone && (i % 4 === 0 || i % 4 === 3)); }); };
    lay();
    $(".flt").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var f = function () {
        $$(".flt button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        vis = cards.filter(function (c) { var on = b.dataset.k === "all" || c.dataset.k === b.dataset.k; c.hidden = !on; return on; });
        lay(); $("[data-count]").textContent = vis.length + (vis.length === 1 ? " project" : " projects");
      };
      if (document.startViewTransition && !calm) document.startViewTransition(f); else f();
    });
    var show = function (i) {
      idx = (i + vis.length) % vis.length; var p = P[vis[idx].dataset.id], im = $$(".dpics img", dlg);
      im[0].src = "img/" + p.img + ".webp"; im[0].alt = p.alt; im[1].src = "img/" + p.img2 + ".webp"; im[1].alt = "Steel work in progress";
      $("h2", dlg).textContent = p.name; $("p", dlg).textContent = p.story; $("a.btn", dlg).href = "quote.html?job=" + p.type;
      $("dl", dlg).innerHTML = [["Client", p.client], ["Weight", p.weight], ["Finish", p.finish], ["Time", p.time], ["Year", p.year]].map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
      $("[data-prev]", dlg).hidden = $("[data-next]", dlg).hidden = vis.length < 2;
      if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = "hidden"; } dlg.scrollTop = 0;
    };
    pg.addEventListener("click", function (e) { var c = e.target.closest(".pj"); if (c) show(vis.indexOf(c)); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); else if (e.target.closest("[data-prev]")) show(idx - 1); else if (e.target.closest("[data-next]")) show(idx + 1); });
    dlg.addEventListener("keydown", function (e) { if (vis.length > 1 && e.key === "ArrowLeft") show(idx - 1); if (vis.length > 1 && e.key === "ArrowRight") show(idx + 1); });
    dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
    var hs = location.hash.slice(1); if (P[hs]) show(vis.findIndex(function (c) { return c.dataset.id === hs; }));
  }

  /* Quote form. Nothing is sent anywhere: the request is only shown back to the visitor. */
  var qform = $("[data-quote]");
  if (qform) {
    var sets = $$("fieldset[data-s]", qform), dots = $$(".steps li", qform), step = 0, files = store.get("files", []), steel = store.get("steel", []);
    var back = $("[data-back]", qform), go = $("[data-go]", qform), dz = $(".dz", qform), sum = $("[data-sum]"), done = $(".done"), aside = $("aside");
    var val = function (n) { var x = qform.elements[n]; return x ? String(x.value || "").trim() : ""; };
    var size = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; };
    var niceDate = function (v) { return longDate(new Date(v + "T00:00:00Z")) + " " + v.slice(0, 4); };
    var rows = function (all) {
      var r = [["Job", val("job") && S[val("job")].name], ["Material", val("material")], ["Finish", val("finish")], ["Steel list", steel.length && (all ? steel.map(function (s) { return s.t; }).join("; ") : fmt(steel.reduce(function (a, s) { return a + s.kg; }, 0)) + " kg")], ["Drawings", files.length && (all ? files.map(function (f) { return f.name; }).join(", ") : files.length + (files.length === 1 ? " file" : " files"))], ["Postcode", val("postcode")], ["Needed by", val("by") && niceDate(val("by"))], ["Delivery", val("get")]];
      if (all) r.splice(1, 0, ["About", val("desc")]), r.push(["Company", val("company")], ["Email", val("email")], ["Phone", val("phone")]);
      return r.filter(function (x) { return x[1]; }).map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("");
    };
    var paint = function () {
      sum.innerHTML = rows() || "<div><dd>Pick a job to begin.</dd></div>";
      $("[data-list]").innerHTML = steel.length ? '<ul class="slist">' + steel.map(function (s, i) { return "<li><span>" + esc(s.t) + " (" + fmt(s.kg) + ' kg)</span><button type="button" data-ds="' + i + '" aria-label="Remove ' + esc(s.t) + '">Remove</button></li>'; }).join("") + "</ul>" : '<p>Know your sizes? <a class="tl" href="index.html#weight">Add them with the weight calculator</a></p>';
      $(".files").innerHTML = files.map(function (f, i) { return "<li><span>" + esc(f.name) + " (" + size(f.size) + ')</span><button type="button" data-df="' + i + '" aria-label="Remove ' + esc(f.name) + '">Remove</button></li>'; }).join("");
      var p = val("postcode"); $("[data-pc]").textContent = /^\d{4}$/.test(p) ? (/^[38]/.test(p) ? "We deliver and install in this area." : "Outside Victoria: we arrange freight for you.") : "";
    };
    var err = function (n, m) { var el = $('[data-e="' + n + '"]'); if (el) el.textContent = m || ""; var x = qform.elements[n]; if (x && x.setAttribute) { if (m) { x.setAttribute("aria-invalid", "true"); el.id = "e-" + n; x.setAttribute("aria-describedby", el.id); } else x.removeAttribute("aria-invalid"); } return !!m; };
    var check = function (s) {
      if (s === 0) return !err("job", val("job") ? "" : "Please choose the closest match.");
      if (s === 1) return !err("desc", val("desc").length > 4 ? "" : "Please add a few words about the job.");
      if (s === 2) return !err("postcode", /^\d{4}$/.test(val("postcode")) ? "" : "Please enter a 4-digit postcode.");
      var a = err("name", val("name") ? "" : "Please enter your name."), b = err("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email")) ? "" : "Please enter an email like name@company.com."), c = err("phone", !val("phone") || val("phone").replace(/\D/g, "").length >= 8 ? "" : "Please check the phone number.");
      return !(a || b || c);
    };
    var to = function (n, focus) {
      step = n; sets.forEach(function (f, i) { f.hidden = i !== n; });
      dots.forEach(function (d, i) { d.classList.toggle("ok", i < n); d.classList.toggle("on", i === n); if (i === n) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
      back.hidden = !n; go.textContent = n === 3 ? "Send my request" : "Continue"; paint();
      if (focus) { $("legend", sets[n]).focus({ preventScroll: true }); var y = qform.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) scrollTo({ top: scrollY + y - 100, behavior: calm ? "auto" : "smooth" }); }
    };
    var addFiles = function (l) { var big = 0; [].forEach.call(l, function (f) { if (f.size > 26214400) big++; else files.push({ name: f.name, size: f.size }); }); err("files", big ? "Files over 25 MB were left out. Please email us those." : ""); store.set("files", files); paint(); };
    qform.addEventListener("input", function (e) { if (e.target.type === "file") return; if (e.target.name) err(e.target.name, ""); paint(); });
    $("input", dz).addEventListener("change", function (e) { addFiles(e.target.files); e.target.value = ""; });
    ["dragover", "dragleave", "drop"].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.toggle("over", t === "dragover"); if (t === "drop") addFiles(e.dataTransfer.files); }); });
    qform.addEventListener("click", function (e) { var d = e.target.dataset; if (d.ds) { steel.splice(+d.ds, 1); store.set("steel", steel); paint(); } if (d.df) { files.splice(+d.df, 1); store.set("files", files); paint(); } });
    back.addEventListener("click", function () { to(step - 1, true); });
    qform.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check(step)) { var bad = $("[aria-invalid=true]", sets[step]) || $("input", sets[step]); if (bad) bad.focus(); return; }
      if (step < 3) return to(step + 1, true);
      var d = melbourne().day, n = V.quoteDays; while (n) { d = add(d, 1); if (d.getUTCDay() % 6 && hoursOn(d)) n--; }
      var ref = "VS-" + (1000 + Math.floor(Math.random() * 9000));
      done.innerHTML = "<h2>Thanks, " + esc(val("name").split(/\s+/)[0]) + ".</h2><p>Your request number is <b>" + ref + "</b>. Nadia, our estimator, will reply by <b>" + longDate(d) + '</b> with a price or a question.</p><dl>' + rows(true) + '</dl><div class="cta"><button class="btn b" data-print>Print a copy</button><button class="btn o" data-again>Start another quote</button></div>';
      qform.hidden = true; aside.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); scrollTo({ top: done.getBoundingClientRect().top + scrollY - 110, behavior: calm ? "auto" : "smooth" });
      files = []; steel = []; store.set("files", files); store.set("steel", steel);
    });
    done.addEventListener("click", function (e) { if ("print" in e.target.dataset) print(); if ("again" in e.target.dataset) { qform.reset(); done.hidden = true; qform.hidden = false; aside.hidden = false; to(0, true); } });
    qform.by.min = key(melbourne().day);
    var qp = new URLSearchParams(location.search), jb = qp.get("job");
    if (S[jb]) qform.job.value = jb;
    to(S[jb] && qp.get("step") === "2" ? 1 : 0);
  }

  /* Map */
  var map = $("[data-map]");
  if (map) {
    var ms = $("svg", map), pin = $(".pin", map), z = 1, ox = 0, oy = 0, st = null;
    var put = function () {
      var W = map.clientWidth, H = map.clientHeight, f = Math.max(W / 900, H / 640), lx = W * .5, ly = H * .4;
      ox = Math.max(-W * .4 * z, Math.min(W * .4 * z, ox)); oy = Math.max(-H * .4 * z, Math.min(H * .4 * z, oy));
      ms.style.transform = "translate(" + ox + "px," + oy + "px) scale(" + z + ")";
      var px = W / 2 + ox + (590 - 450) * f * z, py = H / 2 + oy + (250 - 320) * f * z;
      pin.style.transform = "translate(" + (px - pin.offsetWidth / 2) + "px," + (py - pin.offsetHeight - 12) + "px)";
    };
    var home = function () { var W = map.clientWidth, f = Math.max(W / 900, map.clientHeight / 640); ox = -(590 - 450) * f * z; oy = 40; put(); };
    home(); new ResizeObserver(home).observe(map); if (document.fonts) document.fonts.ready.then(put);
    var zoom = function (d) { var n = Math.max(1, Math.min(2.6, z * d)); ox *= n / z; oy *= n / z; z = n; put(); };
    $$(".zm button", map).forEach(function (b, i) { b.addEventListener("click", function () { zoom(i ? 1 / 1.35 : 1.35); }); });
    map.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; st = [e.clientX - ox, e.clientY - oy]; map.setPointerCapture(e.pointerId); map.classList.add("drag"); });
    map.addEventListener("pointermove", function (e) { if (st) { ox = e.clientX - st[0]; oy = e.clientY - st[1]; put(); } });
    ["pointerup", "pointercancel"].forEach(function (t) { map.addEventListener(t, function () { st = null; map.classList.remove("drag"); }); });
    map.addEventListener("keydown", function (e) { var k = { ArrowLeft: [50, 0], ArrowRight: [-50, 0], ArrowUp: [0, 50], ArrowDown: [0, -50] }[e.key]; if (k && e.target === map) { e.preventDefault(); ox += k[0]; oy += k[1]; put(); } });
  }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.dataset.copy, ok = function () { say("Address copied."); }, old = function () { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); var y = document.execCommand("copy"); a.remove(); if (y) ok(); else say(esc(t)); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, old); else old();
    });
  });

  /* Chat and WhatsApp panel. Answers are ready-made and nothing is sent. */
  var panel = $("#panel"), log = $(".plog", panel), pq = $(".pq", panel), pf = $(".pf", panel), pin2 = $("#pi"), mode = null, logs = {}, opener = null;
  var L = function (h, t) { return '<a href="' + h + '">' + t + "</a>"; };
  var A = [
    [/quote|price|cost|how much|estimate/, "Most quotes take " + V.quoteDays + " working days. A drawing is best, but a sketch with rough sizes is enough to start. " + L("quote.html", "Get a quote")],
    [/hour|open|close|saturday|sunday|when are you/, function () { return openText()[1] + ". We are open Monday to Thursday 6:30am to 4:30pm, Friday until 3pm and Saturday 7am to 11am."; }],
    [/where|address|visit|find you|location|park/, "We are at " + V.street + ", " + V.suburb + ". " + L("quote.html#find", "See the map")],
    [/weigh|heavy|kg|tonne/, "Our calculator works out the weight for beams, tubes, angles and flat bar. " + L("index.html#weight", "Open the calculator")],
    [/deliver|install|freight|collect|pick up/, "We deliver and install across Victoria with our own crew. For other states we arrange freight."],
    [/how long|lead time|turnaround|fast|urgent|quick/, "Cut parts usually take 3 to 7 working days. Stairs and frames take 3 to 8 weeks from approved drawings. If it is urgent, call " + L("tel:" + V.tel, V.phone) + "."],
    [/stair|handrail|balustrade/, "We make straight, landing and spiral stairs with matching rails. " + L("what-we-make.html#stairs", "See sizes and finishes")],
    [/laser|plasma|cut|dxf|dwg/, "We laser cut to 20 mm and plasma cut to 50 mm. Send a DXF or DWG. " + L("what-we-make.html#cutting", "See cutting sizes")],
    [/repair|broken|crack|weld/, "Send a photo and we will tell you if it is worth repairing. We can also weld on site. " + L("quote.html?job=repairs&step=2", "Send the details")],
    [/galvani|paint|coat|rust|finish/, "Galvanising lasts longest outdoors. Paint and powder coating give you colour. You can have both."],
    [/tank|silo|pipe|stainless/, "We make tanks up to 3.6 m wide in mild or stainless steel, leak tested before delivery. " + L("what-we-make.html#tanks", "See tank sizes")],
    [/job|career|apprentice|hiring|work for/, "We have a few roles open now. " + L("workshop.html#careers", "See open roles")],
    [/small|one part|single|minimum/, "Yes, we take small jobs, even a single bracket."],
    [/pay|deposit|invoice/, "Most jobs are 30% with your order and the rest on delivery."],
    [/^(hi|hello|hey|good (morning|afternoon))/, "Hello. What are you looking to make or fix?"],
    [/thank|cheers/, "You are welcome."]
  ];
  function bubble(html, me) { logs[mode].push([html, me]); paintLog(); }
  function paintLog() { log.innerHTML = logs[mode].map(function (m) { return "<p" + (m[1] ? ' class="me"' : "") + ">" + m[0] + "</p>"; }).join(""); log.scrollTop = log.scrollHeight; $$("p", log).slice(0, -1).forEach(function (p) { p.style.animation = "none"; }); }
  function ask(t) {
    var m = mode; bubble(esc(t), true); pq.hidden = true;
    setTimeout(function () {
      var a = null; if (m === "chat") { A.some(function (x) { if (x[0].test(t.toLowerCase())) { a = x[1]; return true; } }); a = typeof a === "function" ? a() : a || "I am not sure about that one. Call " + L("tel:" + V.tel, V.phone) + " or " + L("quote.html", "send us the details") + "."; }
      else a = "Thanks, we have your message. Someone from the office replies here during opening hours. You can add photos or a drawing with " + L("quote.html", "the quote form") + ".";
      logs[m].push([a, false]); if (mode === m) paintLog();
    }, calm ? 0 : 550);
  }
  function openPanel(m, from) {
    if (mode === m) return closePanel(); mode = m; opener = from; setMenu(false);
    if (!logs[m]) logs[m] = [[m === "chat" ? "Hello. Ask about sizes, prices, delivery or opening hours." : "Hello, this is Varrick Steel on WhatsApp. How can we help?", false]];
    panel.hidden = false; panel.classList.toggle("wa", m === "wa"); $(".ph1 b", panel).textContent = m === "chat" ? "Ask Varrick" : "WhatsApp " + V.whatsapp;
    pq.innerHTML = ""; pq.hidden = m !== "chat" || logs[m].length > 1; if (m === "chat") ["How long does it take?", "Do you deliver?", "Do you take small jobs?"].forEach(function (t) { var b = document.createElement("button"); b.textContent = t; b.type = "button"; pq.appendChild(b); });
    pin2.value = m === "wa" && logs[m].length === 1 ? "Hi, I would like a price for some steel work." : ""; paintLog(); pin2.focus();
  }
  function closePanel() { panel.hidden = true; mode = null; if (opener && opener.offsetParent) opener.focus(); }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-panel]"); if (b) openPanel(b.dataset.panel, b); });
  $(".px", panel).addEventListener("click", closePanel);
  pq.addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
  pf.addEventListener("submit", function (e) { e.preventDefault(); var t = pin2.value.trim(); if (t) { ask(t); pin2.value = ""; } });
  addEventListener("keydown", function (e) { if (e.key === "Escape") { if (mode) closePanel(); else if (menu.classList.contains("on")) { setMenu(false); burger.focus(); } } });
})();
