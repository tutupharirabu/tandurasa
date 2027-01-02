/* Perangkai buket: menggambar bungkus sendiri di kanvas, lalu menaruh bunga di antara lapisannya. */
import { sprite, rng, TAU } from './flower3d.js';
import { shift } from './genes.js';
import { makeGenome } from './data.js';

const W = 1000, H = 1200;
const PAPERS = [[['Cokelat', 'Brown'], '#C99A62'], [['Krem', 'Cream'], '#F1E2C0'], [['Merah bata', 'Brick red'], '#C8452F'], [['Biru malam', 'Midnight blue'], '#2B3A78'], [['Lila', 'Lilac'], '#A892E4']];
const TISSUES = [[['Merah muda', 'Pink'], '#F3A6BC'], [['Putih', 'White'], '#FBF6EA'], [['Kuning', 'Yellow'], '#F9CE55'], [['Marun', 'Maroon'], '#7A1838'], [['Toska', 'Teal'], '#6CC3B1']];
const FOLIAGE = makeGenome({ n: 7, layers: 2, len: 1.2, wid: .26, p: .55, q: 1.5, r: 1, elev: .25, curl: .5, rise: .4, shrink: .2, r0: .05, mix: .5, cr: .01, sepal: 0, c: ['#17805A', '#58B98C', '#0A4636'], cc: ['#0F6B4B', '#0F6B4B'], seed: 71 });

// garis tepi krayon: titik kurva digoyang dengan derau
function rough(ctx, pts, amp, seed, open) {
  const R = rng(seed); ctx.beginPath();
  const P = []; const n = pts.length;
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], sharp = p1[2] || p2[2], a = open && i === 0 ? p1 : p0, d = open && i === n - 2 ? p2 : p3;
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), S = Math.max(2, len / 9 | 0);
    for (let k = 0; k < S; k++) {
      const t = k / S; let x, y;
      if (sharp) { x = p1[0] + (p2[0] - p1[0]) * t; y = p1[1] + (p2[1] - p1[1]) * t; }
      else { const f = j => .5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - d[j]) * t * t + (3 * p1[j] - a[j] - 3 * p2[j] + d[j]) * t * t * t); x = f(0); y = f(1); }
      P.push([x + (R() - .5) * amp, y + (R() - .5) * amp]);
    }
  }
  if (open) P.push(pts[n - 1]);
  P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (!open) ctx.closePath();
}
function sheet(ctx, pts, color, seed, dir, o) {
  o = o || {}; const R = rng(seed + 3); ctx.save(); rough(ctx, pts, o.amp || 7, seed); ctx.fillStyle = color; ctx.fill(); ctx.clip();
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), A = (x1 - x0) * (y1 - y0);
  const dk = shift(color, -.075, 1.05), lt = shift(color, .06, .9); ctx.lineCap = 'round';
  for (let i = 0; i < A / 620; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), a = dir(x, y) + (R() - .5) * .22, l = 16 + R() * 60;
    ctx.strokeStyle = R() < .5 ? dk : lt; ctx.globalAlpha = .28 + R() * .4; ctx.lineWidth = 1.5 + R() * 4.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.restore();
}
function crease(ctx, pts, color, w, seed) { rough(ctx, pts, 4, seed, true); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }
const fan = (x, y) => Math.atan2(y - 960, x - 500);
const cache = {};
function layer(kind, paper, tissue) {
  const key = kind + paper + tissue; if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), pd = shift(paper, -.13, 1.1), td = shift(tissue, -.11, 1.1);
  if (kind === 'back') {
    sheet(x, [[470, 880, 1], [150, 560], [58, 330], [96, 176, 1], [330, 96], [452, 34, 1], [640, 92], [884, 150, 1], [946, 330], [842, 570], [530, 880, 1]], shift(paper, -.05, 1), 5, fan);
    crease(x, [[452, 40], [430, 260], [480, 700]], pd, 5, 8); crease(x, [[884, 156], [740, 400], [540, 800]], pd, 5, 9); crease(x, [[96, 182], [240, 430], [460, 800]], pd, 5, 10);
    const ruf = []; for (let i = 0; i <= 15; i++) { const a = Math.PI * (1.09 + i / 15 * .82), r = 392 + (i % 2 ? 30 : -14); ruf.push([500 + Math.cos(a) * r * 1.02, 516 + Math.sin(a) * r * 1.02]); }
    sheet(x, [[480, 860, 1], [170, 600], ...ruf, [830, 600], [520, 860, 1]], tissue, 6, fan);
    ruf.forEach((p, i) => i % 2 === 0 && i && i < 15 && crease(x, [p, [500 + (p[0] - 500) * .55, 516 + (p[1] - 516) * .5]], td, 4, 20 + i));
  } else {
    // tisu depan, lalu dua lipatan kertas yang bertemu di ikatan
    const ed = []; for (let i = 0; i <= 12; i++) { const t = i / 12; ed.push([126 + t * 748, 520 + Math.sin(t * Math.PI) * 134 + (i % 2 ? -26 : 16)]); }
    sheet(x, [...ed, [560, 880, 1], [440, 880, 1]], tissue, 11, fan);
    ed.forEach((p, i) => i % 2 && crease(x, [p, [500 + (p[0] - 500) * .55, p[1] + 130]], td, 4, 40 + i));
    sheet(x, [[418, 912, 1], [330, 1124], [404, 1160], [470, 1128], [532, 1168], [606, 1126], [682, 1140], [582, 912, 1]], shift(paper, -.03, 1), 12, (a, b) => Math.atan2(b - 860, a - 500));
    [[402, 1140], [472, 1120], [540, 1150], [612, 1118]].forEach((p, i) => crease(x, [[500 + (p[0] - 500) * .5, 930], p], pd, 5, 60 + i));
    sheet(x, [[942, 372, 1], [900, 520], [592, 900, 1], [430, 900, 1], [420, 830], [600, 700], [780, 560]], shift(paper, -.025, 1), 13, fan);
    sheet(x, [[56, 372, 1], [92, 520], [408, 900, 1], [584, 900, 1], [560, 810], [330, 660], [180, 540]], paper, 14, fan);
    crease(x, [[62, 380], [180, 540], [330, 660], [560, 810]], pd, 6, 70); crease(x, [[936, 380], [780, 560], [640, 676]], pd, 6, 71);
    crease(x, [[140, 560], [300, 730], [470, 880]], pd, 4, 72); crease(x, [[850, 570], [700, 750], [560, 870]], pd, 4, 73);
    // pita
    const rb = tissue === '#FBF6EA' ? '#D9382A' : tissue, rd = shift(rb, -.14, 1.1), g = () => -.1;
    sheet(x, [[408, 872, 1], [592, 872, 1], [584, 930, 1], [416, 930, 1]], rb, 15, g, { amp: 5 });
    sheet(x, [[486, 910, 1], [430, 1010], [372, 1090, 1], [424, 1082, 1], [440, 1120, 1], [500, 1020], [520, 915, 1]], rb, 16, () => 2, { amp: 5 });
    sheet(x, [[490, 910, 1], [560, 1000], [606, 1096, 1], [630, 1050, 1], [676, 1056, 1], [600, 960], [524, 905, 1]], rb, 17, () => 1, { amp: 5 });
    sheet(x, [[500, 900], [430, 822], [336, 812], [322, 890], [390, 948], [470, 925]], rb, 18, () => .3, { amp: 5 });
    sheet(x, [[500, 900], [574, 818], [668, 816], [682, 892], [610, 950], [530, 925]], rb, 19, () => -.3, { amp: 5 });
    sheet(x, [[466, 872], [534, 868], [544, 934], [462, 938]], rd, 21, () => 1.5, { amp: 5 });
    crease(x, [[470, 898], [410, 868], [366, 866]], rd, 5, 80); crease(x, [[532, 898], [592, 868], [638, 868]], rd, 5, 81);
  }
  return cache[key] = c;
}
const SIZE = 286;
function draw(ctx, st, sel) {
  ctx.clearRect(0, 0, W, H); const p = PAPERS[st.paper][1], t = TISSUES[st.tissue][1];
  ctx.drawImage(layer('back', p, t), 0, 0);
  const its = st.items;
  its.forEach(i => { ctx.strokeStyle = '#146B4A'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(i.x, i.y); ctx.quadraticCurveTo(500 + (i.x - 500) * .5, i.y + 200, 500, 880); ctx.stroke(); });
  const leaf = its.length && sprite(FOLIAGE, 'head', 300, 300);
  its.forEach((i, k) => { const a = Math.atan2(i.y - 560, i.x - 500), z = SIZE * 1.04 * Math.max(1, i.s); ctx.save(); ctx.translate(i.x + Math.cos(a) * 40, i.y + Math.sin(a) * 40); ctx.rotate(k * 1.7); ctx.drawImage(leaf, -z / 2, -z / 2, z, z); ctx.restore(); });
  its.forEach((i, k) => {
    const z = SIZE * i.s; ctx.save(); ctx.translate(i.x, i.y); ctx.rotate(i.r); ctx.drawImage(sprite(i.g, 'head', 440, 440), -z / 2, -z / 2, z, z); ctx.restore();
  });
  ctx.drawImage(layer('front', p, t), 0, 0);
  const i = its[sel]; if (i) { ctx.save(); ctx.strokeStyle = '#FBF3DF'; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.arc(i.x, i.y, SIZE * i.s * .46, 0, TAU); ctx.stroke(); ctx.restore(); }
}
// bunga tetap berada di mulut buket
function clamp(i) { const dx = i.x - 500, dy = i.y - 395, ry = dy > 0 ? 200 : 255, a = Math.atan2(dy / ry, dx / 325), q = Math.hypot(dx / 325, dy / ry); if (q > 1) { i.x = 500 + Math.cos(a) * 325; i.y = 395 + Math.sin(a) * ry; } return i; }
// Lingkaran dari luar ke dalam untuk tiap jumlah bunga: [banyaknya, jarak dari pusat]. Yang di dalam digambar terakhir, jadi berada paling depan.
const LINGKAR = n => n === 1 ? [[1, 0]] : n === 2 ? [[2, .46]] : n < 5 ? [[n, .5]] : n < 10 ? [[n - 1, .6 + n * .025], [1, 0]]
  : n < 16 ? [[n - (n < 13 ? 3 : n < 15 ? 4 : 5), .95], [n < 13 ? 3 : n < 15 ? 4 : 5, .36]] : n < 20 ? [[n - 6, 1], [5, .52], [1, 0]] : n < 22 ? [[n - 8, 1], [7, .56], [1, 0]] : [[n - 10, 1], [8, .6], [2, .17]];
const BESAR = n => n === 1 ? 1.6 : n === 2 ? 1.4 : n < 5 ? 1.24 : n < 8 ? 1.1 : n < 10 ? 1 : n < 16 ? .94 : .86;
function tempat(n) {
  const s = BESAR(n), out = [];
  LINGKAR(n).forEach(([m, q], l) => { for (let i = 0; i < m; i++) { const a = (m === 2 ? 0 : n === 5 ? Math.PI / 4 : (l % 2 ? 1 : -1) * (m === 3 && !l ? -1 : 1) * Math.PI / 2) + (i + (n > 21 && l === 1 ? .5 : 0)) / m * TAU, dy = Math.sin(a) * q; out.push({ x: 500 + Math.cos(a) * q * 325, y: 395 + dy * (dy > 0 ? 200 : 255), s, r: Math.cos(a) * q * .3 }); } });
  return out;
}
/** Menata semua bunga jadi buket yang seimbang. Yang pernah diatur sendiri (`m`) tidak dipindah, dan memakai tempat terdekatnya. */
function tata(items) {
  const T = tempat(items.length);
  items.forEach(i => { if (i.m) T.splice(T.reduce((b, t, k) => Math.hypot(t.x - i.x, t.y - i.y) < Math.hypot(T[b].x - i.x, T[b].y - i.y) ? k : b, 0), 1); });
  return items.map(i => i.m ? i : { ...i, ...T.shift() });
}
function hit(st, x, y) { for (let k = st.items.length - 1; k >= 0; k--) { const i = st.items[k]; if (Math.hypot(i.x - x, i.y - y) < SIZE * i.s * .43) return k; } return -1; }

function wrapText(ctx, s, w) { const out = []; s.split('\n').forEach(par => { let l = ''; par.split(/\s+/).forEach(word => { while (ctx.measureText(word).width > w) { let n = word.length; while (ctx.measureText(word.slice(0, n)).width > w) n--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, n)); word = word.slice(n); } const t = l ? l + ' ' + word : word; if (ctx.measureText(t).width > w && l) { out.push(l); l = word; } else l = t; }); out.push(l); }); return out; }
const LINES = 7; // baris pesan yang masih menyisakan buketnya terlihat
function poster(canvas, st, card, teks) {
  canvas.width = 1200; canvas.height = 1500; const x = canvas.getContext('2d');
  sheet(x, [[-20, -20, 1], [1220, -20, 1], [1220, 1520, 1], [-20, 1520, 1]], '#12604A', 31, () => -.5);
  const b = document.createElement('canvas'); b.width = W; b.height = H; draw(b.getContext('2d'), st, -1);
  card = { to: (card.to || '').trim().replace(/^(?:untuk|to)\s+/i, ''), msg: (card.msg || '').trim().replace(/\s*\n\s*/g, '\n'), from: (card.from || '').trim().replace(/^(?:dari|from)\s+/i, '') }; let cut = false; const has = card.to || card.msg || card.from; x.drawImage(b, has ? 30 : 100, has ? 20 : 90, 1000 * (has ? 1.02 : 1), 1200 * (has ? 1.02 : 1));
  if (has) {
    x.save(); x.font = '34px "Young Serif",Georgia,serif'; const L = card.msg ? wrapText(x, card.msg, 430) : []; if (L.length > LINES) { cut = true; L.length = LINES; L[LINES - 1] = L[LINES - 1].slice(0, 22).trimEnd() + '…'; } const h = 110 + (card.to ? 54 : 0) + L.length * 46 + (card.from ? 64 : 0);
    x.translate(640, 1440 - h); x.rotate(-.035); x.fillStyle = 'rgba(8,40,30,.5)'; x.fillRect(10, 14, 520, h); sheet(x, [[0, 0, 1], [520, 0, 1], [520, h, 1], [0, h, 1]], '#FFFAEC', 33, () => .1, { amp: 5 });
    x.fillStyle = '#1C1626'; x.textBaseline = 'top'; let y = 48; if (card.to) { x.fillText(teks.untuk + ' ' + card.to, 44, y, 432); y += 62; } L.forEach(l => { x.fillText(l, 44, y, 432); y += 46; }); if (card.from) { x.textAlign = 'right'; x.fillText(teks.dari + ' ' + card.from, 476, y + 14, 432); }
    x.restore();
  }
  const names = [...new Set(st.items.map(i => teks.nama(i.name)))]; x.fillStyle = '#FBF3DF'; x.textBaseline = 'alphabetic'; x.font = '600 24px "Schibsted Grotesk",sans-serif'; const fit = k => wrapText(x, names.slice(0, k).join(', ') + (k < names.length ? ', +' + teks.lain(names.length - k) : ''), has ? 500 : 1080);
  let k = names.length, nl = fit(k); while (nl.length > 4 && k > 1) nl = fit(--k);
  nl.forEach((l, i) => x.fillText(l, 60, 1440 - (nl.length - 1 - i) * 32));
  return cut;
}
export { W, H, PAPERS, TISSUES, draw, clamp, tata, hit, poster };
