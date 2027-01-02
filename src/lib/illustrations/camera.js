/* Zona foto. Istirahat: kamera instan, cetakan foto di depannya, dan bunga kecil berdiri dari cetakan itu.
   Gerak: bunga merunduk jadi gambar datar, cetakan masuk ke celah, kamera melompat kecil, cetakan keluar lagi,
   lalu bunganya berdiri lagi.
   Cetakan dihitung dalam (u, q): u melintang, q memanjang dari ujung di celah; jaraknya dari bidang celah s = q + geser.
   Yang s-nya negatif sudah di dalam kamera dan dipotong sebelum diproyeksikan. */
import { PRESET } from '../flowers/data.js';
import { shift } from '../flowers/genes.js';
import { KANAN, antara, bidang, bungkus, gelap, goyang, jalur, jepit, kali, kasar, keluar, kunci, lewat, lingkar, lukis, masuk, satu, silang, tambah, terang } from './iso.js';

const LAMA = 7.4, GERAK = [.8, 4.2], RAD = Math.PI / 180, TAU = Math.PI * 2;

/* ---------- warna ---------- */
const BADAN = '#2B3A78', BADAN_ATAS = shift(BADAN, .13, .95), BADAN_KANAN = shift(BADAN, -.075, 1), BADAN_GELAP = shift(BADAN, -.14, 1);
const PELAT = '#F1E2C0', LILA = '#A892E4', BIRU = '#4C7FE0', AKSEN = '#C8452F';
const KERTAS = '#FBF6EA', TEPI = shift(PELAT, -.09, 1.2), FOTO = '#6CC3B1', BAYANG = shift('#E9B93A', -.11, 1.05);

/* ---------- kamera ---------- */
/* persegi panjang bersudut bundar di bidang (x, z), berlawanan jarum jam mulai dari sisi bawah */
function bundar(x0, x1, z0, z1, r, rb = r) {
  const busur = (x, z, j, a) => Array.from({ length: 5 }, (_, i) => [x + Math.cos((a + i * 22.5) * RAD) * j, z + Math.sin((a + i * 22.5) * RAD) * j]);
  return [...busur(x1 - rb, z0 + rb, rb, -90), ...busur(x1 - r, z1 - r, r, 0), ...busur(x0 + r, z1 - r, r, 90), ...busur(x0 + rb, z0 + rb, rb, 180)];
}
const lapis = (warna, poli, peta, coret) => ({ b: bidang([poli], warna, coret), peta });
const mukaY = y => ([x, z]) => [x, y, z];
const coretan = (seed, o) => ({ seed, tiap: 110, panjang: [8, 30], lebar: [1.1, 3.4], sebar: .12, ...o });

/* profil (x, z) yang ditarik ke belakang dari y0 ke y1: pita kanan yang gelap, pita atas yang terang, lalu muka depan */
function balok(profil, y0, y1, seed) {
  const n = profil.length;
  const normal = i => { const a = profil[i % n], b = profil[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; };
  const tampak = Array.from({ length: n }, (_, i) => i).filter(i => { const [x, z] = normal(i); return 2 * x + 1.79 * z > 0; });
  const mulai = tampak[0], akhir = tampak.at(-1) + 1, belah = tampak.find(i => normal(i)[1] > normal(i)[0]);
  const pita = (dari, ke, warna, opsi) => {
    const titik = profil.slice(dari, ke + 1), l = [0];
    for (let i = 1; i < titik.length; i++) l.push(l[i - 1] + Math.hypot(titik[i][0] - titik[i - 1][0], titik[i][1] - titik[i - 1][1]));
    const peta = ([p, y]) => {
      let i = 1;
      while (i < l.length - 1 && l[i] < p) i++;
      const t = jepit((p - l[i - 1]) / (l[i] - l[i - 1] || 1)), a = titik[i - 1], b = titik[i];
      return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    };
    return lapis(warna, [...l.map(p => [p, y0]), ...l.map(p => [p, y1]).reverse()], peta, opsi);
  };
  return [
    pita(mulai, belah, BADAN_KANAN, coretan(seed, { arah: () => Math.PI / 2 })),
    pita(belah, akhir, BADAN_ATAS, coretan(seed + 1, { arah: () => 0 })),
    lapis(BADAN, profil, mukaY(y0), coretan(seed + 2, { arah: () => Math.PI / 2, sebar: .16 }))
  ];
}

const D = 48;
const badan = balok(kasar(bundar(-60, 60, 0, 78, 17, 8), 1.3, 3, 7), 0, D, 10);
const jendela = balok(kasar(bundar(-44, -8, 70, 97, 10, 3), 1, 4, 6), 10, 36, 20);
const pelat = lapis(PELAT, kasar(bundar(-51, 51, 24, 68, 11), 1.3, 5, 7), mukaY(-1), coretan(30, { arah: () => .06, tiap: 130 }));
const CX = -11; // tengah cetakan dan celah
const bibirCelah = lapis(BADAN_ATAS, kasar(bundar(CX - 47, CX + 47, 3, 20, 6), 1, 6, 8), mukaY(-1), coretan(40, { tiap: 1e9 }));
const celah = lapis(BADAN_GELAP, bundar(CX - 45, CX + 45, 8, 16, 3), mukaY(-1.5), coretan(41, { tiap: 1e9 }));
const kaca = lapis(BADAN_GELAP, bundar(-35, -17, 77, 90, 4), mukaY(9), coretan(42, { tiap: 1e9 }));
const kacaDalam = lapis(LILA, bundar(-32.5, -19.5, 79.5, 87.5, 2), mukaY(8.5), coretan(43, { tiap: 1e9 }));

/* lensa: tabung pendek menonjol ke depan */
const L = [10, 46], MAJU = -16, bulat = (r, amp, seed) => kasar(lingkar(r, 20, L[0], L[1]), amp, seed, 6);
const tabung = Array.from({ length: 13 }, (_, i) => (-48 + i * 15) * RAD).map(a => [L[0] + Math.cos(a) * 26.5, L[1] + Math.sin(a) * 26.5]);
const sisiLensa = {
  b: { bentuk: [[...tabung.map(([x, z]) => [x, z, 0]), ...tabung.map(([x, z]) => [x, z, MAJU]).reverse()]], warna: BADAN_KANAN, gores: [[], []] },
  peta: ([x, z, y]) => [x, y - 1, z]
};
const lensa = [
  lapis(BADAN, bulat(27.4, .8, 50), mukaY(MAJU - 1), coretan(51, { tiap: 1e9 })),
  lapis(LILA, bulat(22, 1.2, 52), mukaY(MAJU - 1.5), coretan(53, { tiap: 30, panjang: [4, 11], arah: (x, z) => Math.atan2(z - L[1], x - L[0]) + Math.PI / 2 })),
  lapis(BADAN_GELAP, bulat(15, 1, 54), mukaY(MAJU - 2), coretan(55, { tiap: 1e9 })),
  lapis(BIRU, bulat(7, .8, 56), mukaY(MAJU - 2.5), coretan(57, { tiap: 1e9 }))
];

/* tombol jepret di atas badan */
const T = [32, 22], RT = 12;
const tombolSisi = Array.from({ length: 13 }, (_, i) => (-135 + i * 15) * RAD).map(a => [T[0] + Math.cos(a) * RT, T[1] + Math.sin(a) * RT]);
const tombolAtas = bidang([kasar(lingkar(RT, 16, T[0], T[1]), .9, 60, 5)], terang(AKSEN), coretan(61, { tiap: 45, panjang: [5, 14] }));

/* k: gepeng (negatif berarti meregang), h: tinggi lompatan, tekan: tombol turun.
   Lensa dipisah karena menonjol di atas cetakan, jadi dilukis sesudahnya. */
const ubah = (k, h) => ([x, y, z]) => [x * (1 + .6 * k), y, z * (1 - k) + h];
const pasang = (out, kunciNama, l, T3) => lukis(out, kunciNama, l.b, p => T3(l.peta(p)));
function kamera(out, k, h, tekan) {
  const T3 = ubah(k, h), atas = 87 - tekan;
  badan.forEach((l, i) => pasang(out, 'b' + i, l, T3));
  out.push(['ts', jalur([[...tombolSisi.map(([x, y]) => T3([x, y, 76])), ...tombolSisi.map(([x, y]) => T3([x, y, atas])).reverse()]]), gelap(AKSEN), 1]);
  lukis(out, 'ta', tombolAtas, ([x, y]) => T3([x, y, atas]));
  jendela.forEach((l, i) => pasang(out, 'j' + i, l, T3));
  [kaca, kacaDalam, pelat, bibirCelah, celah].forEach((l, i) => pasang(out, 'm' + i, l, T3));
  return out;
}
function moncong(out, k, h) {
  [sisiLensa, ...lensa].forEach((l, i) => pasang(out, 'l' + i, l, ubah(k, h)));
  return out;
}
const kameraDiam = kamera([], 0, 0, 0), moncongDiam = moncong([], 0, 0);

/* ---------- cetakan ---------- */
const PANJANG = 128, DUDUK = -14, MASUK = -(PANJANG + 4);
const tinggi = s => { const p = jepit(s / 36); return 1.6 + 10.4 * (1 - p * p * (3 - 2 * p)); };
const luarCelah = p => -p[1];
const diCetakan = (geser, naik) => ([u, q]) => { const s = q + geser; return [CX + u, -s, tinggi(s) + naik]; };
const lembarTepi = kasar([[-43, 4], [-39, 0], [39, 0], [43, 4], [43, PANJANG - 4], [39, PANJANG], [-39, PANJANG], [-43, PANJANG - 4]], 1.4, 70, 6);
const kertas = bidang([lembarTepi], KERTAS, coretan(71, { tiap: 150, arah: () => Math.PI / 2, terang: '#FFFFFF', gelap: PELAT }));
const foto = bidang([kasar([[-35, 9], [35, 9], [35, 105], [-35, 105]], 1.6, 72, 6)], FOTO, coretan(73, { tiap: 95, arah: () => Math.PI / 2, sebar: .2 }));

/* ---------- bunga, digambar datar dalam (u, v): v ke atas dari pangkal batang ---------- */
const TINGGI = 54, KECIL = .74, PANGKAL = 97;
const MERAH = PRESET['hibiscus-rosa-sinensis'].c, DAUN = '#17805A', BATANG = '#0F6B4B';
const putar = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const kelopak = (n, r, w, offset, seed) => Array.from({ length: n }, (_, i) => kasar(
  [[2, -w * .22], [r * .6, -w / 2], [r * .92, -w * .34], [r, 0], [r * .92, w * .34], [r * .6, w / 2], [2, w * .22]].map(p => { const [x, y] = putar(p, offset + i / n * TAU); return [x, y + TINGGI]; }), 1.8, seed + i, 5));
const radial = (x, y) => Math.atan2(y - TINGGI, x);
const kuas = (seed, o) => ({ seed, tiap: 34, arah: radial, panjang: [5, 15], lebar: [.8, 2.2], sebar: .2, ...o });
const helai = ke => kasar([[0, 0], [8, -8], [18, -8], [27, 1], [17, 8], [7, 6]].map(p => { const [x, y] = putar(p, .5); return [2 + x * ke, 13 + (ke > 0 ? 0 : 9) + y]; }), 1.4, 80 + ke, 5);
const bagianBunga = [
  bidang([kasar([[-4, 0], [4, 0], [6.5, 20], [4, TINGGI], [-3, TINGGI], [-.5, 20]], 1, 81, 6)], BATANG, kuas(82, { arah: () => Math.PI / 2, tiap: 60 })),
  bidang([helai(1), helai(-1)], DAUN, kuas(83, { arah: (x) => x > 0 ? .5 : -.5 })),
  bidang(kelopak(6, 31, 27, Math.PI / 2, 90), MERAH[0], kuas(84, { terang: MERAH[1] })),
  bidang(kelopak(6, 21, 17, Math.PI / 2 + Math.PI / 6, 100), MERAH[1], kuas(85, { gelap: MERAH[0] })),
  bidang([kasar(lingkar(10, 12, 0, TINGGI), 1.4, 110, 4)], '#F9B61E', kuas(86, { tiap: 16, panjang: [3, 6] })),
  bidang([kasar(lingkar(4, 8, 0, TINGGI), .8, 111, 3)], '#F7C9A0', { seed: 87, tiap: 1e9 })
];
const NAIK = silang(satu([.5, -.5, .72]), KANAN); // sumbu tegak bidang muka bunga

/* m: 0 berdiri, 1 rata di cetakan; regang: memanjang saat melompat keluar; miring: goyangan */
function bunga(out, awalan, geser, m, regang, miring, sisa) {
  const s = PANGKAL + geser, pangkal = [CX, -s, tinggi(s) + 2], datar = diCetakan(geser, 2);
  const peta = ([u, v]) => {
    const x = u * (1 - regang * .5) + miring * v * v / TINGGI, y = v * (1 + regang);
    const tegak = tambah(pangkal, tambah(kali(KANAN, x), kali(NAIK, y)));
    return m ? antara(tegak, datar([u * KECIL, PANGKAL - v * KECIL]), m) : tegak;
  };
  bagianBunga.forEach((b, i) => lukis(out, awalan + i, b, peta, sisa));
}
const tiada = () => -1;
const lukisCetakan = (out, k, pts, warna, peta) => lukis(out, k, { bentuk: [pts], warna, gores: [[], []] }, peta, luarCelah);

/* ---------- waktu ---------- */
export function pose(waktu) {
  const t = bungkus(waktu, LAMA);
  return {
    datar: kunci(t, [[.98, 0], [1.34, 1, masuk], [3.22, 1], [3.66, 0, lewat]]),
    regang: kunci(t, [[.8, 0], [.98, .14, keluar], [1.22, 0]]) + .2 * goyang(t, 3.3, .9, 4),
    miring: .2 * goyang(t, 3.52, .66, 3),
    geser: kunci(t, [[1.38, DUDUK], [1.86, MASUK], [2.74, MASUK], [3.24, DUDUK, lewat]]),
    gepeng: kunci(t, [[1.9, 0], [2.06, .12, keluar], [2.16, -.07], [2.34, -.02], [2.5, 0], [2.57, .13, keluar], [2.72, 0]]) + .03 * goyang(t, 2.72, .36, 2),
    lompat: kunci(t, [[2.08, 0], [2.3, 17, keluar], [2.5, 0, masuk]]),
    tekan: kunci(t, [[1.9, 0], [2.04, 7, keluar], [2.34, 0]])
  };
}

/* satu bayangan: alas kamera dan cetakan, searah putarnya supaya tumpang tindihnya tidak berlubang */
const alas = bundar(-60, 60, -2, D + 2, 14);

export function bingkai(t) {
  const p = pose(t), out = [], g = p.geser;
  const susut = 1 - p.lompat / 90, geserBayang = kali(KANAN, 11);
  const kaki = alas.map(([x, y]) => tambah([x * susut, D / 2 + (y - D / 2) * susut, 0], geserBayang));
  const jejak = lembarTepi.map(([u, q]) => [CX + u + 5, -(q + g) + 1, 0]).reverse();
  const jejakLuar = jejak.some(v => v[1] < 0) ? jejak.map(v => [v[0], Math.min(0, v[1]), 0]) : [];
  out.push(['bayang', jalur([kaki, jejakLuar]), BAYANG, 1]);

  const diam = !(p.gepeng || p.lompat || p.tekan);
  if (diam) out.push(...kameraDiam);
  else kamera(out, p.gepeng, p.lompat, p.tekan);

  lukisCetakan(out, 'te', lembarTepi, TEPI, diCetakan(g, -1.6));
  lukis(out, 'kt', kertas, diCetakan(g, 0), luarCelah);
  lukis(out, 'fo', foto, diCetakan(g, .5), luarCelah);
  lukisCetakan(out, 'bb', lingkar(18 * Math.max(0, 1 - p.datar), 16, 9, PANGKAL - 8), shift(FOTO, -.12, 1.05), diCetakan(g, .9));
  // gambar datar ada di bawah lensa, bunga yang berdiri di atasnya; dua daftar supaya urutan kuncinya tetap
  const rata = p.datar >= 1;
  bunga(out, 'f', g, p.datar, p.regang, p.miring, rata ? luarCelah : tiada);
  if (diam) out.push(...moncongDiam);
  else moncong(out, p.gepeng, p.lompat);
  bunga(out, 'F', g, p.datar, p.regang, p.miring, rata ? tiada : luarCelah);
  return out;
}

export default { kotak: '-191 -154 330 228', lama: LAMA, gerak: GERAK, bingkai };
