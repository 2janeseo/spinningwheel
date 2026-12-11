{
/* ===== data (from Figma E, 1000px image space, centre 500/500, angles in deg, 0 = 3 o'clock, clockwise) ===== */
const RINGS = [
  {k:'who', lab:'WHO', col:'#FEFEA6', hole:-129.7, hs:12, band:[266,332], tab:-122.1, cells:[[-160.1,'대학원생이'],[-130.1,'홍익대 시디과 학생이'],[-100.1,'자취생이'],[-70.1,'이어폰 낀 아저씨가'],[-40.1,'버스킹 뮤지션이'],[-10.1,'직장인이'],[19.9,'고등학생이'],[49.9,'과잠 입은 신입생이'],[79.9,'외국인 관광객이'],[109.9,'통학생이'],[139.9,'취준생이'],[169.9,'재수생이']]},
  {k:'why', lab:'BEFORE', col:'#F6D7A7', hole:-74.3, hs:16, band:[208,234], tab:-135.3, cells:[[-164.6,'친구를 기다리다'],[-134.6,'계단으로 뛰어 내려가서'],[-104.6,'평소처럼 나와서'],[-74.6,'늦잠을 자서'],[-44.6,'알람보다 먼저 일어나서'],[-14.6,'우산을 챙기느라'],[15.4,'옷을 다시 갈아입느라'],[45.4,'아침을 먹고 나와서'],[75.4,'엘리베이터가 고장나서'],[105.4,'지갑을 두고 나와서'],[135.4,'휴대폰 가지러 되돌아가서'],[165.4,'편의점에 들렀다가']]},
  {k:'ride', lab:'RIDE', col:'#E3F28A', hole:-59.5, hs:16, band:[180,206], tab:-148.5, cells:[[-179,'친구 차로 역까지 가서'],[-149,'따릉이로 역까지 가서'],[-119,'킥보드로 역까지 가서'],[-89,'신분당선을 타고'],[-59,'경의중앙선을 타고'],[-29,'2호선을 타고'],[1,'공항철도를 타고'],[31,'6호선을 타고'],[61,'시내버스를 타고'],[91,'마을버스를 타고'],[121,'택시로 역까지 가서'],[151,'운전해서 역까지 가서']]},
  {k:'transfer', lab:'TRANSFER', col:'#FFB9A3', hole:151.1, hs:20, band:[153,178], tab:109.1, cells:[[-177.2,'을지로3가에서 갈아타고'],[-147.2,'공덕에서 갈아타고'],[-117.2,'반대로 탔다가 갈아타고'],[-87.2,'환승 없이 곧장'],[-57.2,'신촌에서 갈아타고'],[-27.2,'급행으로 갈아타고'],[2.8,'종로3가에서 갈아타고'],[32.8,'잘못 내려서 다시 타고'],[62.8,'버스로 갈아타고'],[92.8,'충무로에서 갈아타고'],[122.8,'왕십리에서 갈아타고'],[152.8,'홍대입구에서 갈아타고']]},
  {k:'timing', lab:'TIMING', col:'#A9E3D3', hole:108.1, hs:20, band:[127,151], tab:122.3, cells:[[-144.2,'문 닫히기 직전 올라타고'],[-108.2,'눈앞에서 놓치고'],[-72.2,'정류장을 잘못 내려서'],[-36.2,'내릴 역을 깜빡하고'],[-0.2,'신호를 한 번에 건너고'],[35.8,'한 정거장 지나쳐서'],[71.8,'엘리베이터를 놓치고'],[107.8,'버스를 놓치고'],[143.8,'딱 맞춰 도착해서'],[179.8,'1분 일찍 도착해서']]},
  {k:'doing', lab:'DOING', col:'#FFC6DD', hole:84.1, hs:18, band:[100,125], tab:135.5, cells:[[-141.1,'노래를 흥얼거리며'],[-96.1,'뛰어가면서'],[-51.1,'휴대폰만 보며'],[-6.1,'길을 물어보며'],[38.9,'친구와 통화하며'],[83.9,'이어폰을 빼고'],[128.9,'출구 앞에 서서'],[173.9,'두리번거리며']]},
  {k:'whom', lab:'WHOM', col:'#C9C2F0', hole:60.1, hs:16, band:[74,98], tab:148.7, cells:[[-168.1,'동아리 선배와'],[-123.1,'옆집 이웃과'],[-78.1,'알바 동료와'],[-33.1,'과 후배와'],[11.9,'학원 선생님과'],[56.9,'동창과'],[101.9,'교수님과'],[146.9,'같은 과 친구와']]}
];
// hands: base tip angle in the exported image, hub radius
const HANDS = { date:{base:2.7, len:287}, time:{base:39.25, len:334} };
const TAB_R = [355, 425];
const RC = 333, RO = 360; // cover radius, time-ring outer radius
// vehicles: angle of each one in Figma (deg); the exported image has one vehicle at the top (-90°)
const TRAINS = [-82.3,-37.3,7.7,52.7,97.7,142.7,-172.3,-127.3];
const BUSES  = [-104.9,-14.9,75.1,165.1];
const TRAIN_SPEED = 360 / 34;   // deg per second, clockwise, on the time ring
const BUS_SPEED   = -360 / 46;  // opposite direction, on the cover
const ORDER = [['who','when','why','ride'],['transfer','timing','doing','whom']];

/* ===== state ===== */
const stage = document.getElementById('stage');
const el = {}; stage.querySelectorAll('.L').forEach(i => el[i.dataset.k] = i);
const th = {}; Object.keys(el).forEach(k => th[k] = 0);
const norm = a => ((a % 360) + 540) % 360 - 180;
const tabs = {}; stage.querySelectorAll('.T').forEach(i => tabs[i.dataset.t] = i);
const set = k => { const t = `rotate(${th[k]}deg)`; el[k].style.transform = t; if (tabs[k]) tabs[k].style.transform = t; };
const ring = k => RINGS.find(r => r.k === k);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let touched = false; // cards stay empty until the first turn
const mkFleet = (id, src, list, flip) => list.map(a => { const i = document.createElement('img'); i.src = src; i.alt = ''; document.getElementById(id).appendChild(i); return {i, a: a + 90, flip}; });
const fleet = [...mkFleet('trains', 'assets/train.webp', TRAINS, false), ...mkFleet('buses', 'assets/bus.webp', BUSES, true)];

// holes are cut in the cover, so they move with th.cover
const nearest = (r, t, cov = th.cover) => { let b = 0, bd = 1e9; r.cells.forEach((c, i) => { const d = Math.abs(norm(c[0] + t - r.hole - cov)); if (d < bd) { bd = d; b = i; } }); return b; };
const snapRing = (k, t, cov = th.cover) => { const r = ring(k); const i = nearest(r, t, cov); return t + norm(r.hole + cov - (r.cells[i][0] + t)); };

// date: Jan at -90°, 30° per month. time: 00h at -90°, 15° per hour, 1 minute = 0.25°
const handAngle = k => HANDS[k].base + th[k];
// the date stops (buses) are printed on the cover, the hour stops (trains) on the time ring,
// so the reading = hand angle relative to the layer it points at
const REF = {date:'cover', time:'timering'};
const monthOf = () => ((Math.round((handAngle('date') - th.cover + 90) / 30) % 12) + 12) % 12;
const minuteOf = () => ((Math.round((handAngle('time') - th.timering + 90) * 4) % 1440) + 1440) % 1440;
const snapHand = (k, t) => {
  const ref = th[REF[k]]; const a = HANDS[k].base + t - ref + 90; const step = k === 'date' ? 30 : 0.25;
  return Math.round(a / step) * step - 90 - HANDS[k].base + ref;
};
// cover stops so the date hand sits on a bus stop
const snapCover = t => { const a = handAngle('date') + 90; return a - Math.round((a - t) / 30) * 30; };
const pad = n => String(n).padStart(2, '0');

/* ===== panel ===== */
const icon = '<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.6-3.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M13.6 1.6v3.6H10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SLOTS = Object.fromEntries(RINGS.map(r => [r.k, {lab:r.lab, col:r.col, words:r.cells.map(c => c[1])}]));
SLOTS.when = {lab:'WHEN', col:'#FFFFFF', words:['12월 23:59에']};

// fixed width per card = its longest possible keyword (layout never shifts); rows share the leftover space in proportion
const meas = document.createElement('span');
meas.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:700 12px "IBM Plex Sans KR",sans-serif';
document.body.appendChild(meas);
const widthOf = words => Math.ceil(Math.max(...words.map(w => { meas.textContent = w; return meas.getBoundingClientRect().width; }))) + 20;

const buildRow = (id, keys, tail) => {
  document.getElementById(id).innerHTML = keys.map(k => {
    const s = SLOTS[k];
    return `<div class="slot" data-slot="${k}"><div class="slot-head"><small>${s.lab}</small><button class="spin" type="button" data-k="${k}" aria-label="${s.lab} 돌리기">${icon}</button></div><div class="card" id="c-${k}" style="background:${s.col}"></div></div>`;
  }).join('') + (tail ? '<span class="end">마주쳤다.</span>' : '');
};
buildRow('row1', ORDER[0], false); buildRow('row2', ORDER[1], true);
const sizeCards = () => { for (const k in SLOTS) { const w = widthOf(SLOTS[k].words); document.querySelector(`[data-slot="${k}"]`).style.flex = `${w} 1 ${w}px`; } };
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(sizeCards);
sizeCards();

/* ===== numbers as dot graphics: the yellow 1 vs the count of every possible day ===== */
const G = {'0':['01110','10001','10011','10101','11001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],
'2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],
'4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','11110','00001','00001','10001','01110'],
'6':['00110','01000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],
'8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00010','01100']};
const COMMA = ['000','000','000','000','000','010','100'];
const SVGNS = 'http://www.w3.org/2000/svg';
const one = document.getElementById('one'); one.setAttribute('viewBox', '0 0 34 81');
G['1'].forEach((row, j) => [...row].forEach((b, i) => { if (b === '1' && i > 0 && i < 4) { const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', 5 + (i - 1) * 11.6); c.setAttribute('cy', 5 + j * 11.6); c.setAttribute('r', 5); c.setAttribute('fill', '#FEFEA6'); one.appendChild(c); } }));

const N = 12 * 12 * 24 * RINGS.filter(r => r.k !== 'who').reduce((p, r) => p * r.cells.length, 1);
const NSTR = N.toLocaleString('en-US');                 // 3,822,059,520
const nsvg = document.getElementById('n'), P = 5.57, R = 1.84, DOT = '#B2CBE4';
const slots = []; let x = 0;                            // one slot per character, digits keep 35 dots each
for (const ch of NSTR) {
  const g = document.createElementNS(SVGNS, 'g'), cols = ch === ',' ? 3 : 5, dots = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < cols; i++) {
    const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', (x + i) * P + R); c.setAttribute('cy', j * P + R); c.setAttribute('r', R); c.setAttribute('fill', DOT); g.appendChild(c); dots.push(c);
  }
  nsvg.appendChild(g); slots.push({comma: ch === ',', dots}); x += cols + 1;
}
nsvg.setAttribute('viewBox', `0 0 ${(x - 1) * P - P + 2 * R} ${6 * P + 2 * R}`);
const draw = v => {                                       // v shown right-aligned in the fixed 13-character layout
  const s = v.toLocaleString('en-US').padStart(NSTR.length, ' ');
  slots.forEach((sl, k) => {
    const ch = s[k], pat = sl.comma ? (ch === ',' ? COMMA : null) : G[ch];
    sl.dots.forEach((d, n) => { const cols = sl.comma ? 3 : 5; d.style.opacity = pat && pat[Math.floor(n / cols)][n % cols] === '1' ? 1 : 0; });
  });
};
// count up fast to N while the 1 stays put
let cu = 0;
const countUp = () => {
  cancelAnimationFrame(cu);
  if (reduce) { draw(N); return; }
  const t0 = performance.now(), D = 1900;
  const step = now => {
    const p = Math.min(1, (now - t0) / D), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
    draw(p === 1 ? N : Math.floor(N * e * (0.985 + Math.random() * 0.015)));
    if (p < 1) cu = requestAnimationFrame(step);
  };
  cu = requestAnimationFrame(step);
};
draw(0);
document.getElementById('f').textContent = '= 12 × 12 × 24 × ' + RINGS.filter(r => r.k !== 'who').map(r => r.cells.length).join(' × ');
document.getElementById('pct').textContent = '1/N = ' + (100 / N).toFixed(9) + ' %';
// start the count when the number scrolls into view (right away on desktop)
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(countUp, 350); } }, {threshold: .6});
  io.observe(nsvg);
} else countUp();

const last = {};
const put = (k, txt) => { const c = document.getElementById('c-' + k); if (last[k] === txt) return; if (last[k] != null) { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } c.textContent = txt; last[k] = txt; };
const render = () => {
  if (!touched) { for (const k in SLOTS) put(k, ''); return; }
  RINGS.forEach(r => put(r.k, r.cells[nearest(r, th[r.k])][1]));
  const m = minuteOf(); put('when', `${monthOf() + 1}월 ${pad(Math.floor(m / 60))}:${pad(m % 60)}에`);
};

/* ===== motion ===== */
const tw = {}; const ease = t => 1 - Math.pow(1 - t, 4);
const tween = (k, to, dur, done) => {
  cancelAnimationFrame(tw[k]); const from = th[k], t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / dur); th[k] = from + (to - from) * ease(p); set(k); render(); if (p < 1) tw[k] = requestAnimationFrame(step); else if (done) done(); };
  tw[k] = requestAnimationFrame(step);
};
const turns = () => 360 * (reduce ? 0 : 2 + Math.floor(Math.random() * 2));
const dur = () => reduce ? 1 : 2000 + Math.random() * 700;
const spinRing = (k, cov = th.cover) => {
  const r = ring(k), n = r.cells.length, i = nearest(r, th[k]);
  let j = Math.floor(Math.random() * (n - 1)); if (j >= i) j++;
  let d = norm(r.hole + cov - r.cells[j][0] - th[k]); if (d < 0) d += 360;
  tween(k, th[k] + d + 360 * (reduce ? 0 : 2 + Math.floor(Math.random() * 2)), reduce ? 1 : 2000 + Math.random() * 700);
};
const spinHand = k => {
  const rnd = k === 'date' ? Math.floor(Math.random() * 12) * 30 : Math.floor(Math.random() * 1440) * 0.25;
  let d = norm(rnd - ((handAngle(k) + 90) % 360)); if (d < 0) d += 360;
  tween(k, th[k] + d + 360 * (reduce ? 0 : 1 + Math.floor(Math.random() * 2)), reduce ? 1 : 2000 + Math.random() * 700);
};
const spin = k => (touched = true) && k === 'when' ? (spinHand('date'), spinHand('time')) : spinRing(k);
// the small button next to each label, or the card itself, spins that variable
document.querySelector('.panel').addEventListener('click', e => { const b = e.target.closest('.spin'); if (b) return spin(b.dataset.k); const c = e.target.closest('.card'); if (c) spin(c.id.slice(2)); });
document.getElementById('all').addEventListener('click', () => {
  // cover and outer ring stay where they are; only the discs and the hands spin
  touched = true; countUp();
  RINGS.forEach(r => spinRing(r.k));
  spinHand('date'); spinHand('time');
});

/* ===== drag: tab -> its ring, hole -> its ring, hand -> that hand ===== */
const Z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1;
const pt = e => { const b = stage.getBoundingClientRect(), s = 1000 / (b.width * Z); return [(e.clientX - (b.left + b.width / 2)) * s, (e.clientY - (b.top + b.height / 2)) * s]; };
const pick = ([x, y]) => {
  const r = Math.hypot(x, y), a = Math.atan2(y, x) * 180 / Math.PI;
  if (r > TAB_R[0] && r < TAB_R[1]) for (const g of RINGS) if (Math.abs(norm(a - g.tab - th[g.k])) < 6) return g.k;
  for (const h of ['time', 'date']) if (r > 30 && r < HANDS[h].len + 8 && Math.abs(norm(a - handAngle(h))) < Math.max(2.5, 900 / Math.max(r, 1) / 6)) return h;
  for (const g of RINGS) if (r >= g.band[0] - 4 && r <= g.band[1] + 4 && Math.abs(norm(a - g.hole - th.cover)) < g.hs) return g.k;
  if (r > RC && r < RO + 4) return 'timering';
  if (r <= RC) return 'cover';
  return null;
};
let drag = null;
stage.addEventListener('pointerdown', e => {
  const p = pt(e), k = pick(p); if (!k) return;
  touched = true;
  cancelAnimationFrame(tw[k]); if (k === 'cover') RINGS.forEach(g => cancelAnimationFrame(tw[g.k]));
  drag = {k, a: Math.atan2(p[1], p[0]) * 180 / Math.PI, s: [[performance.now(), th[k]]]};
  stage.setPointerCapture(e.pointerId); stage.classList.add('grabbing');
});
stage.addEventListener('pointermove', e => {
  const p = pt(e);
  if (!drag) { stage.style.cursor = pick(p) ? 'grab' : 'default'; return; }
  const a = Math.atan2(p[1], p[0]) * 180 / Math.PI; th[drag.k] += norm(a - drag.a); drag.a = a; set(drag.k); render();
  const now = performance.now(); drag.s.push([now, th[drag.k]]); while (drag.s.length > 2 && now - drag.s[0][0] > 90) drag.s.shift();
});
const end = () => {
  if (!drag) return; const {k, s} = drag; drag = null; stage.classList.remove('grabbing');
  const now = performance.now(), a = s[0], b = s[s.length - 1];
  let v = (now - b[0] > 60 || b[0] === a[0]) ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
  v = reduce ? 0 : Math.max(-3, Math.min(3, v));
  const target = th[k] + v * 650;
  const to = HANDS[k] ? snapHand(k, target) : k === 'cover' ? snapCover(target) : k === 'timering' ? target : snapRing(k, target);
  const dist = Math.abs(to - th[k]);
  const d = Math.abs(v) > .05 ? Math.min(2400, Math.max(450, 4 * dist / Math.abs(v))) : 450;
  // after the cover settles, every ring snaps its nearest word into the moved holes
  tween(k, to, d, k === 'cover' ? () => RINGS.forEach(g => tween(g.k, snapRing(g.k, th[g.k]), 450)) : null);
};
stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);

// vehicles run on their own along each route; they also ride along when the cover / ring is turned
let t0 = performance.now();
const run = now => {
  const t = (now - t0) / 1000;
  for (const v of fleet) {
    const base = v.flip ? th.cover + BUS_SPEED * t : th.timering + TRAIN_SPEED * t;
    v.i.style.transform = `rotate(${v.a + (reduce ? (v.flip ? th.cover : th.timering) : base)}deg)` + (v.flip ? ' scaleX(-1)' : '');
  }
  requestAnimationFrame(run);
};
requestAnimationFrame(run);
render();
}
