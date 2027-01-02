/* Pencarian di taman bersama tidak menemukan apa-apa. Istirahat: kaca pembesar berdiri condong di atas petak
   tanah bercekungan. Gerak: ia melompat dari cekungan ke cekungan mencari; di belakang punggungnya sebuah tunas
   muncul dari cekungan yang sudah diperiksa, lalu bersembunyi tepat sebelum ia berbalik. */
import { shift } from '../flowers/genes.js';
import { DEPAN, KANAN, PANDANG, antara, bagian, bidang, bungkus, goyang, jalur, jepit, kali, kasar, keluar, kunci, kurang, layar, lewat, lingkar, lipat, lukis, lurus, masuk, potong, satu, silang, tambah, terang, titik } from './iso.js';

const LAMA = 7.4, GERAK = [.8, 4.3], RAD = Math.PI / 180;
const LANGIT = '#CBE7EA';

/* ---------- petak tanah ---------- */
const TANAH = '#5A2E12', TANAH_GELAP = '#4B2318', ATASNYA = shift(TANAH, .1, 1), LUBANG = shift(TANAH_GELAP, -.13, 1);
const P = 154, Q = 40, TEBAL = 26;
const gerigi = (a, b, z, amp, seed) => kasar([[a, z], [b, z]], amp, seed, 6, true);
const depanAtas = gerigi(-P, P, 0, 5, 3), kananAtas = gerigi(-Q, Q, 0, 5, 4);
const muka = [...depanAtas.map(([x, z]) => [x, -Q, z]), ...kananAtas.slice(1).map(([y, z]) => [P, y, z]), ...gerigi(-P, P, 0, 4.5, 5).reverse().slice(1).map(([x, z]) => [x, Q, z]), ...gerigi(-Q, Q, 0, 4.5, 6).reverse().slice(1, -1).map(([y, z]) => [-P, y, z])];
const coret = { tiap: 90, panjang: [8, 30], lebar: [1, 3.4], sebar: .12 };
const atas = bidang([muka], ATASNYA, { ...coret, seed: 9, terang: shift(ATASNYA, .09, .95) });
const depan = bidang([[...depanAtas, ...gerigi(-P, P, -TEBAL, 4, 7).reverse()]], TANAH, { ...coret, seed: 21 });
const kanan = bidang([[...kananAtas, ...gerigi(-Q, Q, -TEBAL, 4, 8).reverse()]], TANAH_GELAP, { ...coret, seed: 33 });

/* ---------- cekungan ---------- */
const RL = 18, CEKUNG = [-100, 0, 100];
const busur = (dari, n = 13) => Array.from({ length: n }, (_, i) => (dari + i * 180 / (n - 1)) * RAD);
const cekungan = CEKUNG.map((cx, k) => {
  const di = (a, r) => [cx + Math.cos(a) * r, Math.sin(a) * r];
  const mulutnya = kasar(lingkar(RL, 18, cx, 0), 2.4, 40 + k, 7);
  // dinding dalam di sisi jauh, dan gundukan bibir di sisi dekat
  const dinding = [...busur(45).map(a => [...di(a, RL), 0]), ...busur(45).map((a, i) => [...di(a, RL), -9 * Math.sin(i / 12 * Math.PI)]).reverse()];
  const bibir = [...busur(225).map(a => di(a, RL)), ...busur(225).map((a, i) => { const [x, y] = di(a, RL), d = 8 * Math.sin(i / 12 * Math.PI); return [x + DEPAN[0] * d, y + DEPAN[1] * d]; }).reverse()];
  const pinggir = kasar(lingkar(RL + 7, 18, cx, 0), 4, 50 + k, 7);
  // batas penutupan: yang di bawah permukaan tetap tampak sampai tertutup bibir depan
  const tepi = mulutnya.map(([x, y]) => layar([x, y, 0])), tengah = layar([cx, 0, 0])[1];
  const bibirDepan = X => {
    let y = tengah;
    for (let i = 0; i < tepi.length; i++) {
      const a = tepi[i], b = tepi[(i + 1) % tepi.length];
      if ((a[0] - X) * (b[0] - X) <= 0 && a[0] !== b[0]) y = Math.max(y, a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0]));
    }
    return y;
  };
  return { cx, mulut: mulutnya, dinding, bibir, pinggir, terlihat: p => { const [x, y] = layar(p); return Math.max(p[2], bibirDepan(x) - y); } };
});
const rata = poli => poli.map(([x, y, z = 0]) => [x, y, z]);

/* bongkah tanah gembur yang tercecer di petak */
const bongkah = [[-132, 16, 9], [-50, 26, 7], [-40, 22, 4], [50, 24, 6], [128, -18, 8], [137, -8, 5]].map(([x, y, r], i) => {
  const kaki = kasar(lingkar(r, 7, x, y), r * .7, 60 + i, 6), bahu = kaki.map(([a, b]) => [x + (a - x) * .5 - 1, y + (b - y) * .5 + 1, r * .55]);
  const sisi = kaki.map(([a, b]) => [a, b, 0]);
  return { bawah: [...sisi.slice(Math.floor(sisi.length * .35)), ...bahu.slice(Math.floor(sisi.length * .35)).reverse()], atas: bahu };
});

/* yang tidak bergerak dibangun sekali */
const petak = [];
petak.push(['bayang', jalur([muka.map(([x, y]) => [x + 14, y + 14, -TEBAL - 5])]), shift(LANGIT, -.09, 1.1), 1]);
lukis(petak, 'depan', depan, ([x, z]) => [x, -Q, z]);
lukis(petak, 'kanan', kanan, ([y, z]) => [P, y, z]);
lukis(petak, 'atas', atas, ([x, y, z = 0]) => [x, y, z]);
petak.push(['pinggir', jalur(cekungan.map(c => rata(c.pinggir))), shift(TANAH, .02, 1), 1],
  ['lubang', jalur(cekungan.map(c => rata(c.mulut))), LUBANG, 1],
  ['dinding', jalur(cekungan.map(c => c.dinding)), shift(TANAH_GELAP, -.01, 1), 1],
  ['bibir', jalur(cekungan.map(c => rata(c.bibir))), shift(ATASNYA, .08, 1), 1],
  ['bongkah', jalur(bongkah.map(b => b.bawah)), TANAH_GELAP, 1],
  ['bongkah-a', jalur(bongkah.map(b => b.atas)), shift(ATASNYA, .06, 1), 1]);

/* ---------- tunas ---------- */
const BATANG = '#35A07A', DAUN = '#2A8C69';
const MENDATAR = kali(KANAN, .791); // satu satuan = satu satuan layar
const helai = [[29, 301], [38, 302]].map(([p, seed], i) => {
  const l = bidang([kasar([[0, 0], [p * .25, -p * .28], [p * .66, -p * .3], [p, 0], [p * .66, p * .26], [p * .26, p * .2]], 1.6, seed, 5)], i ? BATANG : DAUN, { seed: seed + 10, tiap: 26, arah: () => 0, panjang: [5, 14], lebar: [.8, 2] });
  return l;
});
const urat = helai.map((_, i) => lipat([2, 0], [i ? 30 : 23, -1], 1.3));

function tunas(out, c, naik, kibas) {
  const puncak = -58 + naik * 102, buka = bagian(naik, .62, 1);
  const di = (x, z) => tambah([c.cx, 0, z], kali(MENDATAR, x));
  const lentur = z => kibas * 5 * bagian(z, 0, puncak || 1);
  const batang = [di(-3.6, -70), di(3.6, -70), di(3 + lentur(puncak * .6), puncak * .6), di(2.6 + lentur(puncak), puncak), di(-2.6 + lentur(puncak), puncak), di(-3 + lentur(puncak * .6), puncak * .6)];
  out.push(['tunas', jalur([potong(batang, c.terlihat)]), BATANG, 1],
    ['tunas-t', jalur([potong([batang[0], di(-1, -70), di(-.6 + lentur(puncak), puncak), batang[4], batang[5]], c.terlihat)]), terang(BATANG), .8]);
  helai.forEach((h, i) => {
    const ke = i ? 1 : -1, s = (84 - buka * (i ? 48 : 64) - kibas * ke * 12) * RAD, cs = Math.cos(s), sn = Math.sin(s);
    const peta = ([u, v]) => di(lentur(puncak) + ke * (u * cs + v * sn), puncak - 2 + u * sn - v * cs);
    lukis(out, 'daun' + i, h, peta, c.terlihat);
    out.push(['urat' + i, jalur([potong(urat[i].map(peta), c.terlihat)]), shift(h.warna, .1, .95), 1]);
  });
}

/* ---------- kaca pembesar ---------- */
const BINGKAI = '#2B3A78', KAYU = '#C99A62', LEHER = 52, PUSAT = 100, LUAR = 39, DALAM = 29;
const gagang = bidang([kasar([[-5, -1], [5, -1], [9, 5], [7.5, 15], [5.5, 47], [-5.5, 47], [-7.5, 15], [-9, 5]], 1.4, 80, 7)], KAYU, { seed: 81, tiap: 46, arah: () => Math.PI / 2, sebar: .12, panjang: [7, 22], lebar: [1, 2.4] });
const cincin = bidang([kasar([[-10, 49], [10, 49], [11, 55], [9, 57], [9, 67], [-9, 67], [-9, 57], [-11, 55]], 1.2, 82, 6)], shift(BINGKAI, -.04, 1), { seed: 83, tiap: 40, arah: () => 0, panjang: [5, 14], lebar: [.8, 2] });
// cincin bingkai sebagai dua paruh, supaya lubangnya benar-benar tembus
const paruh = sisi => {
  const busurnya = r => Array.from({ length: 19 }, (_, i) => { const a = (-90 + i * 10) * RAD; return [sisi * Math.cos(a) * r, PUSAT + Math.sin(a) * r]; });
  return [...kasar(busurnya(LUAR), 1.8, 86 + sisi, 7, true), ...kasar(busurnya(DALAM).reverse(), 1.2, 89 + sisi, 7, true)];
};
const lensa = bidang([paruh(-1), paruh(1)], BINGKAI, { seed: 92, tiap: 36, arah: (x, y) => Math.atan2(y - PUSAT, x) + Math.PI / 2, sebar: .1, panjang: [5, 14], lebar: [.8, 2.2], terang: shift(BINGKAI, .1, 1) });
const kacaBening = lingkar(DALAM + 2, 30, 0, PUSAT);
// sendi bulat menghadap penonton, menutup pertemuan gagang dan bingkai saat lehernya menekuk
const sendi = kasar(lingkar(8.5, 10), 1.2, 93, 5);
const TEBALNYA = tambah(kali(DEPAN, -7), kali(KANAN, 3.5));
const tegakLurus = u => { const a = satu(silang(u, PANDANG)); return titik(a, KANAN) < 0 ? kali(a, -1) : a; };

/* kaca yang melihat: rebah mendatar di atas cekungan, gagangnya menyusul ke leher */
function kaca(out, { x, lompat, condong, lihat, sasaran, arah, geser, penyok, lebar }) {
  const F = [x, 0, lompat], u = [Math.sin(condong), 0, Math.cos(condong)], sv = 1 - penyok, sh = 1 + penyok;
  const m = jepit(lihat);
  const C = antara(tambah(F, kali(u, PUSAT * sv)), [sasaran + geser, -Math.abs(geser) * .5, 62], lihat);
  const b = satu(antara(u, [arah, 0, .2], m));
  const miring = antara(tegakLurus(u), [0, 1, 0], m), a = satu(tambah(miring, kali(b, -titik(miring, b))));
  const gagangnya = kurang(tambah(C, kali(b, (LEHER - PUSAT) * sv)), F), panjang = Math.hypot(...gagangnya), uh = kali(gagangnya, 1 / panjang), ah = tegakLurus(uh);
  const badan = d => ([p, v]) => tambah(tambah(F, d), tambah(kali(ah, p * sh), kali(uh, v * panjang / LEHER)));
  const kepala = d => ([p, v]) => tambah(tambah(C, d), tambah(kali(a, p * sh * lebar), kali(b, (v - PUSAT) * sv)));
  const nol = [0, 0, 0], tebal = antara(TEBALNYA, [0, 0, -5], m);
  const belakang = [['x-g', gagang, badan(TEBALNYA)], ['x-c', cincin, kepala(tebal)], ['x-l', lensa, kepala(tebal)]];
  for (const [k, bd, f] of belakang) out.push([k, jalur(bd.bentuk.map(p => p.map(f))), shift(bd.warna, -.12, 1), 1]);
  out.push(['bening', jalur([kacaBening.map(kepala(nol))]), shift(LANGIT, .085, .9), .55]);
  // yang terlihat lewat lensa: cekungan di bawahnya, diperbesar, dan kosong
  const tampak = jepit((lihat - .45) / .5), besar = ([px, py]) => [py * 1.3, PUSAT + arah * (px - sasaran) * 1.3];
  const c = cekungan[CEKUNG.indexOf(sasaran)];
  [['z-t', tampak ? lingkar(DALAM + 1, 30, 0, PUSAT) : [], ATASNYA], ['z-l', tampak ? c.mulut.map(besar) : [], LUBANG],
    ['z-d', tampak ? c.dinding.map(besar) : [], shift(TANAH_GELAP, -.01, 1)], ['z-b', tampak ? c.bibir.map(besar) : [], shift(ATASNYA, .08, 1)]]
    .forEach(([k, pts, warna]) => out.push([k, jalur([pts.map(kepala(nol))]), warna, +tampak.toFixed(2)]));
  lukis(out, 'gagang', gagang, badan(nol));
  lukis(out, 'lensa', lensa, kepala(nol));
  lukis(out, 'cincin', cincin, kepala(nol));
  const leher = tambah(C, kali(b, (LEHER - PUSAT) * sv));
  out.push(['sendi', jalur([sendi.map(([px, py]) => tambah(leher, tambah(kali(KANAN, px * .79), [0, 0, py])))]), BINGKAI, 1]);
}

/* ---------- waktu ---------- */
const lompatan = (t, a, b, tinggi) => { const p = bagian(t, a, b); return 4 * tinggi * p * (1 - p); };
const balik = (t, a, b) => 1 - .72 * Math.sin(bagian(t, a, b) * Math.PI) ** 2;

export function pose(waktu) {
  const t = bungkus(waktu, LAMA);
  return {
    x: kunci(t, [[.96, -46], [1.32, 30, lurus], [2.32, 30], [2.54, 54, lurus], [2.98, 54], [3.3, -30, lurus], [3.9, -30], [4.12, -46]]),
    lompat: lompatan(t, .96, 1.32, 46) + lompatan(t, 2.32, 2.54, 22) + lompatan(t, 2.98, 3.3, 34) + lompatan(t, 3.9, 4.14, 18),
    condong: RAD * (kunci(t, [[.8, 24], [.95, 10], [1.3, 26], [1.42, 20], [2.28, 20], [2.54, -24], [2.98, -10], [3.28, -20], [3.88, -20], [4.12, 24]])
      + 4 * goyang(t, 4.12, .18, 2)),
    // melihat: lensanya rebah di atas cekungan sasaran lalu menyapu sedikit
    lihat: kunci(t, [[1.38, 0], [1.62, 1, lewat], [2.14, 1], [2.32, 0], [2.52, 0], [2.72, 1, lewat], [2.9, 1], [3.04, 0], [3.26, 0], [3.48, 1, lewat], [3.82, 1], [3.98, 0]]),
    // kanan, lalu berbalik memeriksa yang tengah, lalu kiri; berganti selagi lensanya tegak
    sasaran: CEKUNG[t < 2.42 ? 2 : t < 3.15 ? 1 : 0],
    arah: t < 2.42 ? 1 : -1,
    geser: 9 * goyang(t, 1.64, .48, 4) + 6 * goyang(t, 2.72, .2, 2) + 6 * goyang(t, 3.5, .3, 2),
    penyok: kunci(t, [[.8, 0], [.94, .15], [1.04, -.08], [1.24, 0], [1.35, .14, keluar], [1.5, 0], [2.24, 0], [2.32, .1], [2.42, -.05], [2.56, .11], [2.68, 0], [2.9, 0], [2.98, .15], [3.08, -.08], [3.24, 0], [3.33, .14, keluar], [3.46, 0], [3.84, 0], [3.9, .1], [4, -.05], [4.14, .11], [4.28, 0]]),
    lebar: balik(t, 2.32, 2.54) * balik(t, 3.9, 4.12),
    // tunas pertama di tengah, kedua di ujung kanan; berpindah selagi tersembunyi
    cekung: t < 2.9 ? 1 : 2,
    tunas: kunci(t, [[1.52, 0], [1.76, 1, lewat], [2.02, 1], [2.2, 0, masuk], [3.34, 0], [3.54, 1, lewat], [3.74, 1], [3.9, 0, masuk]]),
    kibas: goyang(t, 1.74, .3, 4) + goyang(t, 3.52, .26, 3)
  };
}

export function bingkai(t) {
  const p = pose(t), out = [...petak];
  const r = 15 * (1 - p.lompat / 110);
  out.push(['kaki', jalur([lingkar(1, 16).map(([x, y]) => tambah([p.x, 0, 0], tambah(kali(KANAN, x * r), kali(DEPAN, y * r * .55))))]), '#1C1626', .32]); // tembus, supaya tidak jadi bercak terang di atas lubang
  tunas(out, cekungan[p.cekung], p.tunas, p.kibas);
  kaca(out, p);
  return out;
}

export default { kotak: '-200 -204 400 328', lama: LAMA, gerak: GERAK, bingkai };
