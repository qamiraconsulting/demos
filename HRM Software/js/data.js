/* Alderwyn: company records. Everything here is invented. Dates are worked out from
   today's date, so the app always looks current. Refreshing the page starts fresh. */

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const addM = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const dayDiff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const dow = s => D(s).getDay();
const monthEnd = ym => { const [y, m] = ym.split('-').map(Number); return iso(new Date(y, m, 0)); };
const mondayOf = s => addD(s, -((dow(s) + 6) % 7));

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return iso(new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1));
}
const nth = (y, m, wd, n) => { const f = new Date(y, m - 1, 1).getDay(); return iso(new Date(y, m - 1, 1 + ((wd - f + 7) % 7) + (n - 1) * 7)); };
function holidaysFor(y) {
  const e = easter(y), list = [
    [`${y}-01-01`, "New Year's Day"], [`${y}-01-26`, 'Australia Day'], [nth(y, 3, 1, 2), 'Labour Day'],
    [addD(e, -2), 'Good Friday'], [addD(e, 1), 'Easter Monday'], [`${y}-04-25`, 'Anzac Day'],
    [nth(y, 6, 1, 2), "King's Birthday"], [nth(y, 11, 2, 1), 'Melbourne Cup Day'], [`${y}-12-25`, 'Christmas Day'], [`${y}-12-26`, 'Boxing Day']];
  const taken = new Set(list.map(x => x[0]));
  return list.map(([d, name]) => {
    if (name === 'Anzac Day' || dow(d) % 6) return { date: d, name, kind: 'Public holiday' };
    let o = d; do o = addD(o, 1); while (dow(o) % 6 === 0 || taken.has(o));
    taken.add(o); return { date: o, name: name + ' (observed)', kind: 'Public holiday' };
  });
}

const REAL = iso(new Date());
const HOLS = [-1, 0, 1].flatMap(n => holidaysFor(new Date().getFullYear() + n));
const isHol = d => db && db.holidays ? db.holidays.find(h => h.date === d) : HOLS.find(h => h.date === d);
let db = null;
const isWork = d => dow(d) % 6 !== 0 && !isHol(d);
let T = REAL; while (!isWork(T)) T = addD(T, -1);          /* last working day */
const THIS_M = T.slice(0, 7);
const nextWork = d => { while (!isWork(d)) d = addD(d, 1); return d; };
const prevWork = d => { while (!isWork(d)) d = addD(d, -1); return d; };
const workdays = (a, b) => { let n = 0; for (let d = a; d <= b; d = addD(d, 1)) if (isWork(d)) n++; return n; };
/* clock, kept inside office hours */
function nowMin() { const d = new Date(); return Math.min(Math.max(d.getHours() * 60 + d.getMinutes(), 575), 1020); }
const hm = m => `${pad(Math.floor(m / 60))}:${pad(Math.round(m) % 60)}`;

/* steady pseudo-random number from text, always the same for the same text */
function rnd(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const pick = (arr, s) => arr[Math.floor(rnd(s) * arr.length)];

/* ---------- people ---------- */
const DEPTS = ['Leadership', 'People', 'Finance', 'Sales', 'Marketing', 'Design', 'Technology', 'Operations', 'Customer Care'];
const LOCS = { M: 'Melbourne studio', G: 'Geelong warehouse', B: 'Brisbane showroom' };
/* name | dept | title | manager no. | site | type | months here | salary */
const RAW = `Adrian Colwyn|0|Managing Director|0|M|F|130|238000
Helena Marsh|1|Head of People|1|M|F|74|158000
Jonah Petrakis|1|People Partner|2|M|F|41|104000
Sunita Varghese|1|Talent Lead|2|M|F|29|112000
Elise Harrow|1|People Coordinator|2|M|P|15|62000
Marcus Oyelaran|2|Finance Director|1|M|F|88|176000
Mei Zhaolin|2|Payroll Lead|6|M|F|52|102000
Tessa Brandt|2|Accountant|6|M|F|33|94000
Arlo Whitcombe|2|Accounts Officer|6|M|F|11|73000
Camila Duarte|3|Head of Sales|1|B|F|63|162000
Lachlan Moorfield|3|Account Manager|10|B|F|38|98000
Nadia Rahimi|3|Senior Account Manager|10|M|F|57|118000
Owen Cartlidge|3|Sales Representative|10|B|F|22|81000
Freya Lindqvist|3|Trade Partnerships Lead|10|M|F|31|108000
Dev Malhotra|3|Sales Analyst|10|M|F|9|86000
Isla Fenwick|4|Marketing Manager|1|M|F|46|128000
Theo Vantongeren|4|Content Lead|16|M|F|27|92000
Maya Okonjo|4|Digital Marketing Specialist|16|M|F|19|84000
Callum Reddy|4|Brand Designer|16|M|C|7|88000
Beatrix Holm|5|Head of Design|1|M|F|97|168000
Kenji Aramaki|5|Senior Furniture Designer|20|M|F|68|126000
Imogen Vale|5|Product Designer|20|M|F|35|102000
Rafael Cortina|5|Materials Specialist|20|G|F|44|96000
Saoirse Keane|5|CAD Technician|20|M|P|24|64000
Hugo Blanchet|5|Junior Designer|20|M|F|0|68000
Anika Soren|6|Head of Technology|1|M|F|55|174000
Dominic Achterberg|6|Senior Engineer|26|M|F|48|146000
Leila Haddadin|6|Software Engineer|26|M|F|26|124000
Tobias Renn|6|Systems Administrator|26|M|F|37|105000
Grace Nakamori|6|Data Analyst|26|M|F|14|99000
Kiran Dasse|6|Quality Engineer|26|M|F|18|108000
Rowan Tegg|7|Operations Manager|1|G|F|82|136000
Marisol Quint|7|Warehouse Team Lead|32|G|F|59|89000
Bodhi Larkin|7|Warehouse Associate|32|G|F|21|64000
Stefan Ilich|7|Forklift Operator|32|G|F|45|71000
Amara Nwosu|7|Inventory Coordinator|32|G|F|30|76000
Joel Pemberley|7|Delivery Driver|32|G|F|34|69000
Tui Paratene|7|Delivery Driver|32|G|F|12|67000
Yusuf Demirel|7|Warehouse Associate|32|G|F|16|63000
Carys Bevanne|7|Quality Inspector|32|G|F|50|78000
Linh Doanh|7|Purchasing Officer|32|G|F|25|82000
Mitchell Strand|7|Warehouse Associate|32|G|C|4|62000
Georgia Ashdown|8|Customer Care Manager|1|M|F|61|112000
Priya Solway|8|Customer Care Specialist|43|M|F|28|70000
Nico Barbierri|8|Customer Care Specialist|43|M|F|17|68000
Hannah Wexford|8|Customer Care Specialist|43|B|P|23|52000
Samir Toussainte|8|Customer Care Specialist|43|M|F|8|67000
Poppy Ellerie|8|Customer Care Specialist|43|M|F|1|65000`.split('\n');
const TYPES = { F: 'Full-time', P: 'Part-time', C: 'Contract' };
const STREETS = ['Banksia Rise', 'Juniper Lane', 'Old Orchard Road', 'Saltbush Court', 'Lantern Street', 'Wattle Bend', 'Quarry Walk', 'Heron Close', 'Millstone Avenue'];
const SUPERS = ['Harbourline Super', 'Greenway Retirement Fund', 'Southern Cross Savers', 'Everstead Super'];
const phoneFor = s => `(03) 5550 ${pad(Math.floor(rnd(s + 'p1') * 99))}${pad(Math.floor(rnd(s + 'p2') * 99))}`;
const r500 = n => Math.round(n / 500) * 500;

function makePerson(name, dept, title, mgr, loc, type, start, salary, id, status) {
  const [first, ...l] = name.split(' '), last = l.join(' ');
  return {
    id, no: `AW-${1000 + id}`, first, last, name, dept, title, mgr, loc, type, start, salary, status,
    email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '') + '@alderwyn.example', phone: phoneFor(name),
    bday: addD('2001-01-01', Math.floor(rnd(name + 'b') * 364)).slice(5),
    address: `${3 + Math.floor(rnd(name + 'a') * 140)} ${pick(STREETS, name)}, ${loc === LOCS.B ? 'Brisbane QLD' : loc === LOCS.G ? 'Geelong VIC' : 'Melbourne VIC'}`,
    emergency: { name: `${pick(['Alex', 'Robin', 'Jamie', 'Morgan', 'Casey', 'Taylor'], name + 'e')} ${last}`, rel: pick(['Partner', 'Parent', 'Sibling'], name + 'r'), phone: phoneFor(name + 'e') },
    bank: { holder: name, bank: pick(['Meridian Mutual', 'Coastway Bank', 'Firstfield Bank'], name + 'k'), bsb: '000-' + pad(Math.floor(rnd(name + 'x') * 99)) + '0', last4: String(1000 + Math.floor(rnd(name + 'y') * 8999)) },
    fund: pick(SUPERS, name + 's'), carry: Math.floor(rnd(name + 'c') * 5), history: []
  };
}

function buildDb() {
  const people = RAW.map((r, i) => {
    const [n, d, t, m, l, ty, mo, sal] = r.split('|'), id = i + 1;
    let start = addM(THIS_M, -Number(mo)) + '-' + pad(1 + Math.floor(rnd(n + 'st') * 27));
    if (n === 'Hugo Blanchet') start = prevWork(addD(T, -9));
    if (n === 'Poppy Ellerie') start = prevWork(addD(T, -26));
    if (start > T) start = addM(start.slice(0, 7), -1) + start.slice(7);
    return makePerson(n, DEPTS[d], t, Number(m) || null, LOCS[l], TYPES[ty], nextWork(start), Number(sal), id, 'Active');
  });
  const P = n => people.find(p => p.name === n);
  /* a few dates close by, so the home page has something to celebrate */
  const bd = (n, k) => { P(n).bday = addD(T, k).slice(5); };
  bd('Grace Nakamori', 0); bd('Lachlan Moorfield', 3); bd('Marisol Quint', 8); bd('Saoirse Keane', 13);
  const ann = (n, k, y) => { const d = addD(T, k); P(n).start = `${+d.slice(0, 4) - y}-${d.slice(5) === '02-29' ? '02-28' : d.slice(5)}`; };
  ann('Kenji Aramaki', 1, 6); ann('Priya Solway', 6, 2); ann('Tobias Renn', 11, 3);
  /* salary history: a rise most Julys */
  const thisJul = (T.slice(5) >= '07-01' ? +T.slice(0, 4) : +T.slice(0, 4) - 1);
  people.forEach(p => {
    let s = p.salary; const h = [];
    for (let k = 0; k < 4; k++) { const from = `${thisJul - k}-07-01`; if (from <= addD(p.start, 120)) break; h.push({ from, amount: s, note: 'Annual review' }); s = r500(s / (1.025 + rnd(p.name + k) * .03)); }
    h.push({ from: p.start, amount: s, note: 'Starting salary' }); p.history = h;
  });
  /* people who have left */
  const former = [['Bram Okafor-Lund', 3, 'Sales Representative', 10, 'B', 40, -318, 'Resignation'], ['Delphine Auer', 4, 'Social Media Coordinator', 16, 'M', 28, -251, 'Resignation'],
    ['Gideon Marsh-Hale', 7, 'Warehouse Associate', 32, 'G', 19, -190, 'End of contract'], ['Petra Sandoval-Reyes', 8, 'Customer Care Specialist', 43, 'M', 33, -132, 'Resignation'],
    ['Ivo Lindgren', 6, 'Support Technician', 26, 'M', 25, -61, 'Resignation']].map((f, i) => {
    const p = makePerson(f[0], DEPTS[f[1]], f[2], f[3], LOCS[f[4]], 'Full-time', nextWork(addM(THIS_M, -f[5]) + '-06'), 70000, 60 + i, 'Former');
    p.end = prevWork(addD(T, f[6])); p.reason = f[7]; p.history = [{ from: p.start, amount: 70000, note: 'Starting salary' }]; return p;
  });
  const soon = makePerson('Zara Whitlock', DEPTS[6], 'Front-end Engineer', 26, LOCS.M, 'Full-time', nextWork(addD(T, 11)), 116000, 49, 'Starting soon');
  soon.history = [{ from: soon.start, amount: 116000, note: 'Starting salary' }];
  P('Owen Cartlidge').leaving = { last: prevWork(addD(T, 15)), reason: 'Resignation' };

  /* ---------- leave ---------- */
  const leaveTypes = [
    { id: 'annual', name: 'Annual leave', days: 20, paid: true, carry: 10, color: 1 },
    { id: 'personal', name: 'Personal leave', days: 10, paid: true, carry: 0, color: 2 },
    { id: 'family', name: 'Family leave', days: 5, paid: true, carry: 0, color: 3 },
    { id: 'study', name: 'Study leave', days: 5, paid: true, carry: 0, color: 4 },
    { id: 'unpaid', name: 'Unpaid leave', days: 15, paid: false, carry: 0, color: 5 }];
  const leave = []; let lid = 1;
  const addLeave = (p, type, off, len, status, reason, asked) => {
    const from = nextWork(addD(T, off)); let to = from, n = 1; while (n < len) { to = nextWork(addD(to, 1)); n++; }
    leave.push({ id: lid++, emp: p.id, type, from, to, days: len, status, reason, asked: asked || addD(from < T ? from : T, -(4 + Math.floor(rnd(p.name + off) * 12))), by: status === 'Approved' || status === 'Declined' ? p.mgr || 1 : null });
  };
  const RE = { annual: ['Family holiday', 'Long weekend away', 'Time off with family', 'Trip interstate', 'Wedding'], personal: ['Unwell', 'Medical appointment', 'Unwell', 'Dentist'] };
  people.forEach(p => {
    [[-330, 70], [-245, 60], [-165, 60], [-85, 45], [-38, 24]].forEach(([o, w], k) => {
      const off = o + Math.floor(rnd(p.name + 'L' + k) * w); if (addD(T, off) < addD(p.start, 30)) return;
      if (rnd(p.name + 'Lq' + k) < (k === 4 ? .6 : .22)) return;
      const type = rnd(p.name + 'Lt' + k) < .62 ? 'annual' : 'personal';
      addLeave(p, type, off, type === 'annual' ? 2 + Math.floor(rnd(p.name + 'Ln' + k) * 4) : 1 + Math.floor(rnd(p.name + 'Ln' + k) * 2), 'Approved', pick(RE[type], p.name + k));
    });
  });
  addLeave(P('Imogen Vale'), 'annual', -2, 5, 'Approved', 'Coastal walk with friends');
  addLeave(P('Nico Barbierri'), 'personal', 0, 1, 'Approved', 'Medical appointment');
  addLeave(P('Theo Vantongeren'), 'annual', -1, 4, 'Approved', 'Family visiting');
  addLeave(P('Camila Duarte'), 'annual', 12, 5, 'Approved', 'Family holiday');
  addLeave(P('Dominic Achterberg'), 'annual', 20, 8, 'Approved', 'Overseas trip');
  addLeave(P('Carys Bevanne'), 'annual', 16, 3, 'Approved', 'Long weekend away');
  addLeave(P('Freya Lindqvist'), 'study', 9, 2, 'Approved', 'Course exams');
  addLeave(P('Bodhi Larkin'), 'annual', 14, 4, 'Pending', 'Camping trip with family', addD(T, -2));
  addLeave(P('Stefan Ilich'), 'personal', 5, 1, 'Pending', 'Specialist appointment', addD(T, -1));
  addLeave(P('Tobias Renn'), 'annual', 18, 5, 'Pending', 'Visiting relatives', addD(T, -1));
  addLeave(P('Maya Okonjo'), 'family', 7, 2, 'Pending', 'Helping my sister move', addD(T, -3));
  addLeave(P('Kiran Dasse'), 'study', 25, 2, 'Declined', 'Certification workshop', addD(T, -6));
  addLeave(P('Amara Nwosu'), 'annual', 32, 3, 'Approved', 'Trip interstate', addD(T, -8));

  /* ---------- hiring ---------- */
  const jobs = [
    { id: 1, title: 'Senior Product Designer', dept: 'Design', loc: LOCS.M, type: 'Full-time', band: [115000, 135000], owner: 20, opened: addD(T, -34), status: 'Open', about: 'Lead the design of our next modular shelving and storage range, from first sketch to factory sample.', needs: ['Five years or more in furniture or product design', 'Confident with CAD and hand sketching', 'Has taken products into production'] },
    { id: 2, title: 'Warehouse Associate', dept: 'Operations', loc: LOCS.G, type: 'Full-time', band: [60000, 66000], owner: 32, opened: addD(T, -21), status: 'Open', about: 'Pick, pack and care for furniture orders at our Geelong warehouse.', needs: ['Comfortable with physical work', 'Forklift licence is a plus', 'Good eye for detail'] },
    { id: 3, title: 'Customer Care Specialist', dept: 'Customer Care', loc: LOCS.M, type: 'Full-time', band: [64000, 72000], owner: 43, opened: addD(T, -16), status: 'Open', about: 'Help customers with orders, deliveries and repairs by phone, email and chat.', needs: ['Two years in a customer role', 'Clear, friendly writing', 'Calm when things go wrong'] },
    { id: 4, title: 'Performance Marketing Lead', dept: 'Marketing', loc: LOCS.M, type: 'Full-time', band: [105000, 120000], owner: 16, opened: addD(T, -27), status: 'Open', about: 'Own our paid search and social campaigns across Australia.', needs: ['Four years running paid campaigns', 'Strong with numbers', 'Retail experience is a plus'] },
    { id: 5, title: 'Showroom Consultant', dept: 'Sales', loc: LOCS.B, type: 'Part-time', band: [48000, 54000], owner: 10, opened: addD(T, -9), status: 'Open', about: 'Welcome visitors to our Brisbane showroom and help them plan their rooms.', needs: ['Retail or interiors experience', 'Weekend availability'] },
    { id: 6, title: 'Front-end Engineer', dept: 'Technology', loc: LOCS.M, type: 'Full-time', band: [110000, 125000], owner: 26, opened: addD(T, -68), status: 'Closed', about: 'Build the online store our customers use every day.', needs: ['Strong JavaScript', 'Care for accessibility'] }];
  const CR = `Lucia Ferrante|1|Interview|9|4|128000|Careers page
Ansel Whitmore|1|Offer|11|5|132000|Referral
Noor Bakshi|1|Screening|7|4|120000|Job board
Mateus Farrow|1|New|6|0|125000|Careers page
Signe Halvard|1|New|8|0|130000|Job board
Greta Osei-Lyle|1|Rejected|3|2|115000|Job board
Jarrah Coombes|2|Interview|3|4|63000|Careers page
Milo Trevanion|2|Screening|2|3|61000|Job board
Aroha Tamihana-Lee|2|Offer|5|5|65000|Referral
Dante Rossiter|2|New|1|0|60000|Job board
Ewan Birchall|2|New|4|0|62000|Careers page
Keira Stanhope|3|Interview|4|4|69000|Job board
Vikram Selwood|3|Screening|3|3|67000|Careers page
Odette Marchetti|3|New|2|0|66000|Job board
Beau Lathlean|3|New|5|0|70000|Referral
Renata Kowal|3|Screening|6|4|71000|Careers page
Felix Adeyemi-Ross|4|Interview|7|5|116000|Referral
Harriet Dunmore|4|Screening|5|3|110000|Job board
Tarek Mansell|4|New|4|0|108000|Careers page
Clementine Yardley|4|Rejected|2|2|105000|Job board
Jasper Quillan|5|New|3|0|50000|Careers page
Mina Castellane|5|Screening|4|4|52000|Job board
Zara Whitlock|6|Hired|6|5|116000|Referral`.split('\n');
  const EDU = ['Bachelor of Design', 'Diploma of Logistics', 'Bachelor of Business', 'Certificate IV in Customer Engagement', 'Bachelor of Communication', 'Bachelor of Interior Design', 'Bachelor of Computer Science'];
  const JOBEDU = { 1: 0, 2: 1, 3: 3, 4: 4, 5: 5, 6: 6 };
  const PAST = { 1: ['Product Designer', 'Junior Designer'], 2: ['Warehouse Assistant', 'Store Assistant'], 3: ['Support Agent', 'Retail Assistant'], 4: ['Digital Marketing Manager', 'Campaign Coordinator'], 5: ['Retail Consultant', 'Sales Assistant'], 6: ['Front-end Developer', 'Web Developer'] };
  const SK = { 1: ['CAD modelling', 'Hand sketching', 'Prototyping', 'Materials', 'Supplier liaison'], 2: ['Pick and pack', 'Stock control', 'Forklift', 'Workplace safety'], 3: ['Phone support', 'Live chat', 'Complaint handling', 'Order systems'], 4: ['Paid search', 'Paid social', 'Budgeting', 'Reporting', 'Testing'], 5: ['Room planning', 'Point of sale', 'Visual display'], 6: ['JavaScript', 'Accessibility', 'Design systems', 'Testing'] };
  const COS = ['Marlock & Pine', 'Tillery Home', 'Northbank Supply', 'Cobalt Lane', 'Ferrow Studio', 'Quayside Living', 'Bright Acre'];
  const candidates = CR.map((r, i) => {
    const [name, job, stage, exp, rating, ask, source] = r.split('|'), j = +job, applied = j === 6 ? addD(T, -52) : addD(jobs[j - 1].opened, 2 + Math.floor(rnd(name) * (dayDiff(jobs[j - 1].opened, T) - 3)));
    const yr = +T.slice(0, 4), e = +exp, mid = Math.max(1, Math.round(e / 2));
    return { id: i + 1, name, job: j, stage, exp: e, rating: +rating, ask: +ask, source, applied, email: name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.') + '@example.com', phone: phoneFor(name), city: jobs[j - 1].loc.includes('Geelong') ? 'Geelong VIC' : jobs[j - 1].loc.includes('Bris') ? 'Brisbane QLD' : 'Melbourne VIC',
      skills: SK[j], edu: { what: EDU[JOBEDU[j]], where: pick(['Yarra Vale Institute', 'Bellarine College', 'Eastmoor University'], name), year: yr - e - 1 },
      past: [{ title: PAST[j][0], co: pick(COS, name + 1), from: yr - mid, to: 'Now' }].concat(e > 1 ? [{ title: PAST[j][1], co: pick(COS, name + 7), from: yr - e, to: yr - mid }] : []),
      notes: rating > 3 ? [{ who: jobs[j - 1].owner, when: addD(applied, 2) > T ? T : addD(applied, 2), text: pick(['Strong first call. Clear about why this role fits.', 'Great examples of past work. Worth meeting the team.', 'Warm, organised and well prepared.'], name) }] : [], interviews: [] };
  });
  const C = n => candidates.find(c => c.name === n);
  C('Lucia Ferrante').interviews.push({ date: nextWork(addD(T, 1)), time: '10:30', who: 20, kind: 'Portfolio review' });
  C('Jarrah Coombes').interviews.push({ date: T, time: '14:00', who: 32, kind: 'Site visit' });
  C('Keira Stanhope').interviews.push({ date: nextWork(addD(T, 1)), time: '13:00', who: 43, kind: 'Video call' });
  C('Felix Adeyemi-Ross').interviews.push({ date: nextWork(addD(T, 4)), time: '11:00', who: 16, kind: 'Panel interview' });

  /* ---------- performance ---------- */
  const m = +T.slice(5, 7), y = +T.slice(0, 4), h2 = m > 6;
  const cycles = [
    { id: 1, name: h2 ? `Second half ${y}` : `First half ${y}`, from: h2 ? `${y}-07-01` : `${y}-01-01`, to: h2 ? `${y}-12-31` : `${y}-06-30`, due: nextWork(addD(T, 13)), status: 'Open' },
    { id: 2, name: h2 ? `First half ${y}` : `Second half ${y - 1}`, from: h2 ? `${y}-01-01` : `${y - 1}-07-01`, to: h2 ? `${y}-06-30` : `${y - 1}-12-31`, due: h2 ? `${y}-07-18` : `${y}-01-19`, status: 'Closed' }];
  const COMP = ['Quality of work', 'Teamwork', 'Ownership', 'Communication', 'Growth'];
  const WINS = ['Finished the main project on time and helped two teammates with theirs.', 'Cut the time our weekly routine takes and wrote the steps down for everyone.', 'Took on extra work during our busiest month and kept quality high.', 'Built a better way to track requests, so fewer things get missed.'];
  const IMPR = ['Ask for help earlier when a deadline looks tight.', 'Share progress more often with other teams.', 'Set aside time each week for learning.', 'Hand over more of the routine work.'];
  const COMM = ['A steady half with clear results. The team relies on this work and it shows.', 'Real progress since the last review. Next step is to lead a small project.', 'Consistent and thoughtful. Keep sharing what works with others.', 'Good results under pressure. Let us plan the busy weeks earlier next time.'];
  const mkRev = (p, c, i) => {
    const r = { id: c.id * 100 + i, cycle: c.id, emp: p.id, by: p.mgr, status: 'Completed', self: null, scores: null, comment: '', overall: 0 }, k = p.name + c.id;
    const q = rnd(k + 'st'); if (c.id === 1) r.status = q < .22 ? 'Self review' : q < .55 ? 'Manager review' : 'Completed';
    if (p.name === 'Amara Nwosu' && c.id === 1) r.status = 'Self review';
    if (['Stefan Ilich', 'Marisol Quint', 'Jonah Petrakis'].includes(p.name) && c.id === 1) r.status = 'Manager review';
    if (r.status !== 'Self review') r.self = { wins: pick(WINS, k), improve: pick(IMPR, k), rating: 3 + Math.floor(rnd(k + 'sr') * 2.4) };
    if (r.status === 'Completed') { r.scores = Object.fromEntries(COMP.map(x => [x, Math.min(5, 2 + Math.floor(Math.pow(rnd(k + x), .7) * 3.6))])); r.overall = avg(Object.values(r.scores)); r.comment = pick(COMM, k); }
    return r;
  };
  const avg = a => Math.round(a.reduce((s, x) => s + x, 0) / a.length * 10) / 10;
  const reviews = cycles.flatMap(c => people.filter(p => p.mgr && p.start < addD(c.to, -100) && p.start < addD(T, -90)).map((p, i) => mkRev(p, c, i + 1)));
  const GT = {
    People: ['Fill every open role within 45 days', 'Refresh the staff handbook'], Finance: ['Close the books within five working days', 'Move all supplier bills online'],
    Sales: ['Win 12 new trade partners', 'Lift repeat orders by 10%'], Marketing: ['Grow newsletter readers to 40,000', 'Launch the autumn lookbook'],
    Design: ['Ship the Alcove shelving range', 'Cut sample costs by 15%'], Technology: ['Bring store page load under two seconds', 'Move old servers to the new platform'],
    Operations: ['Keep picking accuracy above 99.5%', 'Reduce damaged deliveries by 20%'], 'Customer Care': ['Answer 90% of chats within two minutes', 'Write 30 new help articles'], Leadership: ['Open the Brisbane showroom extension']
  };
  const goals = []; people.forEach(p => { GT[p.dept].forEach((g, k) => { if (k && rnd(p.name + 'g') < .45 && p.name !== 'Amara Nwosu') return; const pr = Math.round(rnd(p.name + g) * 18) * 5 + 10; goals.push({ id: goals.length + 1, emp: p.id, title: g, progress: Math.min(100, pr), due: monthEnd(addM(THIS_M, 1 + Math.floor(rnd(g + p.name + 'd') * 4))) }); }); });

  /* ---------- onboarding and leaving ---------- */
  const ONB = [['Send welcome email and first-day details', 'People'], ['Signed contract on file', 'People'], ['Set up laptop and accounts', 'Technology'], ['Add bank and super details', 'Finance'], ['Office tour and team lunch', 'Manager'], ['Workplace safety course', 'Employee'], ['Agree goals for the first 90 days', 'Manager'], ['30-day check-in', 'People']];
  const OFF = [['Confirm last day in writing', 'People'], ['Plan the handover', 'Manager'], ['Exit interview', 'People'], ['Collect laptop and access card', 'Technology'], ['Close accounts', 'Technology'], ['Final pay and unused leave', 'Finance']];
  const mk = (emp, kind, date, done) => ({ emp, kind, date, tasks: (kind === 'join' ? ONB : OFF).map(([t, o], i) => ({ t, o, done: i < done })) });
  const journeys = [mk(49, 'join', soon.start, 2), mk(P('Hugo Blanchet').id, 'join', P('Hugo Blanchet').start, 5), mk(P('Poppy Ellerie').id, 'join', P('Poppy Ellerie').start, 7), mk(P('Owen Cartlidge').id, 'leave', P('Owen Cartlidge').leaving.last, 2)];

  /* ---------- documents ---------- */
  const policies = [
    ['Employee handbook', 'Everything you need to know about working at Alderwyn: hours, pay, leave, benefits and how we treat each other.', -120, 46],
    ['Leave policy', 'How to ask for leave, how much you have, and how carry-over works. Ask at least two weeks ahead for breaks longer than three days.', -96, 47],
    ['Working from home', 'Office teams may work from home up to two days a week. Agree your days with your manager and keep your calendar up to date.', -75, 44],
    ['Health and safety', 'Report hazards straight away. Lift with help, wear the right gear in the warehouse, and know your nearest exit.', -210, 48],
    ['Code of conduct', 'Be fair, be honest and be kind. This policy explains what we expect and how to raise a concern in private.', -300, 48],
    ['Travel and expenses', 'Book through the travel desk where you can. Claim within 30 days and attach a receipt for anything over $50.', -44, 39],
    ['Data and privacy', 'Keep customer and staff details safe. Share them only with people who need them for their work.', -20, 31]].map((d, i) => ({ id: i + 1, name: d[0], body: d[1], updated: addD(T, d[2]), ack: people.map(p => p.id).sort((a, b) => rnd(d[0] + a) - rnd(d[0] + b)).slice(0, d[3]) }));
  policies.find(p => p.name === 'Data and privacy').ack = policies.find(p => p.name === 'Data and privacy').ack.filter(i => i !== 36);
  const files = []; const addF = (emp, name, kind, added, exp) => files.push({ id: files.length + 1, emp, name, kind, added, exp: exp || null });
  people.concat(soon).forEach(p => { addF(p.id, 'Employment contract', 'Contract', addD(p.start < T ? p.start : T, -7), p.type === 'Contract' ? addD(T, p.name === 'Mitchell Strand' ? 24 : 96) : null); if (p.status === 'Active') { addF(p.id, 'Identity check', 'Identity', p.start); addF(p.id, 'Super choice form', 'Payroll', p.start); } });
  addF(P('Stefan Ilich').id, 'Forklift licence', 'Licence', addD(T, -700), addD(T, 18)); addF(P('Marisol Quint').id, 'First aid certificate', 'Certificate', addD(T, -1080), addD(T, 9));
  addF(P('Joel Pemberley').id, 'Driver licence', 'Licence', addD(T, -900), addD(T, 41)); addF(P('Tui Paratene').id, 'Driver licence', 'Licence', addD(T, -300), addD(T, 610));
  addF(P('Rowan Tegg').id, 'First aid certificate', 'Certificate', addD(T, -1100), addD(T, -4)); addF(P('Yusuf Demirel').id, 'Forklift licence', 'Licence', addD(T, -200), addD(T, 890));

  /* ---------- expenses ---------- */
  const expenses = `Lachlan Moorfield|Client lunch, Brisbane|Meals|118.4|-3|Pending
Joel Pemberley|Fuel, Geelong to Ballarat|Travel|96.75|-2|Pending
Nadia Rahimi|Return flights to Sydney|Travel|412|-5|Pending
Amara Nwosu|Label printer rolls|Supplies|64.9|-6|Approved
Maya Okonjo|Stock photo pack|Software|149|-8|Approved
Freya Lindqvist|Trade fair stand materials|Events|538.2|-9|Approved
Kenji Aramaki|Timber samples|Supplies|227.5|-12|Approved
Tui Paratene|Parking and tolls|Travel|38.6|-1|Pending
Sunita Varghese|Careers fair booth|Events|690|-24|Paid
Camila Duarte|Hotel, two nights|Travel|486|-33|Paid
Tobias Renn|Network cables|Supplies|83.3|-39|Paid
Beatrix Holm|Design conference ticket|Training|720|-47|Paid
Owen Cartlidge|Team dinner|Meals|264|-15|Declined
Amara Nwosu|Safety boots|Supplies|139.95|-52|Paid`.split('\n').map((r, i) => { const [n, what, cat, amt, off, status] = r.split('|'); return { id: i + 1, emp: P(n).id, what, cat, amount: +amt, date: addD(T, +off), status, receipt: true }; });

  /* ---------- training ---------- */
  const courses = [['Workplace safety', 'Required', 1.5, 12], ['Privacy and data basics', 'Required', 1, 12], ['Respect at work', 'Required', 1, 24], ['First-time manager', 'Leadership', 6, 0], ['Giving useful feedback', 'Leadership', 2, 0], ['Forklift refresher', 'Operations', 4, 24], ['Spreadsheets that make sense', 'Skills', 3, 0], ['Writing for customers', 'Skills', 2, 0]].map((c, i) => ({ id: i + 1, name: c[0], cat: c[1], hours: c[2], valid: c[3] }));
  const enrol = []; people.forEach(p => courses.forEach(c => {
    const k = rnd(p.name + c.name), ok = c.cat === 'Required' ? true : c.cat === 'Leadership' ? k < .22 : c.cat === 'Operations' ? p.dept === 'Operations' && k < .5 : k < .25; if (!ok) return;
    const z = rnd(c.name + p.name + 'z'); let prog = c.cat === 'Required' ? (z < .84 ? 100 : z < .93 ? 50 : 0) : (z < .5 ? 100 : z < .85 ? 40 + Math.floor(z * 40) : 0);
    if (p.name === 'Amara Nwosu' && c.id === 2) prog = 50;
    const done = prog === 100 ? addD(T, -Math.floor(rnd(p.name + c.name + 'd') * 300) - 5) : null;
    enrol.push({ emp: p.id, course: c.id, progress: prog, done: done && done < p.start ? addD(p.start, 3) <= T ? addD(p.start, 3) : T : done, due: prog < 100 ? addD(T, 6 + Math.floor(z * 30)) : null });
  }));

  /* ---------- assets ---------- */
  const assets = []; const addA = (kind, model, emp, status, value) => assets.push({ id: assets.length + 1, tag: `ALD-${2001 + assets.length}`, kind, model, emp, status, since: emp ? (people.find(p => p.id === emp).start > addD(T, -700) ? people.find(p => p.id === emp).start : addD(T, -Math.floor(rnd(model + emp) * 600) - 20)) : null, value });
  people.forEach(p => { if (p.dept === 'Operations' && !['Rowan Tegg', 'Amara Nwosu', 'Linh Doanh'].includes(p.name)) addA('Scanner', 'Handheld scanner S2', p.id, 'In use', 690); else addA('Laptop', p.dept === 'Design' || p.dept === 'Technology' ? 'Studio laptop 16-inch' : 'Office laptop 14-inch', p.id, 'In use', p.dept === 'Design' || p.dept === 'Technology' ? 3450 : 1890); if (p.dept === 'Sales' || p.title.includes('Driver') || p.title.includes('Head') || p.title.includes('Manager')) addA('Phone', 'Work phone', p.id, 'In use', 980); });
  addA('Laptop', 'Office laptop 14-inch', null, 'Available', 1890); addA('Laptop', 'Office laptop 14-inch', null, 'Available', 1890); addA('Laptop', 'Studio laptop 16-inch', null, 'Available', 3450); addA('Phone', 'Work phone', null, 'Available', 980); addA('Scanner', 'Handheld scanner S2', null, 'In repair', 690); addA('Laptop', 'Office laptop 14-inch', null, 'In repair', 1890);

  /* ---------- news ---------- */
  const news = [
    { id: 1, by: 1, when: T, title: 'The Alcove range is ready for the showroom', body: 'After eight months of sketches, samples and sore thumbs, our new shelving range goes on display next month. Thank you to Design and Operations for getting it there.', tag: 'Company', likes: 27, pin: true },
    { id: 2, by: 2, when: addD(T, -2), title: `Reviews for ${cycles[0].name.toLowerCase()} are open`, body: 'Please finish your self review first. Managers will then have a week to add their part. It should take about 20 minutes.', tag: 'People', likes: 14 },
    { id: 3, by: 32, when: addD(T, -5), title: 'New loading bay hours in Geelong', body: 'From Monday the loading bay opens at 6:00 am. Early shift, please check the roster for your updated start time.', tag: 'Operations', likes: 9 },
    { id: 4, by: 26, when: addD(T, -9), title: 'Two-step sign-in for everyone', body: 'We are turning on two-step sign-in for all staff accounts. Tobias will visit each team to help you set it up.', tag: 'Technology', likes: 11 }];

  const holidays = HOLS.map((h, i) => ({ ...h, id: i + 1 }));
  const audit = []; people.forEach(p => { p.history.slice(0, -1).forEach(h => audit.push({ emp: p.id, when: h.from, who: 6, what: `Salary changed to $${h.amount.toLocaleString('en-AU')}` })); audit.push({ emp: p.id, when: p.start, who: 2, what: 'Profile created' }); });
  return { people: people.concat(soon, former), leaveTypes, leave, jobs, candidates, cycles, COMP, reviews, goals, journeys, ONB, OFF, policies, files, expenses, courses, enrol, assets, news, holidays, audit, runs: [], clock: {}, roster: {}, published: {}, adjustments: [], liked: {}, read: {},
    org: { name: 'Alderwyn', legal: 'Alderwyn Furniture & Home Pty Ltd', address: '18 Juniper Lane, Melbourne VIC', email: 'people@alderwyn.example', phone: '(03) 5550 0140', payday: 'Last working day of the month', superRate: 12, start: '09:00', finish: '17:00', grace: 10, wfh: 2, approve: true, carry: true, remind: true } };
}
db = buildDb();

/* ---------- lookups ---------- */
const emp = id => db.people.find(p => p.id === +id);
const active = () => db.people.filter(p => p.status === 'Active');
const reports = id => active().filter(p => p.mgr === id);
const ltype = id => db.leaveTypes.find(t => t.id === id);
const job = id => db.jobs.find(j => j.id === +id);
const leaveOn = (id, d) => db.leave.find(l => l.emp === id && l.status === 'Approved' && l.from <= d && l.to >= d);
function balance(id, type) {
  const t = ltype(type), p = emp(id), total = t.days + (db.org.carry ? Math.min(p.carry, t.carry) : 0);
  const sum = s => db.leave.filter(l => l.emp === id && l.type === type && l.status === s && l.from > addD(T, -365)).reduce((a, l) => a + l.days, 0);
  const used = sum('Approved'), pending = sum('Pending'); return { total, used, pending, left: total - used };
}

/* ---------- roster and attendance ---------- */
const SHIFTS = { E: { name: 'Early', s: 360, e: 840 }, D: { name: 'Day', s: 480, e: 960 }, M: { name: 'Mid', s: 540, e: 1020 }, O: { name: 'Off', s: 0, e: 0 } };
const rostered = p => p.status === 'Active' && ((p.dept === 'Operations' && p.id !== 32) || (p.dept === 'Customer Care' && p.id !== 43));
function week(mon) {
  if (!db.roster[mon]) {
    const w = db.roster[mon] = {}, k = Math.floor(dayDiff('2024-01-01', mon) / 7);
    db.people.filter(rostered).forEach((p, i) => { const opts = p.dept === 'Operations' ? ['E', 'D', 'E', 'D', 'M'] : ['D', 'M', 'M']; const s = p.id === 36 ? 'M' : opts[(i + k) % opts.length]; w[p.id] = [s, s, s, s, s, 'O']; });
    if (mon <= mondayOf(T)) db.published[mon] = true;
  }
  db.people.filter(rostered).forEach(p => { if (!db.roster[mon][p.id]) db.roster[mon][p.id] = ['D', 'D', 'D', 'D', 'D', 'O']; });
  return db.roster[mon];
}
const attCache = new Map();
/* one person, one day: P present, L late, R home, A absent, V leave, H holiday, W weekend, N not in yet, '' none */
function att(p, d) {
  const o = db.clock[p.id + d]; if (o) return o;
  if (p.status === 'Starting soon' || d < p.start || (p.end && d > p.end)) return { s: '' };
  if (dow(d) % 6 === 0) return { s: 'W' };
  const hol = isHol(d); if (hol) return { s: 'H', note: hol.name };
  const lv = leaveOn(p.id, d); if (lv) return { s: 'V', note: ltype(lv.type).name };
  if (d > T) return { s: '' };
  const key = p.id + d; let r = attCache.get(key); if (r) return r;
  const a = rnd(key + 'a'), ros = rostered(p); let start = 540, len = 480;
  if (ros) { const s = SHIFTS[week(mondayOf(d))[p.id][dow(d) - 1]]; if (s.name !== 'Off') { start = s.s; } }
  if (p.type === 'Part-time') len = 330;
  const today = d === T; let s = a < .008 && !/Head|Director|Manager/.test(p.title) ? 'A' : a < .075 ? 'L' : 'P';
  if (s === 'P' && !ros && rnd(key + 'r') < .24) s = 'R';
  if (today && p.id === 36) return { s: 'N' };
  if (today && [1, 2, 32].includes(p.id)) s = 'P';
  if (s === 'A') r = { s, hours: 0, ot: 0 };
  else {
    const inn = Math.round(s === 'L' ? start + 13 + rnd(key + 'i') * 22 : start - 14 + rnd(key + 'i') * 18);
    const extra = rnd(key + 'x') < .18 ? 45 + Math.round(rnd(key + 'y') * 90) : Math.round(rnd(key + 'y') * 12);
    const out = start + len + extra; r = { s, in: inn, out: today ? null : out, hours: today ? null : Math.round((out - inn - 30) / 6) / 10, ot: today ? 0 : extra >= 45 ? Math.round(extra / 15) / 4 : 0 };
  }
  attCache.set(key, r); return r;
}
const ATT = { P: 'On site', L: 'Late', R: 'Working from home', A: 'Absent', V: 'On leave', H: 'Holiday', W: 'Weekend', N: 'Not in yet', '': '' };
const daysOf = ym => { const out = []; for (let d = ym + '-01'; d <= monthEnd(ym); d = addD(d, 1)) out.push(d); return out; };

/* ---------- payroll (Australian resident rates, simplified) ---------- */
const salaryAt = (p, d) => (p.history.find(h => h.from <= d) || p.history[p.history.length - 1]).amount;
function taxYear(g) { const b = [[18200, 0], [45000, .15], [135000, .30], [190000, .37], [Infinity, .45]]; let t = 0, prev = 0; for (const [cap, r] of b) { if (g > prev) t += (Math.min(g, cap) - prev) * r; prev = cap; } return t; }
const r2 = n => Math.round(n * 100) / 100;
function slip(p, ym) {
  const days = daysOf(ym), end = days[days.length - 1], annual = salaryAt(p, end), wd = days.filter(d => dow(d) % 6).length;
  const inJob = days.filter(d => dow(d) % 6 && d >= p.start && !(p.end && d > p.end)).length, base = r2(annual / 12 * inJob / wd);
  const lines = [{ k: 'Base salary', v: base }];
  if (rostered(p)) { const ot = r2(days.filter(d => d <= T).reduce((s, d) => s + (att(p, d).ot || 0), 0)); if (ot) lines.push({ k: `Overtime (${ot} hours)`, v: r2(ot * annual / 1976 * 1.5) }); }
  if (p.dept === 'Sales') lines.push({ k: 'Commission', v: r2(annual / 12 * (.03 + rnd(p.id + ym) * .06)) });
  db.adjustments.filter(a => a.emp === p.id && a.month === ym).forEach(a => lines.push({ k: a.label, v: a.amount }));
  const unpaid = days.filter(d => { const l = isWork(d) && leaveOn(p.id, d); return l && !ltype(l.type).paid; }).length;
  if (unpaid) lines.push({ k: `Unpaid leave (${unpaid} days)`, v: -r2(annual / 12 / wd * unpaid) });
  const gross = r2(lines.reduce((s, l) => s + l.v, 0)), tax = Math.round(taxYear(Math.max(0, gross) * 12) / 12), med = Math.round(Math.max(0, gross) * .02);
  const claims = db.expenses.filter(x => x.emp === p.id && (x.status === 'Approved' || x.paidIn === ym)), exp = ym === draftMonth() ? r2(claims.reduce((s, x) => s + x.amount, 0)) : 0;
  return { emp: p.id, lines, gross, tax, med, exp, claims: ym === draftMonth() ? claims.map(c => c.id) : [], net: r2(gross - tax - med + exp), super: r2(Math.max(0, base) * db.org.superRate / 100) };
}
const draftMonth = () => { const paid = db.runs.filter(r => r.status === 'Paid').map(r => r.month).sort(); return paid.length ? addM(paid[paid.length - 1], 1) : THIS_M; };
const inRun = ym => db.people.filter(p => p.status !== 'Starting soon' && p.start <= monthEnd(ym) && (!p.end || p.end >= ym + '-01'));
const makeRun = (ym, status) => ({ id: ym, month: ym, status, payday: prevWork(monthEnd(ym)), slips: inRun(ym).map(p => slip(p, ym)) });
for (let k = 6; k >= 1; k--) { const ym = addM(THIS_M, -k); const r = makeRun(ym, 'Paid'); r.slips.forEach(s => { s.net = r2(s.net - s.exp); s.exp = 0; s.claims = []; }); db.runs.push(r); }
db.runs.push(makeRun(THIS_M, 'Draft'));
const runSum = (r, k) => r.slips.reduce((s, x) => s + x[k], 0);
