/* Kebijakan privasi. Istirahat: bunga ungu berdiri di peti benih yang terbuka, gemboknya menggantung.
   Gerak: ia menengok kiri dan kanan, menunduk ke dalam, tutupnya jatuh dan gemboknya terkunci; tak lama kemudian
   gemboknya lepas, tutupnya mengintip lalu terbuka, dan bunganya berdiri lagi. */
import { PAPERS, TISSUES } from '../flowers/bouquet.js';
import { HERO } from '../flowers/data.js';
import { shift } from '../flowers/genes.js';
import { DEPAN, KANAN, PANDANG, bidang, bungkus, goyang, jalur, kali, kasar, keluar, kunci, lewat, lingkar, lipat, lukis, masuk, satu, tambah, titik } from './iso.js';
import { tangkai } from './stem.js';

const RAD = Math.PI / 180, LAMA = 7.8, GERAK = [.8, 4.3];

/* ---------- ukuran dan warna ---------- */
const P = 58, Q = 37, TINGGI = 60, DINDING = 6, URUG = 24, TEBAL = 12, LEBIH = 2, PANJANG = 2 * Q + LEBIH;
const KAYU = PAPERS[0][1], BESI = PAPERS[3][1], KUNING = TISSUES[2][1], PELAT = shift(KUNING, -.17, 1.02);
const W = { depan: shift(KAYU, -.015, 1), kanan: shift(KAYU, -.115, 1.03), atas: shift(KAYU, .055, .95), dalam: shift(KAYU, -.2, .95), tutup: shift(KAYU, -.06, 1), sela: shift(KAYU, -.19, 1) };
const TANAH = '#5A2E12', BAYANG = shift('#CBE7EA', -.09, 1.1);

const kotak = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const papan = (a, b, c, d, warna, seed, amp = 2) => bidang([kasar(kotak(a, b, c, d), amp, seed, 9)], warna, { seed: seed + 1, tiap: 78, arah: () => 0, sebar: .08, panjang: [9, 30], lebar: [1, 2.8] });
const sela = (a, b, daftar) => daftar.map(z => lipat([a, z], [b, z + .6], 2));

/* ---------- badan peti ---------- */
const depan = papan(-P, P, 0, TINGGI, W.depan, 10), kanan = papan(-Q, Q, 0, TINGGI, W.kanan, 20);
const selaDepan = sela(-P + 3, P - 3, [20, 40]), selaKanan = sela(-Q + 3, Q - 3, [20, 40]);
const tanah = bidang([kotak(-P + DINDING, P - DINDING, -Q + DINDING, Q - DINDING)], TANAH, { seed: 31, tiap: 60, arah: () => 0, sebar: 1.4, panjang: [4, 12], lebar: [1.2, 3] });
const A = P - DINDING, B = Q - DINDING;
const diTepi = daftar => daftar.map(k => k.map(([x, y]) => [x, y, TINGGI]));
const TEPI_JAUH = diTepi([kotak(-P, P, B, Q), kotak(-P, -A, -Q, Q)]), TEPI_DEKAT = diTepi([kotak(-P, P, -Q, -B), kotak(A, P, -Q, Q)]);
const BADAN = [[-P, -Q, 0], [P, -Q, 0], [P, Q, 0], [P, Q, TINGGI], [P, -Q, TINGGI], [-P, -Q, TINGGI]];

/* ---------- tutup, dalam koordinat [x, jauh dari engsel, tebal] ---------- */
const X = P + LEBIH;
const tutupDalam = papan(-X, X, 0, PANJANG, W.tutup, 40), tutupAtas = papan(-X, X, 0, PANJANG, W.atas, 50), tutupDepan = papan(-X, X, 0, TEBAL, shift(KAYU, .015, 1), 60, 1.4), tutupKanan = papan(0, PANJANG, 0, TEBAL, W.kanan, 70, 1.4);
const selaTutup = sela(-X + 3, X - 3, [PANJANG / 3, PANJANG * 2 / 3]);
const lidah = kasar(kotak(-9, 9, -13, TEBAL - 2), 1.2, 80, 6);

/* ---------- gembok, dalam koordinat [mendatar, tegak] dari titik gantungnya ---------- */
const GANTUNG = 57, BADAN_ATAS = -20, BADAN_BAWAH = -45, LG = 17;
const busur = (r, n = 12) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * r, -12 + Math.sin(i / n * Math.PI) * r]);
const LENGKUNG = [[12, -21], ...busur(12), [-12, -34], [-7, -34], ...busur(7).reverse(), [7, -21]];
const muka = bidang([kasar([[-LG + 4, BADAN_ATAS], [LG - 4, BADAN_ATAS], [LG, BADAN_ATAS - 4], [LG, BADAN_BAWAH + 5], [LG - 5, BADAN_BAWAH], [-LG + 5, BADAN_BAWAH], [-LG, BADAN_BAWAH + 5], [-LG, BADAN_ATAS - 4]], 1, 90, 7)], KUNING, { seed: 91, tiap: 40, arah: () => 0, sebar: .12, panjang: [6, 18], lebar: [.9, 2.2] });
const LUBANG_KUNCI = [lingkar(4, 10, 0, -30), [[-1.8, -31], [1.8, -31], [3, -40], [-3, -40]]];

const bunga = tangkai({ jenis: 'cakram', c: HERO.c, cc: HERO.cc, seed: HERO.seed, r: 32, n: 14, lebarBatang: 7, daun: [[.5, -1], [.66, 1]] });

/* ---------- waktu ---------- */
function pose(waktu) {
  const t = bungkus(waktu, LAMA);
  return {
    geser: kunci(t, [[.8, 0], [1.04, -20, lewat], [1.22, -20], [1.46, 20, lewat], [1.62, 20], [1.76, 0]]),
    toleh: kunci(t, [[.8, 0], [1.02, -.75, keluar], [1.22, -.75], [1.44, .75, keluar], [1.62, .75], [1.76, 0]]),
    tengadah: kunci(t, [[1.7, .55], [1.96, 2.2], [3.8, 2.2], [4.1, .55]]),
    turun: kunci(t, [[1.64, 0], [1.76, -7, keluar], [1.98, 88, masuk], [3.8, 88], [4.2, 0, lewat]]),
    buka: RAD * kunci(t, [[1.92, 104], [2.14, 0, masuk], [2.22, 8, keluar], [2.31, 0, masuk], [3.46, 0], [3.58, 13, keluar], [3.72, 9], [3.98, 104, lewat]]),
    pampat: kunci(t, [[2.12, 1], [2.18, .92, keluar], [2.34, 1.03], [2.46, 1], [3.6, 1], [3.72, .95], [3.86, 1.04], [4.04, 1]]),
    lepas: kunci(t, [[2.42, 10], [2.5, 0, masuk], [3.28, 0], [3.36, 10, lewat]]),
    ayun: RAD * (6 * goyang(t, 2.14, .28, 2) + 10 * goyang(t, 2.5, .6, 4) + 8 * goyang(t, 3.3, .5, 3))
  };
}

function lukisTutup(out, buka, dunia) {
  const c = Math.cos(buka), s = Math.sin(buka), di = (x, v, n) => dunia([x, Q - v * c + n * s, TINGGI + v * s + n * c]);
  const tampakAtas = titik([0, s, c], PANDANG) > 0, tampakUjung = titik([0, -c, s], PANDANG) > 0;
  // sisi yang membelakangi penonton tetap didaftarkan, tapi kosong
  const sisi = (nama, b, f, tampak) => { const isi = []; lukis(isi, nama, b, f); isi.forEach(q => { if (!tampak) q[1] = ''; out.push(q); }); };
  // alas lurus di bawah sisi-sisinya, supaya tepi yang tidak rata tidak menyisakan celah
  const n0 = tampakAtas ? TEBAL : 0;
  out.push(['t-alas', jalur([[[-X, 0, n0], [X, 0, n0], [X, PANJANG, n0], [-X, PANJANG, n0]], [[X, 0, 0], [X, PANJANG, 0], [X, PANJANG, TEBAL], [X, 0, TEBAL]], ...(tampakUjung ? [[[-X, PANJANG, 0], [X, PANJANG, 0], [X, PANJANG, TEBAL], [-X, PANJANG, TEBAL]]] : [])].map(k => k.map(q => di(...q)))), W.kanan, 1]);
  sisi('t-dalam', tutupDalam, ([x, v]) => di(x, v, 0), !tampakAtas);
  sisi('t-atas', tutupAtas, ([x, v]) => di(x, v, TEBAL), tampakAtas);
  out.push(['t-sela', jalur(selaTutup.map(g => g.map(([x, v]) => di(x, v, tampakAtas ? TEBAL : 0)))), W.sela, .75]);
  sisi('t-kanan', tutupKanan, ([v, n]) => di(X, v, n), true);
  sisi('t-depan', tutupDepan, ([x, n]) => di(x, PANJANG, n), tampakUjung);
  out.push(['t-lidah', jalur([lidah.map(([x, n]) => di(x, PANJANG + 1, n))]), PELAT, 1]);
}

function lukisGembok(out, ayun, lepas, dunia) {
  const c = Math.cos(ayun), s = Math.sin(ayun);
  const di = (u, w, maju) => dunia([u * c - w * s, -Q - maju, GANTUNG + u * s + w * c]), badan = maju => ([u, w]) => di(u, w - lepas, maju);
  const depannya = badan(13), belakang = badan(2);
  out.push(['g-sisi', jalur([[[LG, BADAN_ATAS - 4], [LG, BADAN_BAWAH + 5]].map(depannya).concat([[LG, BADAN_BAWAH + 5], [LG, BADAN_ATAS - 4]].map(belakang))]), PELAT, 1],
    ['g-atas', jalur([[[-LG + 4, BADAN_ATAS], [LG - 4, BADAN_ATAS], [LG, BADAN_ATAS - 4]].map(depannya).concat([[LG, BADAN_ATAS - 4], [LG - 4, BADAN_ATAS], [-LG + 4, BADAN_ATAS]].map(belakang))]), shift(KUNING, .06, .8), 1],
    ['g-lengkung-b', jalur([LENGKUNG.map(([u, w]) => di(u, w, 5))]), shift(BESI, -.07, 1), 1],
    ['g-lengkung', jalur([LENGKUNG.map(([u, w]) => di(u, w, 8.5))]), shift(BESI, .05, 1), 1]);
  lukis(out, 'g-muka', muka, depannya);
  out.push(['g-kunci', jalur(LUBANG_KUNCI.map(p => p.map(depannya))), '#1C1626', 1]);
}

export function bingkai(waktu) {
  const p = pose(waktu), out = [], dunia = ([x, y, z]) => [x, y, z * p.pampat], terbuka = p.buka >= 90 * RAD;
  out.push(['bayang', jalur([[[-P + 12, -Q + 12, 0], [P + 16, -Q + 12, 0], [P + 16, Q + 14, 0], [-P + 12, Q + 14, 0]]]), BAYANG, 1]);
  if (terbuka) lukisTutup(out, p.buka, dunia);

  /* bagian dalam: dua dinding jauh, tanah, lalu tepi yang ada di belakang bunga */
  out.push(['d-belakang', jalur([[[-A, B, URUG], [A, B, URUG], [A, B, TINGGI], [-A, B, TINGGI]].map(dunia)]), W.dalam, 1],
    ['d-kiri', jalur([[[-A, -B, URUG], [-A, B, URUG], [-A, B, TINGGI], [-A, -B, TINGGI]].map(dunia)]), shift(W.dalam, .05, 1), 1]);
  lukis(out, 'tanah', tanah, ([x, y]) => dunia([x, y, URUG]));
  out.push(['tepi-jauh', jalur(TEPI_JAUH.map(k => k.map(dunia))), W.atas, 1]);

  const pusat = tambah(tambah(kali(KANAN, p.geser), kali(DEPAN, 4)), [0, 0, 130 - p.turun]);
  const hadap = satu(tambah(tambah(kali(KANAN, p.toleh), DEPAN), [0, 0, p.tengadah]));
  bunga(out, 'b', [0, 0, URUG - p.turun], pusat, hadap, { lengkung: 7, sisa: q => q[2] - URUG });

  out.push(['badan', jalur([BADAN.map(dunia)]), W.kanan, 1]);
  lukis(out, 'kanan', kanan, ([y, z]) => dunia([P, y, z]));
  lukis(out, 'depan', depan, ([x, z]) => dunia([x, -Q, z]));
  out.push(['sela', jalur(selaDepan.map(g => g.map(([x, z]) => dunia([x, -Q, z]))).concat(selaKanan.map(g => g.map(([y, z]) => dunia([P, y, z]))))), W.sela, .8],
    ['tepi-dekat', jalur(TEPI_DEKAT.map(k => k.map(dunia))), W.atas, 1]);
  if (!terbuka) lukisTutup(out, p.buka, dunia);
  lukisGembok(out, p.ayun, p.lepas, dunia);
  return out;
}

export default { kotak: '-126 -204 252 278', lama: LAMA, gerak: GERAK, bingkai };
