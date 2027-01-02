/* Layar silangkan yang belum punya dua bunga. Dua pot tanah liat berisi tanah.
   `satu`: bunga di pot kiri mencondong, mengintip pot kanan yang kosong; pot itu melompat menjawab, lalu bunganya
   menatap penonton, menunggu pasangan. `kosong`: dua pot melompat bergantian lalu saling menengok ke dalam. */
import { PAPERS } from '../flowers/bouquet.js';
import { PRESET } from '../flowers/data.js';
import { rng } from '../flowers/flower3d.js';
import { shift } from '../flowers/genes.js';
import { DEPAN, KANAN, PANDANG, bagian, bidang, bungkus, gelap, gores, jalur, jepit, keluar, kunci, lewat, lingkar, lukis, satu as arahkan, tambah, terang, titik } from './iso.js';
import { tangkai } from './stem.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, LAMA = 7.4;

/* ---------- ukuran dan warna ---------- */
// badan mengerucut dari RB ke RT, lalu bibir tebal berjari-jari RR dengan lubang RI
const RB = 25, RT = 33, RR = 41, RI = 32, H = 64, TEBAL = 16, BADAN = H - TEBAL, DALAM = 11, JARAK = 60;
const BATA = PAPERS[2][1];
const W = {
  badanKiri: shift(BATA, -.005, 1), badanKanan: shift(BATA, -.115, 1.04), lekuk: shift(BATA, -.175, 1.02),
  bibirKiri: shift(BATA, .035, 1), bibirKanan: shift(BATA, -.075, 1.03), bibirAtas: shift(BATA, .11, .92), dinding: shift(BATA, -.17, .86)
};
const TANAH = '#5A2E12', TANAH_GELAP = '#4B2318';
const BAYANG = shift('#3E0B1B', -.07, 1);

/* ---------- tepi tidak rata ---------- */
const N = 40, LANGKAH = TAU / N;
const acak = (seed, amp) => { const R = rng(seed); return Array.from({ length: N }, () => (R() - .5) * amp); };
const goyah = (g, a) => { const x = a / LANGKAH, i = Math.floor(x), u = g[(i % N + N) % N]; return u + (g[((i + 1) % N + N) % N] - u) * (x - i); };
/* busur di permukaan pot, dalam koordinat pot [depan, kanan, tinggi], dari sudut a ke b */
function busur(r, z, a, b, g) {
  const out = [], tambahkan = s => { const e = goyah(g, s); out.push([Math.cos(s) * (r + e), Math.sin(s) * (r + e), z + e * .7]); };
  tambahkan(a);
  for (let i = Math.floor(a / LANGKAH) + 1; i * LANGKAH < b; i++) tambahkan(i * LANGKAH);
  tambahkan(b);
  return out;
}
const pita = (r0, z0, r1, z1, a, b, g0, g1) => busur(r0, z0, a, b, g0).concat(busur(r1, z1, a, b, g1).reverse());

/* goresan di sisi lengkung: digambar pada lembaran (sudut × r, tinggi), lalu disimpan sebagai [sudut, tinggi] */
const BELAH = .12;
function goresSisi(r, z0, z1, seed, opsi) {
  return [[-2.2, BELAH], [BELAH, 2.2]].map(([a, b], sisi) => gores([[a * r, z0], [b * r, z0], [b * r, z1], [a * r, z1]], { seed: seed + sisi * 13, ...opsi })
    .map(nada => nada.map(poli => ({ p: poli.map(([u, z]) => [u / r, z]), s: poli.reduce((n, q) => n + q[0], 0) / poli.length / r }))));
}

/* ---------- satu pot: bahan yang tidak berubah ---------- */
const cincinAtas = lingkar(RI + 1.5, 28).concat([[RI + 1.5, 0]], lingkar(RR - 1.5, 28).concat([[RR - 1.5, 0]]).reverse());
function bahan(seed) {
  const R = rng(seed + 9), atasBibir = acak(seed + 3, 2);
  return {
    kaki: acak(seed, 2), leher: acak(seed + 1, 1.6), bawahBibir: acak(seed + 2, 2.2), atasBibir, mulut: acak(seed + 4, 1.2), tanah: acak(seed + 5, 2.4),
    badan: goresSisi(RT - 1, 3, BADAN - 1, seed + 11, { tiap: 64, arah: () => Math.PI / 2, sebar: .22, panjang: [8, 26], lebar: [1, 3] }),
    bibir: goresSisi(RR - .5, BADAN + 2.5, H - 2.5, seed + 31, { tiap: 46, arah: () => 0, sebar: .1, panjang: [7, 22], lebar: [.9, 2.4] }),
    atas: { // diisi cakram penuh (mulutnya ditimpa tanah), goresannya hanya di cincin
      ...bidang([cincinAtas], W.bibirAtas, { seed: seed + 51, tiap: 52, arah: (x, y) => Math.atan2(y, x) + Math.PI / 2, sebar: .08, panjang: [5, 13], lebar: [.8, 1.9] }),
      bentuk: [busur(RR, 0, 0, TAU, atasBibir)]
    },
    urug: gores(lingkar(RI - 1, 20), { seed: seed + 61, tiap: 46, arah: () => Math.PI / 2, sebar: 1.1, panjang: [3, 10], lebar: [1.2, 3.2] }),
    remah: Array.from({ length: 6 }, (_, i) => {
      const a = R() * TAU, r = 16 + R() * 11;
      return lingkar(1.6 + R() * 1.8, 5 + i % 2, Math.cos(a) * r - 5, Math.sin(a) * r);
    }),
    cekung: cekung(R)
  };
}

/* koordinat pot ke dunia: gepeng atau melar, miring bertumpu pada tepi alasnya, lalu diangkat */
function letak(c, { miring, s, naik }) {
  const lebar = 1 / Math.sqrt(s), tumpu = Math.sign(miring) * RB * lebar, cos = Math.cos(miring), sin = Math.sin(miring);
  const peta = ([d, k, z = 0]) => {
    const kk = k * lebar - tumpu, zz = z * s, x = c + tumpu + kk * cos + zz * sin;
    return [KANAN[0] * x + DEPAN[0] * d * lebar, KANAN[1] * x + DEPAN[1] * d * lebar, -kk * sin + zz * cos + naik];
  };
  // arah ke penonton dilihat dari dalam pot: menentukan sisi mana yang tampak
  const vz = titik(PANDANG, [0, 0, 1]), v = [titik(PANDANG, DEPAN) / lebar, -sin * vz / lebar, cos * vz / s];
  return { peta, v };
}

function sisiPot(out, nama, [kiri, kanan], warnaKiri, warnaKanan, lo, hi, peta, radius) {
  [[kiri, warnaKiri], [kanan, warnaKanan]].forEach(([nada, warna], sisi) => nada.forEach((daftar, i) => {
    const d = jalur(daftar.filter(g => g.s > lo + .05 && g.s < hi - .05).map(g => g.p.map(([a, z]) => { const r = radius(z); return peta([Math.cos(a) * r, Math.sin(a) * r, z]); })));
    out.push([nama + sisi + (i ? 't' : 'g'), d, i ? terang(warna) : gelap(warna), i ? .65 : .7]);
  }));
}

function pot(out, n, b, c, gaya) {
  const { peta, v } = letak(c, gaya), dunia = poli => poli.map(peta);
  const condong = Math.atan2(v[1], v[0]), datar = Math.hypot(v[0], v[1]);
  const tampak = m => { const setengah = Math.acos(m * v[2] / datar); return [condong - setengah, condong + setengah]; };
  const [lo, hi] = tampak((RT - RB) / BADAN), [blo, bhi] = tampak(0);
  const radius = z => RB + (RT - RB) * z / BADAN;

  out.push([n + 'B', jalur([dunia(pita(RB, 0, RT, BADAN + 3, lo, hi, b.kaki, b.leher))]), W.badanKanan, 1],
    [n + 'Bk', jalur([dunia(pita(RB, 0, RT, BADAN + 3, lo, BELAH, b.kaki, b.leher))]), W.badanKiri, 1]);
  sisiPot(out, n + 'Bs', b.badan, W.badanKiri, W.badanKanan, lo, hi, peta, radius);
  // bayang bibir pada badan: yang membuat bibirnya terbaca menonjol
  out.push([n + 'L', jalur([dunia(pita(radius(BADAN - 6), BADAN - 6, RT, BADAN + 2, lo, hi, b.leher, b.leher))]), W.lekuk, 1],
    [n + 'R', jalur([dunia(pita(RR - 1, BADAN, RR, H, blo, bhi, b.bawahBibir, b.atasBibir))]), W.bibirKanan, 1],
    [n + 'Rk', jalur([dunia(pita(RR - 1, BADAN, RR, H, blo, BELAH, b.bawahBibir, b.atasBibir))]), W.bibirKiri, 1]);
  sisiPot(out, n + 'Rs', b.bibir, W.bibirKiri, W.bibirKanan, blo, bhi, peta, () => RR - .8);

  lukis(out, n + 'A', b.atas, ([x, y]) => peta([x, y, H]));

  /* isi: mulut pot diwarnai tanah, lalu dinding dalam sisi jauh menutup bagian yang lebih tinggi dari tanah */
  const geser = [DALAM * v[0] / v[2], DALAM * v[1] / v[2]], dasar = H - DALAM;
  out.push([n + 'T', jalur([dunia(busur(RI, H, 0, TAU, b.mulut))]), TANAH, 1]);
  const lubang = p => RI * RI - (p[0] + geser[0]) ** 2 - (p[1] + geser[1]) ** 2;
  const urug = ([x, y]) => [x, y, dasar];
  const saring = poli => { const q = poli.map(urug); return q.every(p => lubang(p) >= 0) ? dunia(q) : q.every(p => lubang(p) < 0) ? [] : dunia(potongLubang(q, lubang)); };
  out.push([n + 'Tg', jalur(b.urug[0].map(saring)), TANAH_GELAP, 1], [n + 'Tt', jalur(b.urug[1].map(saring)), shift(TANAH, .09, 1), .75],
    [n + 'Tr', jalur(b.remah.map(saring)), shift(TANAH, .12, 1), 1]);

  const L = Math.hypot(geser[0], geser[1]), arah = Math.atan2(geser[1], geser[0]), a = Math.acos(L / (2 * RI));
  const tepiTanah = Array.from({ length: 15 }, (_, i) => {
    const s = arah + Math.PI + a - i / 14 * 2 * a, r = RI + goyah(b.tanah, s) * Math.sin(i / 14 * Math.PI);
    return [geser[0] + Math.cos(s) * r, geser[1] + Math.sin(s) * r, H];
  });
  out.push([n + 'D', jalur([dunia(busur(RI, H, arah + a, arah + TAU - a, b.mulut).concat(tepiTanah))]), W.dinding, 1]);
  return { peta, dasar };
}

/* potong dua titik cukup lurus: goresannya kecil, selisih ke lengkung mulut tidak terlihat */
function potongLubang(pts, sisa) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], u = sisa(a), v = sisa(b);
    if (u >= 0) out.push(a);
    if (u >= 0 === v >= 0) continue;
    const t = u / (u - v);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]]);
  }
  return out;
}

const BIBIR_CEKUNG = shift(TANAH, .1, 1), LUBANG_CEKUNG = shift(TANAH_GELAP, -.045, 1);
/* lekuk tanam yang dangkal: cekungan gelap dengan tanah terdesak hanya di sisi depannya */
function cekung(R) {
  const lonjong = r => lingkar(r, 16).map(([x, y]) => { const e = 1 + (R() - .5) * .22; return [x * e, y * e]; });
  const luar = lonjong(14.5), dalam = lonjong(10);
  // titik lingkaran ke-12 sampai ke-4 adalah separuh yang menghadap penonton (depan positif)
  const depan = p => Array.from({ length: 9 }, (_, i) => p[(12 + i) % 16]);
  return [depan(luar).concat(depan(dalam).reverse()), dalam];
}
function cekungan(out, n, b, { peta, dasar }) {
  const [bibir, lekuk] = b.cekung.map(p => jalur([p.map(([x, y]) => peta([x, y, dasar]))]));
  out.push([n + 'C', lekuk, LUBANG_CEKUNG, 1], [n + 'Cb', bibir, BIBIR_CEKUNG, 1]);
}

const bayang = (c, { naik, s }) => {
  const k = (1 - naik / 110) / Math.sqrt(s);
  return lingkar((RB + 12) * k, 24).map(([x, y]) => tambah([KANAN[0] * (c + 10), KANAN[1] * (c + 10), 0], [x, y, 0]));
};

/* ---------- gerak pot ---------- */
/* ancang-ancang gepeng, meluncur melar, mendarat gepeng, lalu kembali */
function lompat(t, mulai, tinggi) {
  const p = bagian(t, mulai + .16, mulai + .58);
  return {
    s: kunci(t, [[mulai, 1], [mulai + .15, .82, keluar], [mulai + .23, 1.13, keluar], [mulai + .4, 1], [mulai + .54, 1.07], [mulai + .63, .83, keluar], [mulai + .76, 1.06], [mulai + .9, 1]]),
    naik: 4 * tinggi * p * (1 - p)
  };
}

const DIAM = { miring: 0, s: 1, naik: 0 };
const KIRI = bahan(100), KANAN_POT = bahan(400);

function duaPot(out, kiri, kanan) {
  out.push(['bayang', jalur([bayang(-JARAK, kiri), bayang(JARAK, kanan)]), BAYANG, 1]);
  return [pot(out, 'p', KIRI, -JARAK, kiri), pot(out, 'q', KANAN_POT, JARAK, kanan)];
}

/* ---------- tanpa bunga ---------- */
function bingkaiKosong(waktu) {
  const t = bungkus(waktu, LAMA), out = [];
  const miring = kunci(t, [[2.22, 0], [2.6, 15, lewat], [2.82, 15], [2.96, 10], [3.12, 16, keluar], [3.34, 16], [3.76, 0, lewat]]) * RAD;
  const [kiri, kanan] = duaPot(out, { ...lompat(t, .8, 34), miring }, { ...lompat(t, 1.3, 34), miring: -miring });
  cekungan(out, 'p', KIRI, kiri);
  cekungan(out, 'q', KANAN_POT, kanan);
  return out;
}

/* ---------- satu bunga ---------- */
const BUNGA = PRESET['helianthus-annuus'];
const bunga = tangkai({ jenis: 'cakram', c: BUNGA.c, cc: BUNGA.cc, seed: BUNGA.seed, r: 32, n: 13, lebarBatang: 7.5, daun: [[.43, -1], [.6, 1]] });
/* [waktu, [kanan dari tengah pot kiri, depan, tinggi], [muka: kanan, depan, atas], easing] */
const POSE = [
  [.8, [-4, 6, 136], [-.08, .66, .75]],
  [1.04, [-13, 6, 132], [-.22, .62, .75]],
  [1.56, [88, 10, 118], [.6, .78, -.18], lewat],
  [1.76, [92, 10, 108], [.58, .74, -.34]],
  [2.02, [87, 10, 117], [.6, .78, -.18]],
  [2.34, [30, 8, 145], [.66, .74, .1], keluar],
  [2.7, [30, 8, 140], [.62, .76, -.08]],
  [3.04, [3, 12, 138], [0, .846, .535], lewat],
  [3.24, [3, 14, 128], [0, .97, .2]],
  [3.44, [3, 12, 138], [0, .846, .535], keluar],
  [3.68, [3, 12, 138], [0, .846, .535]],
  [4.14, [-4, 6, 136], [-.08, .66, .75]]
];
const JALUR_POSE = [1, 2].map(bagianPose => [0, 1, 2].map(i => POSE.map(p => [p[0], p[bagianPose][i], p[3]])));
/* gundukan kecil yang memeluk pangkal batang: separuh depan di permukaan tanah, lalu punggungnya */
const GUNDUK = [...Array.from({ length: 9 }, (_, i) => [Math.sin(i / 8 * Math.PI) * 8 + 1, -Math.cos(i / 8 * Math.PI) * 14, 0]),
  [1, 9, 4], [2, 4, 7.5], [2, -2, 6], [1, -8, 5.5]];

function bingkaiSatu(waktu) {
  const t = bungkus(waktu, LAMA), out = [];
  const lompatan = lompat(t, 1.96, 24);
  const [kiri, kanan] = duaPot(out,
    { ...DIAM, miring: kunci(t, [[.8, 0], [1.04, -2.5], [1.56, 6, lewat], [2.02, 6], [2.34, -3, keluar], [2.7, 0]]) * RAD },
    { ...lompatan, miring: kunci(t, [[2.1, 0], [2.34, -11, keluar], [2.54, -3], [2.72, 3], [2.9, 0]]) * RAD });
  cekungan(out, 'q', KANAN_POT, kanan);

  const [[k, d, z], [mk, md, mz]] = JALUR_POSE.map(j => j.map(daftar => kunci(t, daftar)));
  const x = k - JARAK, pusat = [KANAN[0] * x + DEPAN[0] * d, KANAN[1] * x + DEPAN[1] * d, z];
  const muka = arahkan([KANAN[0] * mk + DEPAN[0] * md, KANAN[1] * mk + DEPAN[1] * md, mz]);
  bunga(out, 'f', kiri.peta([0, 0, kiri.dasar]), pusat, muka, { lengkung: 7 - 23 * jepit(k / 88) });
  out.push(['gunduk', jalur([GUNDUK.map(([a, b, c]) => kiri.peta([a, b, kiri.dasar + c]))]), BIBIR_CEKUNG, 1]);
  return out;
}

/* kotak keduanya sama, supaya gambar tidak meloncat saat jumlah bunga berubah */
const KOTAK = '-144 -188 288 222';
export const kosong = { kotak: KOTAK, lama: LAMA, gerak: [.8, 4.1], bingkai: bingkaiKosong };
export const satu = { kotak: KOTAK, lama: LAMA, gerak: [.8, 4.2], bingkai: bingkaiSatu };
