(function () {
  "use strict";
  var M = MARLOWE, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-AU"); };
  var T = {}, P = {};
  M.treatments.forEach(function (t) { T[t.id] = t; }); M.team.forEach(function (p) { P[p.id] = p; });
  var price = function (t) { return (t.from ? "from " : "") + money(t.price) + (t.unit ? " " + t.unit : ""); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var clock = function (h) { var m = Math.round((h % 1) * 60), H = Math.floor(h); return (H % 12 || 12) + (m ? ":" + pad(m) : "") + (H < 12 ? "am" : "pm"); };

  // Dates are kept as UTC midnights that stand for a Melbourne calendar day.
  function melbourne() {
    var p = {}; new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { day: new Date(Date.UTC(p.year, p.month - 1, p.day)), h: p.hour + p.minute / 60 };
  }
  var add = function (d, n) { return new Date(d.getTime() + n * 864e5); };
  var key = function (d) { return d.toISOString().slice(0, 10); };
  function hoursOn(d) { return M.closedDates.indexOf(key(d).slice(5)) > -1 ? null : M.hours[d.getUTCDay()]; }
  var longDate = function (d) { return DAY[d.getUTCDay()] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()]; };

  /* Open now badge */
  function openState() {
    var n = melbourne(), t = hoursOn(n.day);
    if (t && n.h >= t[0] && n.h < t[1]) return { open: true, a: "Open now", b: "Until " + clock(t[1]) + " today" };
    if (t && n.h < t[0]) return { a: "Closed now", b: "Opens " + clock(t[0]) + " today" };
    for (var i = 1; i < 9; i++) { var d = add(n.day, i), x = hoursOn(d); if (x) return { a: "Closed now", b: "Opens " + clock(x[0]) + " " + (i === 1 ? "tomorrow" : DAY[d.getUTCDay()]) }; }
  }
  function paintOpen() {
    var s = openState();
    $$("[data-open]").forEach(function (el) { el.classList.toggle("is-open", !!s.open); $("b span", el).textContent = s.a; el.lastElementChild.textContent = s.b; });
  }
  paintOpen(); setInterval(paintOpen, 30000);
  var td = $('[data-hours] [data-d="' + melbourne().day.getUTCDay() + '"]'); if (td) td.classList.add("now");
  $$("[data-year]").forEach(function (e) { e.textContent = melbourne().day.getUTCFullYear(); });

  /* Header and menu */
  var head = $("header"), burger = $(".burger"), menu = $("#menu");
  var stuck = function () { head.classList.toggle("stuck", scrollY > 8); }; addEventListener("scroll", stuck, { passive: true }); stuck();
  function setMenu(on) { burger.setAttribute("aria-expanded", on); burger.setAttribute("aria-label", on ? "Close menu" : "Menu"); menu.classList.toggle("on", on); menu.inert = !on; document.body.style.overflow = on ? "hidden" : ""; if (on) $("a", menu).focus({ preventScroll: true }); }
  burger.onclick = function () { setMenu(!menu.classList.contains("on")); };
  addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (menu.classList.contains("on")) { setMenu(false); burger.focus(); } else if (chat) toggleChat(false); });
  matchMedia("(min-width:1181px)").addEventListener("change", function () { setMenu(false); });

  /* Fade-in on scroll */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (el) { var i = [].indexOf.call(el.parentNode.children, el); if (/^(LI)$/.test(el.tagName) || el.parentNode.className.match(/vals|pay|tech/)) el.style.setProperty("--d", (i % 3) * .1 + "s"); io.observe(el); });
  } else $$(".rv").forEach(function (el) { el.classList.add("in"); });

  /* Home: photo follows the treatment you point at */
  $$(".rows a").forEach(function (a) { var f = function () { $$(".stage img").forEach(function (i) { i.classList.toggle("on", i.dataset.i === a.dataset.i); }); }; a.addEventListener("mouseenter", f); a.addEventListener("focus", f); });

  /* Treatment finder */
  var fb = $("[data-finder]");
  if (fb) {
    var Q = [
      { q: "What brings you in?", o: [["routine", "A check-up or clean"], ["pain", "Pain, swelling or a broken tooth"], ["look", "I'd like to change how my smile looks"], ["missing", "A missing or badly worn tooth"], ["child", "It's for my child"]] },
      { q: "How soon would you like to come in?", o: [["today", "Today, if possible"], ["week", "In the next week or two"], ["later", "No rush"]] },
      { q: "How do you feel about dental visits?", o: [["fine", "Fine, no problem"], ["bit", "A little nervous"], ["very", "Very nervous"]] }
    ], ans = [];
    var drawF = function (focus) {
      var n = ans.length, bar = '<div class="prog">' + Q.map(function (_, i) { return "<i" + (i < n + 1 ? ' class="on"' : "") + "></i>"; }).join("") + "</div>";
      if (n < 3) fb.innerHTML = bar + '<div class="swap"><h3 tabindex="-1">' + Q[n].q + '</h3><div class="opts">' + Q[n].o.map(function (o) { return '<button class="opt" data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div></div>" + (n ? '<p style="margin-top:20px"><button class="tl" data-back>Back</button></p>' : "");
      else {
        var id = { routine: "checkup", pain: "emergency", look: "checkup", missing: "checkup", child: "kids" }[ans[0]], t = T[id];
        var why = { routine: "A good starting point. We look at everything, clean your teeth and answer your questions.", pain: "We keep time free each day for this. Calling is the fastest way to be seen.", look: "We start with a check-up to make sure your teeth are healthy, then talk through whitening, veneers or aligners.", missing: "We start with a check-up and X-rays, then explain options such as a crown or an implant, with prices.", child: "A relaxed visit made for children, with time to explore the chair first." }[ans[0]];
        var nerv = ans[2] !== "fine", soon = ans[1] === "today" || ans[0] === "pain";
        fb.innerHTML = bar + '<div class="swap"><p>We suggest</p><h3 tabindex="-1" style="font-size:clamp(28px,3vw,42px);margin:4px 0 12px">' + t.name + '</h3><p class="lead">' + why + "</p><p style=\"margin-top:12px\"><b>" + price(t) + "</b>, " + t.visits.toLowerCase() + ".</p>" +
          (nerv ? '<p style="margin-top:12px">We will note that you feel nervous and plan a slower visit.</p>' : "") +
          (ans[0] === "pain" ? '<p class="warn">Trouble breathing or swallowing, or heavy bleeding? Call 000 now.</p>' : "") +
          '<div class="cta" style="margin-top:26px">' + (soon ? '<a class="btn p" href="tel:' + M.tel + '">Call us now</a>' : "") + '<a class="btn ' + (soon ? "s" : "p") + '" href="book.html?t=' + id + (nerv ? "&note=nervous" : "") + '">Book this visit</a></div><p style="margin-top:22px"><button class="tl" data-again>Start again</button></p></div>';
      }
      if (focus) $("h3", fb).focus({ preventScroll: true });
    };
    fb.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.v) ans.push(b.dataset.v); else if ("back" in b.dataset) ans.pop(); else ans = []; drawF(true); };
    drawF();
  }

  /* Treatments: filter, deep links, estimator */
  function openHash() { var d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.matches("details.t")) { filter("all"); d.open = true; setTimeout(function () { d.scrollIntoView(); }, 60); } }
  function filter(c) { $$(".tab").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === c); }); $$(".t").forEach(function (d) { d.hidden = c !== "all" && d.dataset.cat !== c; }); }
  $$(".tab").forEach(function (b) { b.onclick = function () { filter(b.dataset.cat); }; });
  openHash(); addEventListener("hashchange", openHash);
  var est = $("[data-est]");
  if (est) {
    var cart = {}, weeks = 26;
    var drawE = function () {
      var ids = Object.keys(cart), tot = ids.reduce(function (s, i) { return s + T[i].price * cart[i]; }, 0), from = ids.some(function (i) { return T[i].from; });
      est.innerHTML = "<h3>Your estimate</h3>" + (ids.length ? "<ul>" + ids.map(function (i) { return "<li><span>" + T[i].name + "<br><b>" + money(T[i].price * cart[i]) + '</b></span><span class="qty"><button data-q="-1" data-id="' + i + '" aria-label="Remove one ' + T[i].name + '">−</button><span>' + cart[i] + '</span><button data-q="1" data-id="' + i + '" aria-label="Add one ' + T[i].name + '">+</button></span></li>'; }).join("") + "</ul>" +
        '<div class="tot" aria-live="polite"><span>Total' + (from ? ", from" : "") + "</span><b>" + money(tot) + "</b></div>" +
        (tot > 500 ? '<div class="weeks" role="group" aria-label="Payment plan length">' + [12, 26, 52].map(function (w) { return '<button data-w="' + w + '" aria-pressed="' + (w === weeks) + '">' + w + " weeks</button>"; }).join("") + "</div><p>About <b>$" + (Math.ceil(tot / weeks * 100) / 100).toFixed(2) + "</b> a week, no interest, once approved.</p>" : '<p class="note">Payment plans are available for treatment over $500.</p>') +
        '<a class="btn p" href="book.html?t=' + ids[0] + '">Book a visit</a><p class="note" style="margin-top:16px">A guide only, before any health fund rebate. Your written quote will have the exact price.</p>'
        : '<p style="margin-top:10px">Add a treatment to see a total and what it could cost each week.</p><div class="opts">' + ["checkup", "whitening", "crown"].map(function (i) { return '<button class="opt" data-add="' + i + '">Add ' + T[i].name.toLowerCase().replace("x-rays", "X-rays") + "</button>"; }).join("") + "</div>");
      $$(".t [data-add]").forEach(function (b) { b.textContent = cart[b.dataset.add] ? "Added, add another" : "Add to estimate"; });
    };
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
      if (d.add) cart[d.add] = Math.min(20, (cart[d.add] || 0) + 1);
      else if (d.q) { cart[d.id] = Math.min(20, cart[d.id] + +d.q); if (cart[d.id] < 1) delete cart[d.id]; }
      else if (d.w) weeks = +d.w; else return;
      var sel = d.q ? '[data-q="' + d.q + '"][data-id="' + d.id + '"]' : d.w ? '[data-w="' + d.w + '"]' : null; drawE(); if (sel && $(sel, est)) $(sel, est).focus();
    });
    drawE();
  }

  /* Before and after drawing */
  var ba = $("[data-ba]");
  if (ba) {
    var smile = function (id, tooth, edge) {
      var w = [46, 54, 62, 74, 74, 62, 54, 46], x = 164, top = [178, 164, 154, 148, 148, 154, 164, 178], len = [70, 96, 108, 124, 124, 108, 96, 70], up = "", lo = "";
      w.forEach(function (k, i) { up += '<path d="M' + (x + 2) + " " + top[i] + "q" + (k / 2 - 2) + "-16 " + (k - 4) + " 0v" + (len[i] - 16) + "q0 16-14 16h-" + (k - 32) + 'q-14 0-14-16z" fill="' + tooth + '" stroke="' + edge + '" stroke-width="2"/>'; lo += '<rect x="' + (x + 6) + '" y="' + (270 - Math.abs(i - 3.5) * 7) + '" width="' + (k - 10) + '" height="80" rx="12" fill="' + tooth + '" stroke="' + edge + '" stroke-width="2" opacity=".85"/>'; x += k; });
      return '<svg viewBox="0 0 800 500" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M130 170Q250 128 400 146 550 128 670 170 610 356 400 360 190 356 130 170z"/></clipPath></defs><rect width="800" height="500" fill="#d9a295"/><path d="M84 160Q220 74 340 82q36 4 60 20 24-16 60-20 120-8 256 78Q640 420 400 424 160 420 84 160z" fill="#a85560"/><path d="M190 352Q300 402 400 402T610 352" stroke="#c4767d" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><g clip-path="url(#' + id + ')"><rect width="800" height="500" fill="#4a1c2c"/><path d="M120 100h560v96Q400 130 120 196z" fill="#c96f78"/>' + lo + up + "</g></svg>";
    };
    ba.innerHTML = smile("m1", "#ead9a8", "#cdb67d") + '<div class="aft">' + smile("m2", "#fdfaf3", "#ddd3cd") + '</div><input type="range" min="4" max="96" value="50" aria-label="Compare before and after whitening, illustration"><i class="h"></i><span class="tag" style="left:18px">Before</span><span class="tag" style="right:18px">After</span>';
    $("input", ba).oninput = function () { ba.style.setProperty("--x", this.value + "%"); };
  }

  /* Gallery */
  var gal = $("[data-gal]");
  if (gal) {
    var im = $$("img", gal), at = 0, lb = document.createElement("dialog"); lb.className = "lb"; lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<img alt=""><div><button data-m="-1" aria-label="Previous photo">←</button><span aria-live="polite"></span><button data-m="1" aria-label="Next photo">→</button><button data-m="0">Close</button></div>'; document.body.append(lb);
    var showP = function (i) { at = (i + im.length) % im.length; $("img", lb).src = im[at].src; $("img", lb).alt = im[at].alt; $("span", lb).textContent = im[at].alt; };
    $$("button", gal).forEach(function (b, i) { b.onclick = function () { showP(i); lb.showModal(); }; });
    lb.onclick = function (e) { var b = e.target.closest("button"); if (b && +b.dataset.m) showP(at + +b.dataset.m); else if (b || e.target === lb) lb.close(); };
    lb.onkeydown = function (e) { if (e.key === "ArrowRight") showP(at + 1); if (e.key === "ArrowLeft") showP(at - 1); };
  }

  /* FAQ search */
  var fq = $("#fq");
  if (fq) fq.oninput = function () {
    var w = fq.value.toLowerCase().trim().split(/\s+/), n = 0;
    $$(".q").forEach(function (d) { var s = d.textContent.toLowerCase(), ok = w.every(function (k) { return s.indexOf(k) > -1; }); d.hidden = !ok; if (ok) n++; });
    $("#fn").textContent = n + (n === 1 ? " question" : " questions"); $("[data-none]").hidden = n > 0;
  };

  /* Form checks */
  function check(form) {
    var first; $$(".err", form).forEach(function (e) { e.remove(); });
    $$("input,textarea", form).forEach(function (f) {
      var v = f.value.trim(), m = ""; if (f.type === "checkbox") return;
      if (f.required && !v) m = f.type === "email" ? "Enter your email address." : f.type === "tel" ? "Enter your phone number." : f.tagName === "TEXTAREA" ? "Write a short message." : "Enter your name.";
      else if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) m = "Check the email address. It should look like name@example.com.";
      else if (v && f.type === "tel" && (!/^[\d\s()+-]+$/.test(v) || v.replace(/\D/g, "").length < 8)) m = "Check the phone number. It should have at least 8 digits.";
      f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby");
      if (m) { var e = document.createElement("span"); e.className = "err"; e.id = f.id + "-e"; e.textContent = m; f.after(e); f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", e.id); first = first || f; }
    });
    if (first) first.focus(); return !first;
  }
  var tick = '<svg class="ok" viewBox="0 0 76 76" fill="none"><circle cx="38" cy="38" r="38" fill="#3B1F3A"/><path d="M24 39l10 10 19-21" stroke="#E8915B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var enq = $("[data-enq]");
  if (enq) $("form", enq).onsubmit = function (e) { e.preventDefault(); if (!check(this)) return; var n = this.elements.name.value.trim().split(" ")[0]; enq.innerHTML = '<div class="done swap" role="status">' + tick + '<h3 tabindex="-1" style="margin:20px 0 8px">Thanks, ' + esc(n) + ".</h3><p>We reply to messages within one working day.</p></div>"; $("h3", enq).focus(); };

  /* Booking */
  var bk = $("[data-book]");
  if (bk) {
    var u = new URLSearchParams(location.search), now = melbourne(), NAMES = ["Treatment", "Person", "Time", "Details"];
    var S = { step: 0, t: T[u.get("t")] ? u.get("t") : null, p: null, d: null, h: null, f: { fresh: u.get("new") === "1", nervous: u.get("note") === "nervous" } };
    if (S.t) S.step = 1;
    var vm = new Date(Date.UTC(now.day.getUTCFullYear(), now.day.getUTCMonth(), 1)), last = add(now.day, 90);
    var isNew = function () { return S.t === "checkup" && S.f.fresh; };
    // Some times are always taken, so the calendar looks like a real diary.
    var taken = function (d, h, p) { var s = key(d) + h + p, n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973; return n % 5 < 2; };
    var free = function (d, p) { var o = hoursOn(d), r = []; if (!o || d < now.day || d > last) return r; for (var h = o[0]; h + T[S.t].mins / 60 <= o[1]; h += .5) { if (d.getTime() === now.day.getTime() && h < now.h + 1) continue; if (!taken(d, h, p)) r.push(h); } return r; };
    var slotsOn = function (d) { if (S.p !== "any") return free(d, S.p); var a = []; T[S.t].who.forEach(function (w) { free(d, w).forEach(function (h) { if (a.indexOf(h) < 0) a.push(h); }); }); return a.sort(function (x, y) { return x - y; }); };
    var who = function () { return S.p === "any" ? (S.h !== null ? P[T[S.t].who.filter(function (w) { return free(S.d, w).indexOf(S.h) > -1; })[0]].name : "First available") : P[S.p].name; };
    var firstFree = function () { for (var d = now.day; d <= last; d = add(d, 1)) if (slotsOn(d).length) return d; return null; };
    var drawS = function () {
      var r = [["Treatment", S.t && T[S.t].name], ["With", S.p && who()], ["When", S.d && S.h !== null && longDate(S.d) + ", " + clock(S.h)], ["Price", S.t && (isNew() ? money(M.newPatientPrice) + " new patient offer" : price(T[S.t]))]];
      $("[data-sum]").innerHTML = r.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + (x[1] || "Not chosen yet") + "</dd></div>"; }).join("");
    };
    var drawB = function (focus) {
      var h = '<div class="crumbs">' + NAMES.map(function (n, i) { return '<button data-go="' + i + '"' + (i >= S.step ? " disabled" : "") + (i <= S.step ? ' class="on"' : "") + (i === S.step ? ' aria-current="step"' : "") + ">" + n + "</button>"; }).join("") + "</div>", next = "", ok = true;
      if (S.step === 0) h += '<div class="swap"><h2 tabindex="-1" style="font-size:36px">What would you like to book?</h2><div class="opts topts">' + M.treatments.map(function (t) { return '<button class="opt" data-t="' + t.id + '" aria-pressed="' + (S.t === t.id) + '">' + t.name + "<small>" + price(t) + "</small></button>"; }).join("") + "</div></div>";
      if (S.step === 1) h += '<div class="swap"><h2 tabindex="-1" style="font-size:36px">Who would you like to see?</h2><div class="opts topts ppl"><button class="opt" data-p="any" style="min-height:86px;padding-left:22px" aria-pressed="' + (S.p === "any") + '"><span>First available<small>The widest choice of times</small></span></button>' + T[S.t].who.map(function (w) { return '<button class="opt" data-p="' + w + '" aria-pressed="' + (S.p === w) + '"><img src="img/team-' + w + '.webp" alt=""><span>' + P[w].name + "<small>" + P[w].role + "</small></span></button>"; }).join("") + "</div></div>";
      if (S.step === 2) {
        if (!S.d) { S.d = firstFree(); if (S.d) vm = new Date(Date.UTC(S.d.getUTCFullYear(), S.d.getUTCMonth(), 1)); }
        var y = vm.getUTCFullYear(), m = vm.getUTCMonth(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), g = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (x) { return "<span>" + x + "</span>"; }).join("");
        for (var i = 0; i < (vm.getUTCDay() + 6) % 7; i++) g += "<i></i>";
        for (i = 1; i <= n; i++) { var d = new Date(Date.UTC(y, m, i)), av = slotsOn(d).length; g += '<button data-d="' + key(d) + '"' + (av ? "" : " disabled") + ' aria-label="' + longDate(d) + (av ? "" : ", no times") + '" aria-pressed="' + (S.d && key(S.d) === key(d)) + '">' + i + "</button>"; }
        var sl = S.d ? slotsOn(S.d) : [], grp = function (t, a) { return a.length ? "<b>" + t + '</b><div class="slots">' + a.map(function (x) { return '<button data-h="' + x + '" aria-pressed="' + (S.h === x) + '">' + clock(x) + "</button>"; }).join("") + "</div>" : ""; };
        h += '<div class="swap"><h2 tabindex="-1" style="font-size:36px">When suits you?</h2><div class="when"><div class="cal"><div class="mh"><button data-mv="-1" aria-label="Previous month"' + (vm <= now.day && now.day.getUTCMonth() === m && now.day.getUTCFullYear() === y ? " disabled" : "") + ">‹</button><b>" + MON[m] + " " + y + '</b><button data-mv="1" aria-label="Next month"' + (new Date(Date.UTC(y, m + 1, 1)) > last ? " disabled" : "") + '>›</button></div><div class="days">' + g + '</div></div><div><h3 style="margin-bottom:16px">' + (S.d ? longDate(S.d) : "Choose a day") + "</h3>" + grp("Morning", sl.filter(function (x) { return x < 12; })) + grp("Afternoon", sl.filter(function (x) { return x >= 12 && x < 17; })) + grp("Evening", sl.filter(function (x) { return x >= 17; })) + '<p class="note">Melbourne time</p></div></div></div>';
        next = "Continue"; ok = S.h !== null;
      }
      if (S.step === 3) { var f = S.f, v = function (k) { return ' value="' + esc(f[k] || "") + '"'; }; h += '<div class="swap"><h2 tabindex="-1" style="font-size:36px">Your details</h2><form class="form" novalidate style="margin-top:22px"><div class="fld full"><label for="bn">Full name</label><input id="bn" name="name" type="text" autocomplete="name" required' + v("name") + '></div><div class="fld"><label for="bp">Phone</label><input id="bp" name="phone" type="tel" autocomplete="tel" required' + v("phone") + '></div><div class="fld"><label for="be">Email</label><input id="be" name="email" type="email" autocomplete="email" required' + v("email") + '></div><div class="fld full"><label for="bt">Anything we should know? (optional)</label><textarea id="bt" name="notes" rows="3">' + esc(f.notes || "") + '</textarea></div><label class="chk full"><input type="checkbox" name="fresh"' + (f.fresh ? " checked" : "") + '>I\'m a new patient aged 18 or over</label><label class="chk full"><input type="checkbox" name="nervous"' + (f.nervous ? " checked" : "") + ">I feel nervous, please plan extra time</label></form></div>"; next = "Confirm booking"; }
      if (S.step === 4) {
        h = '<div class="done swap" role="status">' + tick + '<h2 tabindex="-1" style="margin:22px 0 10px">See you soon, ' + esc(S.f.name.trim().split(" ")[0]) + '.</h2><p class="lead">' + T[S.t].name + " with " + who() + "<br><b>" + longDate(S.d) + " at " + clock(S.h) + '</b></p><ul class="ticks"><li>Arrive ten minutes early for a first visit</li><li>Bring your health fund card and a list of medicines</li><li>Need to change it? Call us at least 24 hours before</li>' + (S.f.nervous ? "<li>We have noted that you would like a slower visit</li>" : "") + '</ul><div class="cta" style="margin-top:26px"><button class="btn d" data-ics>Add to calendar</button><button class="btn s" data-reset>Book another visit</button></div></div>';
      } else if (S.step > 0) h += '<div class="nav2"><button class="btn s" data-go="' + (S.step - 1) + '">Back</button>' + (next ? '<button class="btn p" data-next' + (ok ? "" : " disabled") + ">" + next + "</button>" : "") + "</div>";
      bk.innerHTML = h; drawS();
      if (focus) { $("h2", bk).focus({ preventScroll: true }); var y0 = bk.getBoundingClientRect().top; if (y0 < 60 || y0 > innerHeight * .6) scrollTo({ top: scrollY + y0 - 110 }); }
    };
    var save = function () { var f = $("form", bk); if (f) ["name", "phone", "email", "notes"].forEach(function (k) { S.f[k] = f.elements[k].value; }), S.f.fresh = f.elements.fresh.checked, S.f.nervous = f.elements.nervous.checked; };
    var confirmB = function () { save(); if (check($("form", bk))) { S.step = 4; drawB(true); } };
    bk.onclick = function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return; var d = b.dataset; save();
      if (d.t) { if (S.t !== d.t) S.p = S.d = S.h = null; S.t = d.t; S.step = 1; drawB(true); }
      else if (d.p) { if (S.p !== d.p) S.d = S.h = null; S.p = d.p; S.step = 2; drawB(true); }
      else if (d.d) { S.d = new Date(d.d + "T00:00:00Z"); S.h = null; drawB(); $('[data-d="' + d.d + '"]', bk).focus({ preventScroll: true }); }
      else if (d.h) { S.h = +d.h; drawB(); $('[data-h="' + d.h + '"]', bk).focus({ preventScroll: true }); }
      else if (d.mv) { vm = new Date(Date.UTC(vm.getUTCFullYear(), vm.getUTCMonth() + +d.mv, 1)); drawB(); var q = $('[data-mv="' + d.mv + '"]', bk); if (!q.disabled) q.focus({ preventScroll: true }); }
      else if (d.go) { S.step = +d.go; drawB(true); }
      else if ("next" in d) { if (S.step === 3) confirmB(); else { S.step++; drawB(true); } }
      else if ("reset" in d) { S.step = 0; S.t = S.p = S.d = S.h = null; drawB(true); }
      else if ("ics" in d) {
        var st = key(S.d).replace(/-/g, "") + "T", en = S.h + T[S.t].mins / 60, tm = function (h) { return pad(Math.floor(h)) + pad(Math.round(h % 1 * 60)) + "00"; };
        var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marlowe Dental Studio//EN", "BEGIN:VEVENT", "UID:" + st + tm(S.h) + "@marlowedental.example", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART;TZID=Australia/Melbourne:" + st + tm(S.h), "DTEND;TZID=Australia/Melbourne:" + st + tm(en), "SUMMARY:" + T[S.t].name.replace(/,/g, "\\,") + " at Marlowe Dental Studio", "LOCATION:" + M.address.replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "marlowe-dental-visit.ics"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      }
    };
    bk.addEventListener("submit", function (e) { e.preventDefault(); confirmB(); });
    bk.addEventListener("change", function (e) { if (e.target.type === "checkbox") { save(); drawS(); } });
    drawB();
  }

  /* Chat assistant: ready-written answers */
  var chat = null, cb = $(".cbtn"), QR = ["Prices", "Opening hours", "Book a visit", "I'm in pain", "Parking"];
  var link = function (h, t) { return '<a href="' + h + '">' + t + "</a>"; }, call = link("tel:" + M.tel, M.phone);
  function reply(s) {
    s = " " + s.toLowerCase().replace(/[^a-z0-9$ ]/g, " ") + " "; var has = function (r) { return r.test(s); }, t;
    if (has(/breath|swallow|bleeding|unconscious/)) return "That needs urgent medical help. Please call <b>000</b> now or go to the nearest emergency department.";
    if (has(/pain|ache|hurt|swell|swollen|broke|broken|knocked|emergenc|urgent|crack/)) return "I'm sorry to hear that. Please call " + call + " and we will try to see you the same day. Emergency visits start from " + money(T.emergency.price) + ". Trouble breathing or swallowing? Call <b>000</b>. " + link("patients.html#emergency", "First steps to take");
    [["kids", /child|kid|son |daughter|toddler/], ["whitening", /whiten|whiter|bleach/], ["aligners", /align|braces|straight|invisalign/], ["veneer", /veneer/], ["implant", /implant|missing/], ["rootcanal", /root canal/], ["crown", /crown/], ["filling", /filling|cavity|hole/], ["checkup", /check ?up|clean |cleaning|x ?ray|exam/]].some(function (x) { if (has(x[1])) { t = T[x[0]]; return true; } });
    if (t) return "<b>" + t.name + "</b> is " + price(t) + " (" + t.visits.toLowerCase() + "). " + (t.id === "checkup" ? "New adult patients pay " + money(M.newPatientPrice) + ". " : "") + link("treatments.html#" + t.id, "What happens") + " or " + link("book.html?t=" + t.id, "book this visit") + ".";
    if (has(/nerv|scared|afraid|anxi|fear/)) return "Lots of our patients feel that way. We can start with just a conversation, and you can stop us at any time. " + link("book.html?note=nervous", "Book a gentle first visit");
    if (has(/insur|fund|medicare|rebate|claim|gap|hicaps/)) return "We claim on the spot with most health funds that have extras cover, so you pay only the gap. Eligible children can use the Child Dental Benefits Schedule.";
    if (has(/plan|instal|weekly|afford|interest/)) return "For treatment over $500 you can pay weekly over 12, 26 or 52 weeks with no interest, once approved. " + link("treatments.html#estimate", "Try the cost estimator");
    if (has(/price|cost|fee|how much|quote/)) return "A check-up, clean and X-rays is " + money(T.checkup.price) + ", or " + money(M.newPatientPrice) + " for new adult patients. Fillings start from " + money(T.filling.price) + ". " + link("treatments.html", "See all prices");
    if (has(/cancel|resched|change/)) return "No problem. Please call " + call + " at least 24 hours before your visit. Late changes may have a $50 fee.";
    if (has(/park|tram|where|address|direction|location|find you/)) return "We are at " + M.address + ". There is free two-hour parking on Linden Row and a tram stop two minutes away. " + link("book.html#find", "See the map");
    if (has(/hour|open|close|saturday|sunday|when|late/)) { var o = openState(); return "<b>" + o.a + ".</b> " + o.b + ". We open Monday to Friday 8am to 6pm, Thursday until 8pm and Saturday 9am to 2pm."; }
    if (has(/book|appoint|visit|available/)) return "You can choose a treatment, person and time " + link("book.html", "on the booking page") + ". It takes about two minutes.";
    if (has(/team|dentist|doctor|who /)) return "There are six of us, led by Dr Helena Marsh. " + link("studio.html#team", "Meet the team");
    if (has(/thank|cheers/)) return "You're welcome. Anything else?";
    if (has(/ hi | hello | hey | good /)) return "Hello! What can I help you with?";
    return "I don't have an answer for that one. You can call " + call + " or " + link("book.html#enquiry", "send the team a message") + ".";
  }
  function say(html, me) { var m = document.createElement("div"); m.className = "m" + (me ? " u" : ""); if (me) m.textContent = html; else m.innerHTML = html; $(".log", chat).append(m); $(".log", chat).scrollTop = 1e6; return m; }
  function ask(q) { say(q, true); var t = say('<span class="typing" aria-label="Typing"><i></i><i></i><i></i></span>'); setTimeout(function () { t.innerHTML = reply(q); $(".log", chat).scrollTop = 1e6; }, 650); }
  function toggleChat(on) {
    if (!chat && !on) return;
    if (!chat) {
      chat = document.createElement("section"); chat.className = "chat"; chat.hidden = true; chat.setAttribute("aria-label", "Chat");
      chat.innerHTML = '<div class="ct"><span><b>Ask Marlowe</b>Automatic answers, any time</span><button aria-label="Close chat">×</button></div><div class="log" role="log" aria-live="polite"></div><div class="qr">' + QR.map(function (q) { return "<button>" + q + "</button>"; }).join("") + '</div><form><input type="text" aria-label="Your question" placeholder="Type a question" autocomplete="off" maxlength="300"><button>Send</button></form>';
      cb.after(chat); $(".ct button", chat).onclick = function () { toggleChat(false); };
      $(".qr", chat).onclick = function (e) { if (e.target.tagName === "BUTTON") ask(e.target.textContent); };
      $("form", chat).onsubmit = function (e) { e.preventDefault(); var i = $("input", chat), v = i.value.trim(); if (v) { ask(v); i.value = ""; } };
      say("Hi, I'm Marlowe's automatic assistant. Ask me about prices, hours or booking.");
    }
    var was = !chat.hidden; chat.hidden = !on; cb.setAttribute("aria-expanded", !!on); cb.setAttribute("aria-label", on ? "Close chat" : "Open chat");
    if (on) $("form input", chat).focus({ preventScroll: true }); else if (was) cb.focus({ preventScroll: true });
  }
  cb.onclick = function () { toggleChat(!chat || chat.hidden); };
})();
