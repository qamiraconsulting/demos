/* Widgets. Nothing typed here is sent anywhere, and no payment is taken. */
(function () {
  "use strict";
  var O = ORLA, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var T = {}; O.treatments.forEach(function (t) { T[t.id] = t; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var money = function (n) { return "$" + n; }, cost = function (t) { return (t.from ? "from " : "") + money(t.price); };
  var dur = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + (h > 1 ? " hours" : " hour") : "") + (h && r ? " " : "") + (r ? r + " min" : h ? "" : "0 min"); };
  var hour = function (h) { var H = Math.floor(h), m = Math.round((h - H) * 60); return ((H + 11) % 12 + 1) + (m ? ":" + ("0" + m).slice(-2) : "") + (H < 12 ? "am" : "pm"); };

  /* ---------- The visit: remembered on this device while you move between pages ---------- */
  var KEY = "orla-visit", visit = { items: [], shade: "" };
  try { var saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved && saved.items) visit = { items: saved.items.filter(function (i) { return T[i]; }), shade: saved.shade || "" }; } catch (e) {}
  var watchers = [];
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(visit)); } catch (e) {} paint(); }
  function total() { return visit.items.reduce(function (a, i) { return { mins: a.mins + T[i].mins, price: a.price + T[i].price, from: a.from || T[i].from }; }, { mins: 0, price: 0, from: false }); }
  function toggle(id, on) { var k = visit.items.indexOf(id); if (on === undefined) on = k < 0; if (on && k < 0) visit.items.push(id); if (!on && k >= 0) visit.items.splice(k, 1); save(); }
  function paint() {
    $$("[data-add]").forEach(function (b) { var on = visit.items.indexOf(b.dataset.add) >= 0; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    var bag = $("[data-bag]"); bag.hidden = !visit.items.length; bag.textContent = visit.items.length; $("[data-bookbtn]").setAttribute("aria-label", visit.items.length ? "Book, " + visit.items.length + " in your visit" : "Book");
    watchers.forEach(function (f) { f(); });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-add]"); if (b) toggle(b.dataset.add); });
  window.ORLA_VISIT = { visit: visit, T: T, total: total, toggle: toggle, save: save, watch: function (f) { watchers.push(f); f(); }, esc: esc, money: money, cost: cost, dur: dur, hour: hour };

  /* ---------- Open now, in Melbourne time ---------- */
  function now() { var p = {}; new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday.slice(0, 3)), t: +p.hour + p.minute / 60, y: +p.year, m: +p.month, day: +p.day }; }
  function hoursOn(date) { var k = ("0" + (date.getMonth() + 1)).slice(-2) + "-" + ("0" + date.getDate()).slice(-2); return O.closedDates.indexOf(k) >= 0 ? null : O.hours[date.getDay()]; }
  function status() {
    var n = now(), d = new Date(n.y, n.m - 1, n.day), h = hoursOn(d);
    if (h && n.t >= h[0] && n.t < h[1]) return [true, "Open today until " + hour(h[1])];
    if (h && n.t < h[0]) return [false, "Opens today at " + hour(h[0])];
    for (var i = 1; i < 15; i++) { var x = new Date(n.y, n.m - 1, n.day + i), g = hoursOn(x); if (g) return [false, "Opens " + (i === 1 ? "tomorrow" : x.toLocaleDateString("en-AU", { weekday: "long" })) + " at " + hour(g[0])]; }
  }
  window.ORLA_VISIT.now = now; window.ORLA_VISIT.hoursOn = hoursOn;
  function badge() { var s = status(); $$("[data-open]").forEach(function (e) { e.classList.toggle("on", s[0]); $("b", e).textContent = s[1]; }); }
  badge(); setInterval(badge, 60000); $$("[data-year]").forEach(function (e) { e.textContent = now().y; });

  /* ---------- Dock menu and quick answers ---------- */
  var mb = $(".mbtn"), menu = $("#menu"), ask = $(".ask"), sheet = $("#answers");
  function setMenu(o) { menu.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); if (o) setAsk(false); }
  function setAsk(o) { sheet.hidden = !o; ask.setAttribute("aria-expanded", o); if (o) { setMenu(false); $("input", sheet).focus({ preventScroll: true }); } }
  mb.onclick = function () { setMenu(!menu.classList.contains("open")); }; ask.onclick = function () { setAsk(sheet.hidden); };
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (!sheet.hidden) { setAsk(false); ask.focus(); } if (menu.classList.contains("open")) { setMenu(false); mb.focus(); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".dock,.answers")) { setMenu(false); setAsk(false); } else if (e.target.closest(".dl a")) setMenu(false); });
  sheet.innerHTML = '<button class="x" aria-label="Close">×</button><h2>Quick answers</h2><form><label class="vh" for="q">Your question</label><input id="q" autocomplete="off" placeholder="How much is a lash lift?"><button class="nail c">Ask</button></form><p class="reply" aria-live="polite"></p><ul>' + ["Are you open today?"].concat([0, 1, 4].map(function (i) { return O.faqs[i][0]; })).map(function (q) { return "<li><button>" + esc(q) + "</button></li>"; }).join("") + "</ul>";
  function answer(q) {
    var s = q.toLowerCase(), words = s.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    if (/open|hour|close|sunday|monday|today/.test(s)) return esc(status()[1]) + ". We are open Tuesday and Wednesday 9am to 6pm, Thursday and Friday 9am to 8pm, and Saturday 9am to 5pm.";
    var best = null, bs = 0; O.faqs.forEach(function (f) { var c = 0; words.forEach(function (w) { if ((" " + f[0].toLowerCase() + " " + f[2]).indexOf(" " + w) >= 0 && !/^(the|you|how|what|does|much|for|need|can|are|have|with|treat|use|get)$/.test(w)) c++; }); if (f[0].toLowerCase() === s) c = 99; if (c > bs) { bs = c; best = f; } });
    var hits = O.treatments.map(function (t) { var c = 0; words.forEach(function (w) { var k = w.replace(/s$/, ""); if (t.name.toLowerCase().indexOf(k) >= 0 && k.length > 2 && !/^(and|the|for)$/.test(k)) c++; }); return [c, t]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0]; });
    if (hits.length && hits[0][0] >= bs) { hits = hits.filter(function (x) { return x[0] === hits[0][0]; }).slice(0, 3); return hits.map(function (x) { return esc(x[1].name) + " is " + cost(x[1]) + " and takes " + dur(x[1].mins) + "."; }).join(" ") + ' <a class="tl" href="treatments.html">See the menu</a>'; }
    if (best) return esc(best[1]);
    return 'We don’t have a ready answer for that one. Call us on <a class="tl" href="tel:' + O.tel + '">' + O.phone + "</a>, Tuesday to Saturday.";
  }
  $("form", sheet).onsubmit = function (e) { e.preventDefault(); var q = $("#q").value.trim(); if (q) $(".reply", sheet).innerHTML = answer(q); };
  sheet.addEventListener("click", function (e) { if (e.target.closest(".x")) { setAsk(false); ask.focus(); } var b = e.target.closest("li button"); if (b) { $("#q").value = b.textContent; $(".reply", sheet).innerHTML = answer(b.textContent); sheet.scrollTop = 0; } });

  /* ---------- Home: nail colour try-on ---------- */
  var hand = $(".hand svg");
  if (hand) (function () {
    var cols = $$(".col", hand), nm = $("[data-shadename]"), cur = 0;
    var one = -1; function brush(c) { return one < 0 || cols[one] === c; }
    $$("[name=shade]").forEach(function (r) { r.onchange = r.onclick = function () { cur = +r.value; cols.filter(brush).forEach(function (c, i) { c.style.transitionDelay = i * 60 + "ms"; c.setAttribute("fill", O.shades[cur][1]); c.style.fill = O.shades[cur][1]; }); nm.textContent = O.shades[cur][0]; window.ORLA_PAINTED = true; dispatchEvent(new Event("orla-paint")); }; });
    $$("[name=finish]").forEach(function (r) { r.onchange = function () { hand.classList.toggle("matte", r.value === "matte"); }; });
    hand.addEventListener("click", function (e) { var h = e.target.closest("[data-nail]"); if (!h) return; var n = +h.dataset.nail; one = one === n ? -1 : n; $$(".hit", hand).forEach(function (x, i) { x.classList.toggle("sel", i === one); }); dispatchEvent(new Event("orla-paint")); });
    $("[data-shadebook]").onclick = function () { visit.shade = O.shades[cur][0] + ", " + $("[name=finish]:checked").value; toggle("gel", true); location.href = "book.html"; };
  })();

  /* ---------- Home: time dial ---------- */
  var dial = $(".dial");
  if (dial) (function () {
    var svg = $("svg", dial), input = $("#mins"), box = $(".fit"), mood = "", C = ["#3B231C", "#B4573A", "#8FA85C"], pick = [];
    var xy = function (m, r) { var a = m / 120 * 2 * Math.PI; return (200 + Math.sin(a) * r).toFixed(1) + " " + (200 - Math.cos(a) * r).toFixed(1); };
    var t = ""; for (var m = 5; m <= 120; m += 5) t += m % 30 ? '<path d="M' + xy(m, 176) + "L" + xy(m, 184) + '" stroke="#3B231C" stroke-opacity=".45" stroke-width="2"/>' : ""; [30, 60, 90, 120].forEach(function (m) { var p = xy(m, 172).split(" "); t += '<text x="' + p[0] + '" y="' + (+p[1] + 5) + '" text-anchor="middle">' + m + "</text>"; }); $(".ticks", svg).innerHTML = t;
    // Best mix of up to three treatments, at most one per kind of result, that fills the time without going over.
    function best(max) {
      var L = O.treatments.filter(function (t) { return t.mins <= max && t.mood.length && (!mood || t.mood[0] === mood) && t.mood[0] !== "smooth"; }), top = [], tm = -1;
      (function go(i, set, sum) { if (sum > tm || (sum === tm && set.length < top.length)) { top = set; tm = sum; } if (set.length === 3) return; for (var k = i; k < L.length; k++) { var x = L[k]; if (sum + x.mins <= max && !set.some(function (s) { return s.cat === x.cat && (mood !== "hands" && mood !== "eyes" || s.id === x.id || (s.cat === "eyes" && /lash|lift|refill/.test(s.id) === /lash|lift|refill/.test(x.id)) || (s.cat === "nails" && (s.id !== "spapedi") === (x.id !== "spapedi"))); })) go(k + 1, set.concat(x), sum + x.mins); } })(0, [], 0);
      return top;
    }
    function draw() {
      var v = +input.value, a = v * 3; $(".hd", svg).setAttribute("transform", "rotate(" + a + " 200 200)"); $(".knob", svg).setAttribute("transform", "rotate(" + a + " 200 200)"); $(".mn", svg).textContent = v; input.setAttribute("aria-valuetext", v + " minutes");
      var p = best(v), at = 0; $(".arcs", svg).innerHTML = p.map(function (x, i) { var s = at, e = at + x.mins; at = e; if (e >= 120) e = 119.9; return '<path d="M' + xy(s + .5, 115) + "A115 115 0 " + (e - s > 60 ? 1 : 0) + " 1 " + xy(e - .5, 115) + '" stroke="' + C[i] + '"/>'; }).join("");
      if (p.map(function (x) { return x.id; }).join() === pick.join() && box.innerHTML) return; pick = p.map(function (x) { return x.id; });
      var pr = p.reduce(function (n, x) { return n + x.price; }, 0);
      box.innerHTML = p.length ? "<ul>" + p.map(function (x, i) { return '<li style="--c:' + C[i] + '"><i></i><span>' + esc(x.name) + ", " + x.mins + " min</span><b>" + cost(x) + "</b></li>"; }).join("") + '</ul><div class="sum"><button class="nail" data-addall>Add to my visit</button><span>' + dur(at) + ", " + money(pr) + "</span></div>" : "<p>That is a little short for this one. Try 30 minutes or more.</p>";
    }
    input.oninput = function () { window.ORLA_DIALLED = true; draw(); };
    $$("[data-mood]").forEach(function (b) { b.onclick = function () { mood = b.dataset.mood; $$("[data-mood]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); draw(); }; });
    box.onclick = function (e) { var b = e.target.closest("[data-addall]"); if (!b) return; pick.forEach(function (i) { if (visit.items.indexOf(i) < 0) visit.items.push(i); }); save(); b.textContent = "Added. Go to booking"; b.removeAttribute("data-addall"); b.onclick = function () { location.href = "book.html"; }; };
    function turn(e) { var r = svg.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); if (a < 0) a += 2 * Math.PI; var v = Math.round(a / (2 * Math.PI) * 24) * 5, was = +input.value; if (v < 15) v = was > 60 ? 120 : 15; if (Math.abs(v - was) > 80) return; window.ORLA_DIALLED = true; input.value = v; draw(); }
    svg.addEventListener("pointerdown", function (e) { var r = svg.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (e.pointerType !== "mouse" && !e.target.closest(".knob")) return; if (d > r.width / 2) return; svg.setPointerCapture(e.pointerId); svg.onpointermove = turn; turn(e); });
    ["pointerup", "pointercancel"].forEach(function (n) { svg.addEventListener(n, function () { svg.onpointermove = null; }); });
    window.ORLA_DIAL = function (v) { if (window.ORLA_DIALLED || +input.value === v) return; input.value = v; draw(); }; draw();
  })();

  /* ---------- Treatments: get-ready guide and running total ---------- */
  $$("[data-guide]").forEach(function (b) { b.onclick = function () { $$("[data-guide]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); var c = O.cats.filter(function (c) { return c.id === b.dataset.guide; })[0]; $$("[data-step]").forEach(function (p) { p.textContent = c.guide[p.dataset.step]; }); }; });
  var tray = $("[data-tray]"); if (tray) ORLA_VISIT.watch(function () { var t = total(), n = visit.items.length; tray.hidden = !n; $("[data-traytext]").innerHTML = "<b>" + n + (n > 1 ? " treatments" : " treatment") + "</b> " + dur(t.mins) + ", " + (t.from ? "from " : "") + money(t.price); });

  /* ---------- Salon: cards that turn over ---------- */
  $$(".flips button").forEach(function (b) { b.onclick = function () { b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"); }; });

  /* ---------- Gift card designer ---------- */
  var gform = $(".gform");
  if (gform) (function () {
    var gc = $(".gc"), flip = $("[data-flip]"), err = $(".err", gform), g = function (k, v) { $("[data-g=" + k + "]").textContent = v; };
    function side(back) { gc.classList.toggle("back", back); flip.setAttribute("aria-pressed", back); flip.textContent = back ? "See the front" : "Turn it over"; }
    function amount() { var o = gform.other.value.replace(/[^0-9.]/g, ""); return o ? Math.round(+o) : +(gform.amt.value || 0); }
    function draw() { gc.dataset.design = gform.design.value; g("amount", money(amount() || 0)); g("to", gform.to.value.trim() || "someone lovely"); g("from", gform.from.value.trim() || "me"); g("msg", gform.msg.value.trim() || "Take an hour. You have earned it."); }
    gform.addEventListener("input", function (e) { if (e.target.name === "amt") gform.other.value = ""; if (e.target.name === "other") $$("[name=amt]", gform).forEach(function (r) { r.checked = !e.target.value && r.value === "135"; }); err.textContent = ""; draw(); });
    gform.addEventListener("focusin", function (e) { if (/^(msg|from)$/.test(e.target.name)) side(true); else if (/^(to|other|amt|design)$/.test(e.target.name)) side(false); });
    flip.onclick = function () { side(!gc.classList.contains("back")); };
    gform.onsubmit = function (e) { e.preventDefault(); var a = amount(); if (!(a >= 30 && a <= 1000)) { err.textContent = "Choose an amount from $30 to $1000."; gform.other.focus(); return; } if (!gform.to.value.trim()) { err.textContent = "Add the name of the person it is for."; gform.to.focus(); return; } side(false); gform.classList.add("ok"); $(".note", gform).innerHTML = "<b>Reserved.</b> A " + money(a) + " card for " + esc(gform.to.value.trim()) + " will be ready at the front desk tomorrow."; $(".nail", gform).textContent = "Card reserved"; $(".nail", gform).disabled = true; };
    draw();
  })();

  /* ---------- Booking ---------- */
  var bk = $(".bkg");
  if (bk) (function () {
    var qs = new URLSearchParams(location.search), day = null, time = null, daysBox = $(".days"), slotBox = $(".slots"), err = $("aside .err"), A = function (k) { return $("[data-a=" + k + "]"); };
    if (qs.get("first")) bk.first.checked = true;
    var key = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }, un = function (k) { var p = k.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); };
    function able() { return O.team.filter(function (m) { return visit.items.every(function (i) { return T[i].who.indexOf(m.id) >= 0; }); }); }
    // A steady, made-up pattern of times that are already taken.
    function taken(k, t, who) { var s = 0, x = k + t + (who || ""); for (var i = 0; i < x.length; i++) s = (s * 31 + x.charCodeAt(i)) % 9973; return s % 10 < (who ? 4 : 2); }
    function slots(k) { var h = hoursOn(un(k)), m = Math.max(15, total().mins) / 60, n = now(), today = key(new Date(n.y, n.m - 1, n.day)), r = []; if (h) for (var t = h[0]; t + m <= h[1] + .001; t += .5) if (k > today || t > n.t + 1) r.push([t, taken(k, t, bk.who.value)]); return r; }
    function drawDays() { var n = now(), h = ""; for (var i = 0; i < 28; i++) { var d = new Date(n.y, n.m - 1, n.day + i), k = key(d); if (!hoursOn(d)) continue; var free = slots(k).some(function (s) { return !s[1]; }); if (!free && k === day) day = null; h += '<label' + (free ? "" : ' class="no"') + '><input type="radio" name="day" value="' + k + '"' + (free ? "" : " disabled") + (k === day ? " checked" : "") + "><span><small>" + d.toLocaleDateString("en-AU", { weekday: "short" }) + "</small><b>" + d.getDate() + "</b><small>" + d.toLocaleDateString("en-AU", { month: "short" }) + "</small></span></label>"; } daysBox.innerHTML = h; }
    function drawSlots() { if (!day) { time = null; slotBox.innerHTML = '<p class="note">Choose a day to see the free times.</p>'; return; } var s = slots(day); if (!s.some(function (x) { return x[0] === time && !x[1]; })) time = null; slotBox.innerHTML = s.map(function (x) { return '<label' + (x[1] ? ' class="no"' : "") + '><input type="radio" name="time" value="' + x[0] + '"' + (x[1] ? " disabled" : "") + (x[0] === time ? " checked" : "") + "><span>" + hour(x[0]) + "</span></label>"; }).join(""); }
    function drawCard() {
      var t = total(), off = bk.first.checked && t.price >= 80 ? O.firstVisitSaving : 0, m = O.team.filter(function (m) { return m.id === bk.who.value; })[0];
      $(".apl").innerHTML = visit.items.length ? visit.items.map(function (i) { return "<li><span>" + esc(T[i].name) + "</span><b>" + cost(T[i]) + "</b></li>"; }).join("") : '<li class="mt0"><span>Your treatments will appear here</span></li>';
      A("who").textContent = m ? m.name : "Anyone"; A("when").textContent = day ? un(day).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }) + (time !== null ? ", " + hour(time) : "") : "Choose a day"; A("mins").textContent = dur(t.mins);
      A("off").hidden = !off; A("total").textContent = (t.from ? "from " : "") + money(t.price - off); var sh = visit.shade && visit.items.some(function (i) { return i === "gel" || i === "french"; }); A("shade").hidden = !sh; A("shade").textContent = "Shade: " + visit.shade;
    }
    function drawWho() { var a = able(), n = visit.items.length, w = $("[data-whonote]"); $$("[name=who]", bk).forEach(function (r) { r.disabled = !!r.value && !a.some(function (m) { return m.id === r.value; }); if (r.disabled && r.checked) $("[name=who][value='']", bk).checked = true; }); w.textContent = n > 1 && !a.length ? "This visit needs more than one of us. We will hand you over between treatments." : ""; }
    ORLA_VISIT.watch(function () { $$("[name=t]", bk).forEach(function (c) { c.checked = visit.items.indexOf(c.value) >= 0; }); drawWho(); drawDays(); drawSlots(); drawCard(); });
    bk.addEventListener("change", function (e) { var n = e.target.name; if (n === "t") toggle(e.target.value, e.target.checked); else if (n === "who") { drawDays(); drawSlots(); drawCard(); } else if (n === "day") { day = e.target.value; drawSlots(); drawCard(); } else if (n === "time") { time = +e.target.value; drawCard(); } else if (n === "first") drawCard(); err.textContent = ""; });
    function fail(msg, el) { err.textContent = msg; el.scrollIntoView({ block: "center", behavior: document.documentElement.classList.contains("motion") ? "smooth" : "auto" }); el.focus({ preventScroll: true }); }
    bk.onsubmit = function (e) {
      e.preventDefault(); if (!visit.items.length) return fail("Choose at least one treatment.", $("[name=t]", bk)); if (!day) return fail("Choose a day.", $("[name=day]:not(:disabled)", bk) || bk.name); if (time === null) return fail("Choose a time.", $("[name=time]:not(:disabled)", bk)); if (!bk.elements.name.value.trim()) return fail("Tell us your name.", bk.elements.name); if (bk.phone.value.replace(/\D/g, "").length < 8) return fail("Add a mobile number with at least 8 digits.", bk.phone);
      var d = un(day), t = total(), z = function (x) { return ("0" + x).slice(-2); }, st = function (h) { return day.replace(/-/g, "") + "T" + z(Math.floor(h)) + z(Math.round(h % 1 * 60)) + "00"; }, end = time + t.mins / 60;
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Orla Finch//Visit//EN", "BEGIN:VEVENT", "UID:" + Date.now() + "@orlafinch.example", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART;TZID=Australia/Melbourne:" + st(time), "DTEND;TZID=Australia/Melbourne:" + st(end), "SUMMARY:Orla Finch Beauty Rooms", "DESCRIPTION:" + visit.items.map(function (i) { return T[i].name; }).join("\\, "), "LOCATION:" + O.address.replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      bk.classList.add("ok"); $$("input", bk).forEach(function (i) { i.disabled = true; }); $("aside>.nail", bk).hidden = true; $("aside>.note", bk).hidden = true; var done = $(".done"); done.hidden = false;
      done.innerHTML = "<h3>Lovely, " + esc(bk.elements.name.value.trim().split(" ")[0]) + "</h3><p>We will see you on " + d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }) + " at " + hour(time) + '.</p><a class="tl" download="orla-finch.ics" href="data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) + '">Add to calendar</a> <button type="button" class="tl" data-again>Book another</button>';
      done.focus({ preventScroll: true }); $("aside").scrollIntoView({ block: "nearest" }); $("[data-again]").onclick = function () { visit.items.length = 0; visit.shade = ""; save(); location.href = "book.html"; };
      $("[data-bag]").hidden = true; $("[data-bookbtn]").setAttribute("aria-label", "Book"); try { sessionStorage.removeItem(KEY); } catch (x) {}
    };
    /* Message written as a sentence */
    var say = $(".say"), ab = qs.get("about"); if (ab && [].some.call(say.about.options, function (o) { return o.value === ab; })) say.about.value = ab;
    say.oninput = function () { $(".err", say).textContent = ""; };
    say.onsubmit = function (e) { e.preventDefault(); var f = function (m, el) { $(".err", say).textContent = m; el.focus(); }; if (!say.n.value.trim()) return f("Tell us your name.", say.n); if (!say.m.value.trim()) return f("Write your question.", say.m); var r = say.r.value.trim(); if (!/^\S+@\S+\.\S+$/.test(r) && r.replace(/\D/g, "").length < 8) return f("Add a phone number or email so we can reply.", say.r); $(".sent", say).textContent = "Thank you, " + say.n.value.trim().split(" ")[0] + ". We reply within one working day."; $(".nail", say).disabled = true; };
    $$(".faq button").forEach(function (b) { b.onclick = function () { $$(".faq li").forEach(function (l) { var on = l === b.parentNode; l.classList.toggle("on", on); $("button", l).setAttribute("aria-expanded", on); }); }; });
    var today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][now().d], tl = $('[data-day="' + today + '"]'); if (tl) tl.classList.add("now");
  })();
  paint();
})();
