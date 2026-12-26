/* Warna dan warisan sifat. Semua hitungan berjalan di peramban. */
import { rng, hexToRgb, rgbToHex } from './flower3d.js';

const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4), gam = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
function toLab(rgb) {
  const [r, g, b] = rgb.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function toRgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(Math.max(0, Math.min(1, v))));
}
const inside = ([L, a, b]) => {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].every(q => q > -.002 && q < 1.002);
};
const labHex = l => rgbToHex(toRgb(l)), hexLab = h => toLab(hexToRgb(h));
const chroma = l => Math.hypot(l[1], l[2]), hue = l => (Math.atan2(l[2], l[1]) * 180 / Math.PI + 360) % 360, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mix = (a, b, t) => labHex(hexLab(a).map((v, i) => v + (hexLab(b)[i] - v) * t));
function shift(h, L, C, H) { const l = hexLab(h), c = chroma(l) * C, a = (hue(l) + (H || 0)) * Math.PI / 180; return labHex([Math.max(.12, Math.min(.98, l[0] + L)), Math.cos(a) * c, Math.sin(a) * c]); }

const NAMES = [[['merah', 'red'], '#D9302C'], [['jingga', 'orange'], '#F47A12'], [['kuning', 'yellow'], '#F9C531'], [['hijau muda', 'light green'], '#B9CB45'], [['hijau', 'green'], '#2F9A5A'], [['toska', 'teal'], '#3FB3A5'], [['biru', 'blue'], '#4C7FE0'], [['nila', 'indigo'], '#2A2F86'], [['ungu', 'purple'], '#7A5BD0'], [['ungu muda', 'light purple'], '#BBA5F0'], [['merah muda', 'pink'], '#F590B4'], [['magenta', 'magenta'], '#D6338A'], [['marun', 'maroon'], '#6A1026'], [['krem', 'cream'], '#F7E9C6'], [['putih', 'white'], '#FBFAF6'], [['cokelat', 'brown'], '#7A4A24'], [['hitam', 'black'], '#1D1A20'], [['salem', 'salmon'], '#F59A7A']].map(([n, h]) => [n, hexLab(h)]);
const colorName = h => { const l = hexLab(h); return NAMES.reduce((a, b) => dist(l, b[1]) < dist(l, a[1]) ? b : a)[0]; };

const SHAPE = ['wid', 'p', 'q', 'r', 'notch', 'zyg'], POSE = ['elev', 'curl', 'cup', 'ruf', 'tw', 'rise', 'shrink', 'thin'];
const SHAPE_NAME = g => g.zyg ? ['sayap anggrek', 'orchid wing'] : g.elev > .9 ? ['cawan', 'cup'] : g.wid / g.len > .4 ? ['bulat lebar', 'wide round'] : g.notch > .05 ? ['berlekuk', 'notched'] : g.r > .65 ? ['runcing', 'pointed'] : ['lonjong', 'oval'];
const PAT_NAME = { plain: ['polos', 'plain'], eye: ['mata di tengah', 'center eye'], vein: ['bergaris', 'veined'], spot: ['berbintik', 'spotted'], edge: ['bertepi', 'edged'] };

function breed(A, B, seed) {
  const R = rng(seed), coin = () => R() < .5, a = A.g, b = B.g, g = Object.assign({}, a), T = [];
  const sA = coin(), S = sA ? a : b, O = sA ? b : a;
  SHAPE.forEach(k => g[k] = k === 'zyg' ? S[k] : S[k] + ((O[k] || 0) - S[k]) * .15);
  const mt = .3 + R() * .4; POSE.forEach(k => g[k] = a[k] + (b[k] - a[k]) * mt);
  g.nod = S.nod; g.sepal = S.sepal; g.len = (a.len + b.len) / 2;
  // jumlah kelopak: di antara kedua induk
  const mode = R(), lo = Math.min(a.n, b.n), hi = Math.max(a.n, b.n);
  g.n = Math.max(3, Math.round(mode < .7 ? lo + (hi - lo) * (.3 + R() * .4) : mode < .85 ? a.n : b.n));
  g.layers = Math.max(1, Math.round((a.layers + b.layers) / 2 + (R() - .5) * .8));
  g.wid = Math.max(.12, Math.min(.56, g.wid * Math.pow(S.n / g.n, .7)));
  const cA = coin(), C = cA ? a : b; ['ctr', 'cr', 'cc', 'r0'].forEach(k => g[k] = C[k]);
  const pA = coin(), P = pA ? a : b; ['pat', 'eye', 'mix'].forEach(k => g[k] = P[k]);
  let color, from; const m = R();
  if (m < .45) { g.c = [mix(a.c[0], b.c[0], .5), pA ? a.c[1] : b.c[1], P.c[2]]; from = 'AB'; color = ['campuran jadi ' + colorName(g.c[0])[0], 'mixed into ' + colorName(g.c[0])[1]]; }
  else { const f = m < .72, X = f ? a : b, Y = f ? b : a; g.c = [X.c[0], Y.c[0], P.c[2]]; g.mix = Math.min(.62, g.mix); from = 'AB'; color = [colorName(X.c[0])[0] + ' dengan ujung ' + colorName(Y.c[0])[0], colorName(X.c[0])[1] + ' with ' + colorName(Y.c[0])[1] + ' tips']; }
  g.stem = (a.stem + b.stem) / 2; g.leaf = coin() ? a.leaf : b.leaf; g.leafW = (a.leafW + b.leafW) / 2; g.seed = 100 + (seed % 9000);
  const rare = R() < .12;
  if (rare) { const h = 90 + R() * 160; g.c = [shift(g.c[0], 0, 1.15, h), shift(g.c[1], 0, 1.1, h * .8), g.c[2]]; color = [colorName(g.c[0])[0] + ' yang tidak ada pada induknya', colorName(g.c[0])[1] + ' that neither parent has']; from = 'M'; }
  T.push({ k: ['Warna', 'Color'], v: color, from }, { k: ['Bentuk kelopak', 'Petal shape'], v: SHAPE_NAME(g), from: sA ? 'A' : 'B' },
    { k: ['Jumlah kelopak', 'Petal count'], v: a.n === b.n && g.n === a.n ? ['tetap ' + g.n, 'still ' + g.n] : [a.n + ' dan ' + b.n + ' menjadi ' + g.n, a.n + ' and ' + b.n + ' became ' + g.n], from: g.n === a.n && a.n !== b.n ? 'A' : g.n === b.n && a.n !== b.n ? 'B' : 'AB' },
    { k: ['Pola', 'Pattern'], v: PAT_NAME[g.pat], from: pA ? 'A' : 'B' }, { k: ['Bagian tengah', 'Center'], v: ['warna ' + colorName(g.cc[0])[0], colorName(g.cc[0])[1] + ' center'], from: cA ? 'A' : 'B' });
  return { g, traits: T };
}

/* Warna dari foto: kelompokkan piksel, buang daun dan latar, lalu pilih kelopak dan pusat. */
const isLeaf = l => { const h = hue(l); return chroma(l) > .035 && h < 178 && (h > 122 || (h > 106 && l[0] < .62)); };
function analyze(img, tap, raw) {
  const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  const iw = img.width, ih = img.height, s = Math.min(iw, ih); x.drawImage(img, (iw - s) / 2, (ih - s) / 2, s, s, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data, px = []; let sum = 0;
  for (let i = 0; i < N * N; i++) { const l = toLab([d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255]), u = (i % N) / N - .5, v = ((i / N) | 0) / N - .5; px.push({ l, r: Math.hypot(u, v) }); sum += d[i * 4] + d[i * 4 + 1] * 3 + d[i * 4 + 2] * 7; }
  // foto gelap diterangkan dulu supaya warna kelopak tidak kusam
  const Ls = px.map(p => p.l[0]).sort((p, q) => p - q), gain = Math.max(1, Math.min(1.04, .94 / Ls[Ls.length * .97 | 0])); px.forEach(p => { p.l = p.l.map(v => v * gain); }); if (tap && raw) tap = tap.map(v => v * gain);
  const K = 9, R = rng((sum % 99991) + 1); let cs = [px[(N * N / 2 + N / 2) | 0].l];
  while (cs.length < K) { let best = null, bd = -1; for (let i = 0; i < 260; i++) { const p = px[(R() * px.length) | 0], q = Math.min(...cs.map(k => dist(k, p.l))); if (q > bd) { bd = q; best = p.l; } } cs.push(best); }
  let st;
  for (let it = 0; it < 9; it++) {
    st = cs.map(() => ({ l: [0, 0, 0], n: 0, w: 0, edge: 0, core: 0 }));
    px.forEach(p => { let b = 0, bd = 9; cs.forEach((k, i) => { const q = dist(k, p.l); if (q < bd) { bd = q; b = i; } }); const o = st[b]; o.n++; p.l.forEach((v, i) => o.l[i] += v); o.w += Math.exp(-(p.r * p.r) / .06); if (p.r > .46) o.edge++; if (p.r < .13) o.core++; });
    cs = st.map((o, i) => o.n ? o.l.map(v => v / o.n) : cs[i]);
  }
  const edges = st.reduce((q, o) => q + o.edge, 0) || 1;
  st.forEach((o, i) => { o.l = cs[i]; const C = chroma(o.l), green = isLeaf(o.l); o.score = o.w * (green ? .06 : 1) * (o.l[0] < .36 ? .12 : 1) * (.35 + o.l[0]) * (.45 + Math.min(1, C * 5 + (o.l[0] > .85 ? .5 : 0))) * (1 - .75 * o.edge / edges); });
  const by = [...st].filter(o => o.n > 12).sort((p, q) => q.score - p.score);
  const near = (l, list) => list.reduce((p, q) => dist(q.l, l) < dist(p.l, l) ? q : p);
  // bagian kelopak yang terang mewakili warnanya, bukan bayangannya
  const hd = (p, q) => { const d = Math.abs(hue(p) - hue(q)); return Math.min(d, 360 - d); };
  const lit = by.find(o => o !== by[0] && o.l[0] > by[0].l[0] + .06 && !isLeaf(o.l) && o.score > by[0].score * .4 && (hd(o.l, by[0].l) < 32 || chroma(by[0].l) < .04));
  const main = tap ? { l: tap } : lit || by[0], rest = by.filter(o => dist(o.l, main.l) > .07);
  const own = rest.filter(o => !isLeaf(o.l)), M = main.l, D = o => dist(o.l, M);
  const eye = own.filter(o => o.core / o.n > .1 && D(o) > .16 && o.l[0] < M[0]).sort((p, q) => q.core - p.core)[0];
  const mid = own.filter(o => o !== eye && chroma(o.l) > .07 && D(o) > .09).sort((p, q) => q.core * chroma(q.l) - p.core * chroma(p.l))[0];
  // mata di pangkal kelopak adalah yang lebih gelap, putik yang lebih terang
  const swap = eye && mid && mid.l[0] < eye.l[0], E = swap ? mid : eye, I = swap ? eye : mid;
  const tip = own.filter(o => o !== eye && o !== mid && o.l[0] > M[0] - .02 && (hd(o.l, M) < 45 || chroma(o.l) < .05)).sort((p, q) => q.score - p.score)[0];
  // Foto asli punya bayangan: ambil rata-rata sepertiga piksel kelopak yang paling terang. Foto datar tidak berubah.
  const bright = l => {
    const f = px.filter(p => !isLeaf(p.l) && p.l[0] > l[0] - .1 && (chroma(l) < .04 ? chroma(p.l) < .05 : hd(p.l, l) < 26 && Math.abs(chroma(p.l) - chroma(l)) < .06)).sort((p, q) => q.l[0] - p.l[0]), n = Math.ceil(f.length * .33);
    if (n < 12) return l; const m = [0, 0, 0]; for (let i = 0; i < n; i++) f[i].l.forEach((q, j) => m[j] += q / n);
    const up = Math.max(0, Math.min(.12, m[0] - l[0])); return [l[0] + up, l[1] * (1 + up * 1.5), l[2] * (1 + up * 1.5)];
  };
  const P = tap ? M : bright(M);
  // Kuning kehijauan karena bayangan dikembalikan ke kuning; warna pucat dikuatkan lebih banyak daripada warna yang sudah pekat.
  const v = (l, dL) => {
    const C = chroma(l), h0 = hue(l), h = (h0 > 92 && h0 < 126 && l[0] > .68 ? h0 + (92 - h0) * .9 : h0) * Math.PI / 180, L = Math.max(.12, Math.min(.97, l[0] + (dL || 0)));
    let c = C * (C > .03 ? 1.08 + .4 * Math.max(0, 1 - C / .15) : 1); while (c > .02 && !inside([L, Math.cos(h) * c, Math.sin(h) * c])) c *= .95; return labHex([L, Math.cos(h) * c, Math.sin(h) * c]);
  };
  // goresan dan bayangan pada model menggelapkan kelopak, jadi warna terang dinaikkan sedikit sebagai imbangan;
  // kuning paling cepat tampak zaitun kalau digelapkan, jadi naiknya lebih banyak
  const up = l => v(l, (chroma(l) > .04 && hue(l) > 78 && hue(l) < 126 ? .075 : .03) * Math.max(0, Math.min(1, (l[0] - .45) / .35)));
  return { petal: up(P), tip: up(tip && tip.l[0] >= P[0] ? tip.l : [P[0] + .05, P[1] * .75, P[2] * .75]), eye: v(E ? E.l : [Math.max(.2, M[0] - .33), M[1] * 1.1, M[2] * .7]), core: I ? shift(v(I.l), .07, 1.3) : E ? shift(labHex(E.l), .2, 1) : '#E9B93A', hasEye: !!E,
    swatches: by.slice(0, 5).map(o => up(o.l)), labs: by.slice(0, 5).map(o => o.l), seed: sum % 9973 };
}
function pixelLab(img, u, v) { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'), s = Math.min(img.width, img.height), k = s / 24; x.drawImage(img, (img.width - s) / 2 + u * s - k / 2, (img.height - s) / 2 + v * s - k / 2, k, k, 0, 0, 1, 1); return toLab([...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(q => q / 255)); }

export { breed, analyze, pixelLab, colorName, mix, shift, hexLab, SHAPE_NAME, PAT_NAME };
