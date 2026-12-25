/* Shared parts: formatting, building blocks, charts, dialogs, page switching. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dm = d => `${D(d).getDate()} ${MON[D(d).getMonth()]}`, dmy = d => d ? `${dm(d)} ${d.slice(0, 4)}` : '';
const wdm = d => `${WD[dow(d)]} ${dm(d)}`, ymL = m => `${MONL[+m.slice(5) - 1]} ${m.slice(0, 4)}`, ymS = m => MON[+m.slice(5) - 1];
const span = (a, b) => a === b ? wdm(a) : a.slice(0, 7) === b.slice(0, 7) ? `${D(a).getDate()} to ${dm(b)}` : `${dm(a)} to ${dm(b)}`;
const ago = d => { const n = dayDiff(d, T); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n === -1 ? 'Tomorrow' : n < 0 ? (n > -14 ? `In ${-n} days` : dm(d)) : n < 14 ? `${n} days ago` : dmy(d); };
const agoL = d => ago(d).replace(/^[A-Z]/, c => c.toLowerCase());
const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-AU'), money2 = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pl = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + 's'}`;
const tenure = p => { const m = (+T.slice(0, 4) - +p.start.slice(0, 4)) * 12 + +T.slice(5, 7) - +p.start.slice(5, 7) - (T.slice(8) < p.start.slice(8) ? 1 : 0); return m < 0 ? 'Not started' : m < 1 ? 'Under a month' : m < 12 ? pl(m, 'month') : pl(Math.floor(m / 12), 'year') + (m % 12 ? ` ${m % 12} mo` : ''); };

/* who is using the app */
const ROLES = { admin: { label: 'Admin', id: 2 }, manager: { label: 'Manager', id: 32 }, employee: { label: 'Employee', id: 36 } };
let role = 'admin';
const me = () => emp(ROLES[role].id), isAdmin = () => role === 'admin', isBoss = () => role !== 'employee';
const myPeople = () => isAdmin() ? active() : role === 'manager' ? reports(me().id) : [me()];
const canSee = id => myPeople().some(p => p.id === id) || id === me().id;

/* building blocks */
const TINTS = [['#C9DDD2', '#1F4D3B'], ['#EBD3BF', '#6E3516'], ['#CDDAE9', '#274A73'], ['#E9DDB7', '#5F4808'], ['#E3CDD9', '#6B2A4C'], ['#C8D9DB', '#1E4B52'], ['#D8D8C2', '#474A20']];
function av(p, s = 34) { const n = p.name.split(' '), [b, c] = TINTS[Math.floor(rnd(p.name) * TINTS.length)]; return `<span class="av" style="width:${s}px;height:${s}px;background:${b};color:${c};font-size:${Math.max(11, Math.round(s * .37))}px" aria-hidden="true">${esc(n[0][0] + n[n.length - 1][0])}</span>`; }
const who = (p, sub, link = isBoss()) => { const t = link && p.id && canSee(p.id) && p.no ? 'a' : 'span'; return `<${t} class="who"${t === 'a' ? ` href="#/people/${p.id}"` : ''}>${av(p)}<span><b>${esc(p.name)}</b>${sub === '' ? '' : `<span>${esc(sub ?? p.title)}</span>`}</span></${t}>`; };
const TONE = { Approved: 'green', Paid: 'green', Completed: 'green', Active: 'green', Open: 'green', Available: 'green', Hired: 'green', Pending: 'amber', Draft: 'amber', 'Manager review': 'amber', 'In repair': 'amber', Offer: 'amber', Declined: 'red', Rejected: 'red', Former: '', Expired: 'red', 'Self review': 'blue', 'In use': 'blue', Interview: 'blue', 'Starting soon': 'blue', Screening: 'gold', Leaving: 'gold', Closed: '' };
const tag = (t, tone) => `<span class="tag ${tone ?? TONE[t] ?? ''}">${esc(t)}</span>`;
const btn = (label, a, o = {}) => `<button class="btn ${o.c || ''}" data-a="${a}"${o.id != null ? ` data-id="${esc(o.id)}"` : ''}${o.v != null ? ` data-v="${esc(o.v)}"` : ''}${o.aria ? ` aria-label="${esc(o.aria)}"` : ''}>${o.i ? ic(o.i, 16) : ''}${label}</button>`;
const card = (title, body, o = {}) => `<section class="card ${o.c || ''}">${title ? `<header><div><h2>${title}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}</div>${o.x ? `<div class="x">${o.x}</div>` : ''}</header>` : ''}${o.raw ? body : `<div class="b ${o.flush ? 'flush' : ''}">${body}</div>`}</section>`;
const head = (t, sub, acts = '', back) => `${back ? `<a class="back noprint" href="#/${back[0]}">${ic('arrow-left', 16)}${back[1]}</a>` : ''}<div class="ph"><div><h1 tabindex="-1">${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${acts ? `<div class="acts noprint">${acts}</div>` : ''}</div>`;
const stats = a => `<div class="stats">${a.filter(Boolean).map(([l, v, h, href]) => `<${href ? `a href="#/${href}"` : 'div'} class="stat"><span class="l">${l}</span><span class="big">${v}</span>${h ? `<span class="h">${h}</span>` : ''}</${href ? 'a' : 'div'}>`).join('')}</div>`;
const table = (cols, rows, o = {}) => rows.length ? `<div class="tw"><table class="${o.c || ''}"><thead><tr>${cols.map(c => { const r = c[0] === '>'; return `<th${r ? ' class="r"' : ''} scope="col">${r ? c.slice(1) : c || '<span class="sr">Actions</span>'}</th>`; }).join('')}</tr></thead><tbody>${rows.map(r => { const g = r.go, cells = r.cells || r; return `<tr${g ? ` class="go" data-go="${g}"` : ''}>${cells.map((c, i) => `<td${cols[i] && cols[i][0] === '>' ? ' class="r"' : ''}>${c}</td>`).join('')}</tr>`; }).join('')}</tbody>${o.foot ? `<tfoot><tr>${o.foot.map((c, i) => `<td${cols[i] && cols[i][0] === '>' ? ' class="r"' : ''}>${c}</td>`).join('')}</tr></tfoot>` : ''}</table></div>` : empty(o.empty || 'Nothing here yet', o.hint);
const empty = (t, h) => `<div class="empty"><b>${t}</b>${h || ''}</div>`;
const bar = (v, c) => `<div class="bar" role="img" aria-label="${v}%"><i style="width:${v}%${c ? `;background:${c}` : ''}"></i></div>`;
const kv = o => `<dl class="kv">${o.filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const stars = (n, s = 14) => `<span class="stars" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? 'on' : 'off'}">${ic('star', s)}</span>`).join('')}</span>`;
const ui = {};                                   /* remembers filters and tabs */
const tabs = (key, list, def) => { const cur = ui[key] ?? def ?? list[0][0]; return `<div class="tabs" role="tablist">${list.filter(Boolean).map(([v, l, n]) => `<button role="tab" aria-selected="${v === cur}" data-a="tab" data-id="${key}" data-v="${v}">${l}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`; };
const seg = (key, list, cur) => `<div class="seg">${list.map(([v, l]) => `<button data-a="tab" data-id="${key}" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
const sel = (key, list, label) => `<select class="inp" data-f="${key}" id="f-${key}" aria-label="${label}">${list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${(ui[key] ?? '') === v ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
const inp = (key, ph) => `<input class="inp" type="search" data-f="${key}" id="f-${key}" placeholder="${ph}" aria-label="${ph}" value="${esc(ui[key] ?? '')}">`;
const legend = l => `<div class="legend">${l.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;

/* charts: drawn to the width they have, redrawn when the window changes */
let charts = [];
const chart = (fn, h = 200) => { charts.push([fn, h]); return `<div class="chart" data-n="${charts.length - 1}" style="height:${h}px"></div>`; };
const niceMax = m => { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))); return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * p).find(v => v >= m); };
function drawCharts() { $$('.chart').forEach(el => { const c = charts[el.dataset.n]; if (c) el.innerHTML = c[0](el.clientWidth, c[1]); }); }
const tipA = t => `data-tip="${esc(t)}"`;
function bars({ labels, values, fmt = String, colors, label }) { return (w, h) => {
  const L = 8, B = 24, top = 22, mx = niceMax(Math.max(...values)), bw = (w - L * 2) / labels.length, t = Math.min(46, bw * .62), y = v => top + (h - B - top) * (1 - v / mx);
  return `<svg width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><line x1="0" x2="${w}" y1="${h - B}" y2="${h - B}" stroke="#BCC9C0"/>${values.map((v, i) => { const x = L + bw * i + (bw - t) / 2, yy = Math.min(y(v), h - B - 2), hh = h - B - yy, r = Math.min(4, hh); return `<path class="m" d="M${x},${h - B}v${-(hh - r)}q0,${-r} ${r},${-r}h${t - 2 * r}q${r},0 ${r},${r}v${hh - r}z" fill="${colors ? colors[i] : 'var(--c1)'}"/><rect x="${L + bw * i}" y="0" width="${bw}" height="${h}" fill="transparent" ${tipA(`${labels[i]}: ${fmt(v)}`)}/><text class="v" x="${x + t / 2}" y="${yy - 6}" text-anchor="middle" pointer-events="none">${fmt(v)}</text><text x="${x + t / 2}" y="${h - 6}" text-anchor="middle">${labels[i]}</text>`; }).join('')}</svg>`; }; }
function lines({ labels, series, fmt = String, min = 0, label }) { return (w, h) => {
  const all = series.flatMap(s => s.values), mx = min ? Math.max(...all) + 1 + (Math.max(...all) + 1 - min) % 2 : niceMax(Math.max(...all)), L = 46, R = 14, B = 24, top = 12, x = i => L + (w - L - R) * i / (labels.length - 1), y = v => top + (h - B - top) * (1 - (v - min) / (mx - min)), st = (w - L - R) / (labels.length - 1), every = Math.ceil(labels.length / Math.max(3, Math.floor(w / 62)));
  return `<svg width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${[0, .5, 1].map(k => { const v = min + (mx - min) * k; return `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="${k ? '#DCE4DC' : '#BCC9C0'}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(Math.round(v * 10) / 10)}</text>`; }).join('')}${labels.map((l, i) => (labels.length - 1 - i) % every ? '' : `<text x="${x(i)}" y="${h - 5}" text-anchor="middle">${l}</text>`).join('')}${series.map(s => `<polyline points="${s.values.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(labels.length - 1)}" cy="${y(s.values[labels.length - 1])}" r="4.500" fill="${s.color}" stroke="#F6F7F2" stroke-width="2"/>`).join('')}${labels.map((l, i) => `<rect class="hit" x="${x(i) - st / 2}" y="0" width="${st}" height="${h - B}" fill="transparent" ${tipA(`${l}\n${series.map(s => `${s.name}: ${fmt(s.values[i])}`).join('\n')}`)}/><g class="gl" opacity="0" pointer-events="none"><line x1="${x(i)}" x2="${x(i)}" y1="${top}" y2="${h - B}" stroke="#7F9488"/>${series.map(s => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="4.500" fill="${s.color}" stroke="#F6F7F2" stroke-width="2"/>`).join('')}</g>`).join('')}</svg>`; }; }
const hbars = (rows, fmt = String, color) => { const mx = Math.max(...rows.map(r => r[1]), 1); return `<div class="hb">${rows.map(([l, v, t]) => `<span>${l}</span><div class="tr" ${tipA(t || `${String(l).replace(/<[^>]+>/g, '')}: ${fmt(v)}`)}><i style="width:${v / mx * 100}%${color ? `;background:${color}` : ''}"></i></div><b>${fmt(v)}</b>`).join('')}</div>`; };
const split = (parts, thin) => `<div class="split ${thin ? 'thin' : ''}">${parts.filter(p => p[1]).map(([n, v, c]) => `<i style="flex:${v};background:${c}" ${tipA(`${n}: ${v}`)}></i>`).join('')}</div>`;

/* dialogs and forms */
const modal = $('#modal');
function openModal(title, body, foot = '', cls = '') { modal.className = cls; modal.innerHTML = `<div class="mh"><h2 id="mtitle">${title}</h2><button class="ibtn" data-a="close" aria-label="Close">${ic('x')}</button></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ''}`; if (!modal.open) modal.showModal(); }
const closeModal = () => modal.open && modal.close();
let formDef = null;
/* fields: {n name, l label, t type, o options, v value, r required, full, hint, min, max} */
function openForm(title, fields, submit, onSave, intro = '') {
  formDef = { fields, onSave };
  openModal(title, `${intro}<form id="mform" novalidate class="form">${fields.map(f => {
    const a = `name="${f.n}" id="m-${f.n}"${f.r ? ' required' : ''}${f.min != null ? ` min="${f.min}"` : ''}${f.max != null ? ` max="${f.max}"` : ''}${f.step ? ` step="${f.step}"` : ''}${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}`, v = f.v ?? '';
    const c = f.t === 'select' ? `<select ${a}>${f.o.map(o => { const [k, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>` : f.t === 'area' ? `<textarea ${a} rows="${f.rows || 3}">${esc(v)}</textarea>` : `<input type="${f.t || 'text'}" ${a} value="${esc(v)}">`;
    return `<label class="fld ${f.full || f.t === 'area' ? 'full' : ''}" for="m-${f.n}"><span>${f.l}</span>${c}${f.hint ? `<em>${f.hint}</em>` : ''}</label>`; }).join('')}<div class="fld full" id="mout" aria-live="polite" hidden></div><button hidden></button></form>`, `<button class="btn" data-a="close">Cancel</button><button class="btn p" data-a="submit">${submit}</button>`);
  const first = $('#mform input,#mform select,#mform textarea'); if (first) first.focus();
}
function fail(n, msg) { const el = $('#m-' + n); if (!el) return false; el.closest('.fld').insertAdjacentHTML('beforeend', `<span class="err">${msg}</span>`); el.setAttribute('aria-invalid', 'true'); return false; }
function submitForm() {
  $$('.err', modal).forEach(e => e.remove()); const v = {}; let ok = true;
  for (const f of formDef.fields) { const el = $('#m-' + f.n); v[f.n] = f.t === 'file' ? el.files[0] : f.t === 'number' ? (el.value === '' ? null : +el.value) : el.value.trim();
    if (f.r && (v[f.n] === '' || v[f.n] == null)) ok = fail(f.n, `Enter ${f.l.toLowerCase()}`);
    else if (f.t === 'number' && v[f.n] != null && ((f.min != null && v[f.n] < f.min) || (f.max != null && v[f.n] > f.max) || isNaN(v[f.n]))) ok = fail(f.n, f.max != null ? `Use a number from ${f.min ?? 0} to ${f.max}` : `Use ${f.min} or more`);
    else if (f.t === 'email' && v[f.n] && !/^\S+@\S+\.\S+$/.test(v[f.n])) ok = fail(f.n, 'Enter a full email address'); }
  if (!ok) { const b = $('[aria-invalid=true]', modal); if (b) b.focus(); return; }
  if (formDef.onSave(v) === false) return; closeModal(); render();
}
const confirmBox = (title, text, label, fn) => { formDef = { confirm: fn }; openModal(title, `<p>${text}</p>`, `<button class="btn" data-a="close">Cancel</button><button class="btn p" data-a="confirmed">${label}</button>`); };
let toastT; function toast(t) { $('#toast').innerHTML = `<div>${ic('circle-check')}${esc(t)}</div>`; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').innerHTML = '', 3600); }
function download(name, text, type = 'text/csv') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([type === 'text/csv' ? '\ufeff' + text : text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(`${name} downloaded`); }
const csv = rows => rows.map(r => r.map(c => { c = String(c ?? ''); return /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; }).join(',')).join('\r\n');
const log = (id, what) => db.audit.unshift({ emp: id, when: T, who: me().id, what, now: true });

/* menu */
const pendLeave = () => db.leave.filter(l => l.status === 'Pending' && l.emp !== me().id && canSee(l.emp));
const pendExp = () => db.expenses.filter(l => l.status === 'Pending' && l.emp !== me().id && canSee(l.emp));
const toReview = () => db.reviews.filter(r => r.cycle === 1 && ((r.emp === me().id && r.status === 'Self review') || (r.by === me().id && r.status === 'Manager review')));
function menu() {
  const A = isAdmin(), M = role === 'manager', n = f => f().length || '';
  return [
    ['', [['', 'Home', 'house'], ['news', 'Announcements', 'megaphone']]],
    A && ['People', [['people', 'Employees', 'users'], ['org', 'Organisation chart', 'network'], ['journeys', 'Joiners and leavers', 'user-plus', n(() => db.journeys.filter(j => j.tasks.some(t => !t.done)))], ['documents', 'Documents', 'folder-open'], ['assets', 'Assets', 'laptop']]],
    M && ['My team', [['people', 'Team members', 'users'], ['org', 'Organisation chart', 'network']]],
    [A ? 'Time' : 'Time and leave', [['attendance', 'Attendance', 'clock'], ['roster', 'Shift roster', 'calendar-range'], ['leave', 'Leave', 'calendar-check', isBoss() ? n(pendLeave) : ''], ['holidays', 'Holidays', 'calendar-days']]],
    A ? ['Pay', [['payroll', 'Payroll', 'wallet'], ['expenses', 'Expenses', 'credit-card', n(pendExp)]]] : ['My pay', [['payslips', 'Payslips', 'receipt-text'], ['expenses', 'Expenses', 'credit-card', M ? n(pendExp) : '']]],
    ['Growth', [A && ['hiring', 'Hiring', 'briefcase'], ['performance', 'Performance', 'target', n(toReview)], ['training', 'Training', 'graduation-cap']]],
    A ? ['Company', [['reports', 'Reports', 'chart-column'], ['settings', 'Settings', 'settings']]] : ['Company', [!M && ['org', 'Organisation chart', 'network'], ['documents', 'Documents', 'folder-open'], ['me', 'My details', 'user-round']]]
  ].filter(Boolean);
}
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#C4703D"/><path d="M16 5.500c-6.200 4.600-8.600 9.900-8 17.500 4.700-.2 7.300-2.400 8-6.200.7 3.800 3.300 6 8 6.200.6-7.600-1.800-12.900-8-17.500z" fill="#F6F7F2"/><path d="M16 16.800V27" stroke="#F6F7F2" stroke-width="2.200" stroke-linecap="round"/></svg>`;

/* notifications */
function notices() {
  const L = [];
  if (isBoss()) { pendLeave().forEach(l => L.push(['calendar-check', `${emp(l.emp).name} asked for ${pl(l.days, 'day')} of ${ltype(l.type).name.toLowerCase()}`, l.asked, 'leave'])); pendExp().forEach(x => L.push(['credit-card', `${emp(x.emp).name} claimed ${money2(x.amount)}`, x.date, 'expenses'])); }
  toReview().forEach(r => L.push(['target', r.emp === me().id ? 'Your self review is ready to fill in' : `${emp(r.emp).name}'s review is ready for you`, addD(T, -2), 'performance/' + r.id]));
  if (isAdmin()) db.files.filter(f => f.exp && f.exp <= addD(T, 30) && emp(f.emp).status === 'Active').forEach(f => L.push(['triangle-alert', `${emp(f.emp).name}'s ${f.name.toLowerCase()} ${f.exp < T ? 'has expired' : 'expires ' + dm(f.exp)}`, T, 'documents']));
  if (role === 'employee') { db.leave.filter(l => l.emp === me().id && l.decided).forEach(l => L.push(['calendar-check', `Your ${ltype(l.type).name.toLowerCase()} for ${span(l.from, l.to)} was ${l.status.toLowerCase()}`, T, 'leave'])); const pr = db.runs.filter(r => r.status === 'Paid').pop(); L.push(['receipt-text', `Your ${ymL(pr.month)} payslip is ready`, pr.payday, 'payslips']); }
  L.push(['megaphone', db.news[0].title, db.news[0].when, 'news']);
  return L.sort((a, b) => b[2] < a[2] ? -1 : 1);
}

/* page switching */
const routes = []; const route = (path, fn, who) => routes.push([new RegExp('^' + path.replace(/:\w+/g, '([\\w-]+)') + '$'), fn, who]);
const path = () => location.hash.replace(/^#\/?/, '');
let lastPath = null, popOpen = false;
function render() {
  const p = path(), base = p.split('/')[0]; charts = [];
  let html = null; for (const [re, fn, w] of routes) { const m = p.match(re); if (m && (!w || w.includes(role))) { html = fn(...m.slice(1)); break; } }
  if (html == null) { if (p) { location.replace('#/'); return; } html = ''; }
  const af = document.activeElement, keep = af && af.id && af.id.startsWith('f-') ? [af.id, af.selectionStart] : null, navY = $('.nav') ? $('.nav').scrollTop : 0, u = me(), seen = db.read[role];
  $('#app').innerHTML = `<aside class="side" id="side"><a class="brand" href="#/">${LOGO}Alderwyn</a><nav class="nav" aria-label="Main">${menu().map(([h, items]) => `${h ? `<h4>${h}</h4>` : ''}${items.filter(Boolean).map(([to, l, i, c]) => `<a href="#/${to}"${to === base ? ' aria-current="page"' : ''}>${ic(i, 17)}${l}${c ? `<span class="cnt">${c}</span>` : ''}</a>`).join('')}`).join('')}</nav><a class="me" href="#/me">${av(u, 36)}<span><b>${esc(u.name)}</b><span class="s">${esc(u.title)}</span></span></a></aside>
  <div class="col"><div class="top"><button class="ibtn burger" data-a="burger" aria-label="Open menu">${ic('menu')}</button><button class="find" data-a="search">${ic('search', 16)}<span>Search people, pages, jobs</span><kbd>Ctrl K</kbd></button><span class="sp"></span><div class="seg roles" role="group" aria-label="View as">${Object.entries(ROLES).map(([k, r]) => `<button data-a="role" data-v="${k}" aria-pressed="${k === role}">${r.label}</button>`).join('')}</div><button class="ibtn" data-a="bell" aria-label="Notifications" aria-expanded="${popOpen}">${ic('bell', 19)}${seen ? '' : '<span class="dot"></span>'}</button>${popOpen ? `<div class="pop"><div class="mh"><h2>Notifications</h2></div><div class="list">${notices().slice(0, 9).map(([i, t, d, to]) => `<a href="#/${to}">${ic(i)}<span class="t">${esc(t)}<br><span class="muted small">${ago(d)}</span></span></a>`).join('')}</div></div>` : ''}</div><main id="main" tabindex="-1">${html}</main></div>`;
  $('.nav').scrollTop = navY; drawCharts();
  document.title = ($('h1') ? $('h1').textContent + ' · ' : '') + 'Alderwyn People';
  if (keep) { const e = $('#' + keep[0]); if (e) { e.focus(); try { e.setSelectionRange(keep[1], keep[1]); } catch (_) { /* selects have no caret */ } } }
  if (lastPath !== p) { scrollTo(0, 0); const c = $('.nav [aria-current]'); if (c && lastPath === null) c.scrollIntoView({ block: 'nearest' }); lastPath = p; }
  hideTip();
}
const go = to => { const h = '#/' + to; if (location.hash === h) render(); else location.hash = h; };

/* actions */
const act = {
  tab: e => { ui[e.dataset.id] = e.dataset.v; render(); }, close: closeModal, submit: submitForm,
  confirmed: () => { const f = formDef.confirm; closeModal(); f(); render(); },
  skip: () => $('#main').focus(), burger: () => $('#side').classList.toggle('open'),
  role: e => { role = e.dataset.v; popOpen = false; Object.keys(ui).forEach(k => delete ui[k]); const p = path(); if (p && !routes.some(([re, , w]) => re.test(p) && (!w || w.includes(role))) || /\//.test(p)) go(''); else render(); toast(`Now viewing as ${me().name}`); },
  bell: () => { popOpen = !popOpen; db.read[role] = true; render(); }, search: openSearch, print: () => window.print()
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (popOpen && !ev.target.closest('.pop') && !(b && b.dataset.a === 'bell')) { popOpen = false; const p = $('.pop'); if (p) p.remove(); }
  if (b) { if (b.dataset.a !== 'skip' || 1) ev.preventDefault(); const f = act[b.dataset.a]; if (f) f(b, ev); return; }
  const pl_ = ev.target.closest('.pop a, .side a'); if (pl_) { popOpen = false; const q = $('.pop'); if (q) q.remove(); $('#side').classList.remove('open'); }
  if (ev.target === modal) return closeModal();
  const s = $('#side'); if (s && s.classList.contains('open') && !ev.target.closest('#side')) s.classList.remove('open');
  const r = ev.target.closest('tr[data-go]'); if (r && !ev.target.closest('a,button,input,select')) go(r.dataset.go);
});
const chg = {};
document.addEventListener('input', ev => { const e = ev.target; if (e.dataset.f && e.type === 'search') { ui[e.dataset.f] = e.value; render(); } if (e.closest('#mform')) { const x = $('.err', e.closest('.fld')); if (x) x.remove(); if (formDef && formDef.live) formDef.live(); } });
document.addEventListener('change', ev => { const e = ev.target; if (e.dataset.f && e.type !== 'search') { ui[e.dataset.f] = e.value; render(); } if (e.dataset.c) chg[e.dataset.c](e); });
document.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.id === 'mform') submitForm(); });
document.addEventListener('keydown', ev => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openSearch(); }
  if (ev.key === 'Escape' && popOpen) { popOpen = false; render(); }
  if (modal.open && modal.classList.contains('search')) { const a = $$('.sres a'), i = a.findIndex(x => x.classList.contains('sel')); if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (a.length) { if (i >= 0) a[i].classList.remove('sel'); const n = a[(i + (ev.key === 'ArrowDown' ? 1 : a.length - 1) + a.length) % a.length]; n.classList.add('sel'); n.scrollIntoView({ block: 'nearest' }); } } if (ev.key === 'Enter' && a[Math.max(i, 0)]) { ev.preventDefault(); const h = a[Math.max(i, 0)].getAttribute('href'); closeModal(); go(h.slice(2)); } }
});
const tipEl = $('#tip'), hideTip = () => { tipEl.hidden = true; };
document.addEventListener('mousemove', ev => { const t = ev.target.closest && ev.target.closest('[data-tip]'); if (!t) return hideTip(); tipEl.textContent = t.dataset.tip; tipEl.hidden = false; const r = tipEl.getBoundingClientRect(); tipEl.style.left = Math.min(ev.clientX + 14, innerWidth - r.width - 8) + 'px'; tipEl.style.top = (ev.clientY + 18 + r.height > innerHeight ? ev.clientY - r.height - 10 : ev.clientY + 18) + 'px'; });

/* search */
function openSearch() { openModal('Search', `<div style="margin:0 -20px"><div style="padding:0 20px 6px"><input class="inp" id="sq" type="search" placeholder="Type a name, page or job" aria-label="Search" autocomplete="off"></div><div class="sres" id="sres"></div></div>`, '', 'search'); const q = $('#sq'); q.focus(); const go2 = () => $('#sres').innerHTML = results(q.value.trim().toLowerCase()); q.addEventListener('input', go2); go2(); }
function results(q) {
  const pages = menu().flatMap(m => m[1]).filter(Boolean).filter(m => !q || m[1].toLowerCase().includes(q)).slice(0, q ? 5 : 6), hit = s => s.toLowerCase().includes(q);
  const ppl = isBoss() ? (q ? myPeople().filter(p => hit(p.name + ' ' + p.title + ' ' + p.dept)) : []).slice(0, 6) : [], cs = isAdmin() && q ? db.candidates.filter(c => hit(c.name)).slice(0, 4) : [], js = isAdmin() && q ? db.jobs.filter(j => hit(j.title)).slice(0, 3) : [];
  const sec = (t, l) => l.length ? `<h4>${t}</h4>${l.join('')}` : '';
  return sec('People', ppl.map(p => `<a href="#/people/${p.id}" data-close>${av(p, 30)}<span class="b6">${esc(p.name)}</span><span class="muted small push">${esc(p.title)}</span></a>`)) + sec('Candidates', cs.map(c => `<a href="#/hiring/${c.id}" data-close>${av(c, 30)}<span class="b6">${esc(c.name)}</span><span class="muted small push">${esc(job(c.job).title)}</span></a>`)) + sec('Jobs', js.map(j => `<a href="#/hiring" data-close>${ic('briefcase')}<span class="b6">${esc(j.title)}</span><span class="muted small push">${j.status}</span></a>`)) + sec('Pages', pages.map(m => `<a href="#/${m[0]}" data-close>${ic(m[2])}<span class="b6">${m[1]}</span></a>`)) || empty('No matches', 'Try a first name or a page name.');
}
modal.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) closeModal(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawCharts, 80); });
addEventListener('hashchange', () => { popOpen = false; closeModal(); render(); });
function start() { render(); }
