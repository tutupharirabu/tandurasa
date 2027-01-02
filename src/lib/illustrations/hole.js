/* Halaman tidak ditemukan. Istirahat: petak tanah berlubang dan sekop tertancap. Gerak: bunga ungu mengintip dari
   lubang, menoleh ke kiri dan ke kanan seperti mencari, lalu masuk lagi. */
import { HERO } from '../flowers/data.js';
import { rng } from '../flowers/flower3d.js';
import { shift } from '../flowers/genes.js';
import { ATAS, DEPAN, KANAN, bidang, bungkus, diAtasTanah, goyang, jalur, kali, kasar, keluar, kunci, layar, lewat, lingkar, lukis, masuk, potong, satu, tambah } from './iso.js';
import { tangkai } from './stem.js';

const LAMA = 7.4, GERAK = [.9, 4.3], RAD = Math.PI / 180;

/* ---------- petak tanah ---------- */
const TANAH = '#5A2E12', TANAH_GELAP = '#4B2318', ATASNYA = shift(TANAH, .1, 1), LUBANG = shift(TANAH_GELAP, -.13, 1);
const L = 88, TEBAL = 40;
/* tepi atas keempat sisi bergerigi naik turun, seperti tanah yang digores; sisi atas dan samping memakai titik yang sama */
const gerigi = (z, amp, seed) => kasar([[-L, z], [L, z]], amp, seed, 6, true);
const depanAtas = gerigi(0, 6, 3), kananAtas = gerigi(0, 6, 4);
const coret = { tiap: 90, panjang: [8, 30], lebar: [1, 3.4], sebar: .12 };
const muka = [...depanAtas.map(([x, z]) => [x, -L, z]), ...kananAtas.slice(1).map(([y, z]) => [L, y, z]), ...gerigi(0, 5, 5).reverse().slice(1).map(([x, z]) => [x, L, z]), ...gerigi(0, 5, 6).reverse().slice(1, -1).map(([y, z]) => [-L, y, z])];
const atas = bidang([muka], ATASNYA, { ...coret, seed: 9, terang: shift(ATASNYA, .09, .95) });
const depan = bidang([[...depanAtas, ...gerigi(-TEBAL, 5, 7).reverse()]], TANAH, { ...coret, seed: 21 });
const kanan = bidang([[...kananAtas, ...gerigi(-TEBAL, 5, 8).reverse()]], TANAH_GELAP, { ...coret, seed: 33 });

const H = [-18, -6], RL = 45;
const cincin = kasar(lingkar(RL, 24, H[0], H[1]), 4, 12, 9);
/* dinding dalam di sisi jauh, menipis di kedua ujungnya */
const busur = Array.from({ length: 17 }, (_, i) => { const a = (45 + i * 180 / 16) * RAD; return [H[0] + Math.cos(a) * RL, H[1] + Math.sin(a) * RL, i / 16]; });
const dinding = [...busur.map(([x, y]) => [x, y, 0]), ...busur.map(([x, y, p]) => [x, y, -19 * Math.sin(p * Math.PI)]).reverse()];
const bibir = [...Array.from({ length: 17 }, (_, i) => (225 + i * 180 / 16) * RAD)].map(a => [H[0] + Math.cos(a) * RL, H[1] + Math.sin(a) * RL]);
const bibirLuar = bibir.map(([x, y], i) => { const d = 6 * Math.sin(i / 16 * Math.PI); return [x + DEPAN[0] * d, y + DEPAN[1] * d]; }).reverse();

/* bongkah tanah galian: sisi kiri, sisi kanan, dan muka atas */
const DASAR = -45 * RAD;
function bongkah([x, y, r], i) {
  const R = rng(60 + i), acak = () => .7 + R() * .6, kaki = [], bahu = [];
  for (let k = 0; k < 9; k++) {
    const a = DASAR + (-135 + k * 33.75) * RAD, c = Math.cos(a), s = Math.sin(a), j = acak(), m = r * .6 * acak();
    kaki.push([x + c * r * j, y + s * r * j, 0]); bahu.push([x - 1 + c * m, y + 1 + s * m, r * .5 * acak()]);
  }
  const separuh = (a, b) => [...kaki.slice(a, b), ...bahu.slice(a, b).reverse()];
  return { kiri: separuh(0, 5), kanan: separuh(4, 9), atas: bahu };
}
const jauh = [[-64, 20, 14], [-44, 44, 9], [-20, 50, 15], [12, 46, 7], [-66, -32, 8]].map(bongkah);
/* tanah yang terdesak di kaki bilah */
const dekat = [[36, 21, 9], [49, 31, 6], [70, 43, 11]].map(bongkah);
const gundukan = (out, k, daftar) => {
  out.push([k + 'l', jalur(daftar.map(b => b.kiri)), shift(TANAH, .02, 1), 1],
    [k + 'r', jalur(daftar.map(b => b.kanan)), TANAH_GELAP, 1], [k + 'a', jalur(daftar.map(b => b.atas)), shift(ATASNYA, .06, 1), 1]);
};

/* Penonton melihat ke dalam lubang: yang di bawah permukaan tetap tampak sampai tertutup bibir depan. */
const tepiLayar = cincin.map(([x, y]) => layar([x, y, 0])), tengah = layar([H[0], H[1], 0])[1];
function bibirDepan(X) {
  let y = tengah; // di luar lebar lubang, batasnya kembali ke permukaan tanah
  for (let i = 0; i < tepiLayar.length; i++) {
    const a = tepiLayar[i], b = tepiLayar[(i + 1) % tepiLayar.length];
    if ((a[0] - X) * (b[0] - X) <= 0 && a[0] !== b[0]) y = Math.max(y, a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0]));
  }
  return y;
}
export const terlihat = p => { const [x, y] = layar(p); return Math.max(p[2], bibirDepan(x) - y); };

/* yang tidak bergerak dibangun sekali */
const petak = [];
petak.push(['bayang', jalur([muka.map(([x, y]) => [x + 16, y + 16, -TEBAL - 6])]), shift('#CBE7EA', -.09, 1.1), 1]);
lukis(petak, 'depan', depan, ([x, z]) => [x, -L, z]);
lukis(petak, 'kanan', kanan, ([y, z]) => [L, y, z]);
lukis(petak, 'atas', atas, ([x, y, z = 0]) => [x, y, z]);
petak.push(['lubang', jalur([cincin.map(([x, y]) => [x, y, 0])]), LUBANG, 1], ['dinding', jalur([dinding]), shift(TANAH_GELAP, -.01, 1), 1],
  ['bibir', jalur([[...bibir, ...bibirLuar].map(([x, y]) => [x, y, 0])]), shift(ATASNYA, .08, 1), 1]);
gundukan(petak, 'g', jauh);

/* ---------- sekop ---------- */
const S = [50, 40], BILAH = '#2B3A78', KAYU = '#C99A62', PEGANGAN = '#C8452F';
const tegak = { seed: 70, tiap: 70, arah: () => Math.PI / 2, sebar: .14, panjang: [6, 20], lebar: [1, 2.4] };
const bagianSekop = [
  [[[[-6, -26], [6, -26], [20, -10], [21, 30], [9, 37], [-9, 37], [-21, 30], [-20, -10]]], BILAH],
  [[[[-4.5, 48], [4.5, 48], [4.5, 104], [-4.5, 104]]], KAYU],
  [[[[-8, 34], [8, 34], [5.5, 54], [-5.5, 54]]], shift(BILAH, -.05, 1)],
  [[[[-5, 99], [5, 99], [17, 110], [17, 114], [-17, 114], [-17, 110]], [[-17, 111], [-8, 111], [-8, 124], [-17, 124]], [[8, 111], [17, 111], [17, 124], [8, 124]], [[-17, 121], [17, 121], [17, 131], [-17, 131]]], PEGANGAN]
].map(([bentuk, warna], i) => bidang(bentuk.map((p, k) => kasar(p, 1.8, 80 + i * 5 + k, 7)), warna, { ...tegak, seed: 90 + i * 11 }));
/* kilau bilah: satu goresan terang di kiri */
const kilat = bidang([kasar([[-14, -6], [-10, -10], [-10, 28], [-14, 26]], 1.4, 99, 6)], shift(BILAH, .1, 1), { seed: 98, tiap: 1e9 });
const celah = jalur([lingkar(1, 16).map(([x, y]) => tambah([S[0], S[1], 0], tambah(kali(KANAN, x * 25), kali(DEPAN, y * 5))))]);

function sekop(out, sudut) {
  const s = Math.sin(sudut), c = Math.cos(sudut);
  const peta = tebal => ([a, h]) => tambah(tambah([S[0], S[1], 0], kali(KANAN, a * c + h * s)), tambah(kali(ATAS, h * c - a * s), kali(DEPAN, tebal)));
  out.push(['celah', celah, TANAH_GELAP, 1]);
  bagianSekop.forEach((b, i) => out.push(['sb' + i, jalur(b.bentuk.map(p => potong(p.map(peta(-5))))), shift(b.warna, -.13, 1), 1]));
  bagianSekop.forEach((b, i) => lukis(out, 's' + i, b, peta(0), diAtasTanah));
  lukis(out, 'kilat', kilat, peta(0), diAtasTanah);
}

/* ---------- bunga ---------- */
const ungu = tangkai({ jenis: 'cakram', c: HERO.c, cc: HERO.cc, seed: HERO.seed, r: 39, n: 14, lebarBatang: 7.5, daun: [[.79, 1], [.87, -1]] });
const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];

/* ---------- waktu ---------- */
export function pose(waktu) {
  const t = bungkus(waktu, LAMA);
  return {
    tinggi: kunci(t, [[.95, -90], [1.35, -26, keluar], [1.66, -26], [2.08, 74, lewat], [3.52, 74], [3.74, 64], [4.16, -90, masuk]]),
    toleh: kunci(t, [[2.14, 0], [2.46, -1, lewat], [2.8, -1], [3.18, 1, lewat], [3.48, 1], [3.7, 0]]),
    tunduk: kunci(t, [[3.52, 0], [3.76, 1], [4.16, 1], [4.3, 0]]),
    sekop: (14 + 6 * goyang(t, 1.66, .75, 4) + 5 * goyang(t, 4.04, .26, 2)) * RAD
  };
}

export function bingkai(t) {
  const p = pose(t), out = [...petak];
  const pusat = [H[0] + KANAN[0] * 19 * p.toleh, H[1] + KANAN[1] * 19 * p.toleh, p.tinggi];
  const muka = satu(tambah(rotZ([.5, -.5, .7], p.toleh * 1.15), [0, 0, -.5 * p.tunduk]));
  ungu(out, 'bunga', [H[0], H[1], -150], pusat, muka, { lengkung: -16 * p.toleh + 5, sisa: terlihat });
  sekop(out, p.sekop);
  gundukan(out, 'h', dekat);
  return out;
}

export default { kotak: '-192 -140 384 274', lama: LAMA, gerak: GERAK, bingkai };
