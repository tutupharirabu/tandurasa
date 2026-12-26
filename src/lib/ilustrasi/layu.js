/* Layar gagal dibuka atau 3D tidak bisa digambar. Istirahat: bunga layu di pot, satu kelopak sudah jatuh.
   Gerak: bunganya pelan mencoba mengangkat kepala sampai setengah, gemetar, lalu turun lagi ke posisi semula.
   Dipasang di lima latar berbeda, jadi bayangannya tinta tipis, bukan campuran warna satu latar. */
import { shift } from '../bunga/genes.js';
import { ATAS, DEPAN, KANAN, PANDANG, bidang, bungkus, goyang, jalur, kali, kasar, kunci, lingkar, lukis, satu, silang, tambah, terang, titik, kurang } from './iso.js';

const LAMA = 7.6, GERAK = [.9, 4.3], RAD = Math.PI / 180, TAU = Math.PI * 2;
const BAYANG = '#1C1626';
const lantai = (a, b, z = 0) => [KANAN[0] * a + DEPAN[0] * b, KANAN[1] * a + DEPAN[1] * b, z]; // a ke kanan layar, b ke penonton

/* ---------- pot ---------- */
const POT = '#C8452F', H = 88, HB = 66, RL = 62, RD = 50, ZT = H - 13;
const DALAMNYA = (H - ZT) / .632; // turunnya tanah, diukur di bidang bibir
const jari = z => 39 + 14 * z / HB;
/* sisi tegak digambar terbentang: u = panjang busur dari garis depan, z = tinggi */
const selubung = (u, z, r, acuan) => { const a = u / acuan; return lantai(Math.sin(a) * r, Math.cos(a) * r, z); };
const tegak = (seed, o) => ({ seed, tiap: 80, arah: () => Math.PI / 2, sebar: .12, panjang: [7, 22], lebar: [1, 2.8], ...o });
function pita(a0, a1, z0, z1, acuan, warna, seed, o) {
  const u0 = a0 * RAD * acuan, u1 = a1 * RAD * acuan;
  return bidang([kasar([[u0, z0], [u1, z0], [u1, z1], [u0, z1]], 2.2, seed, 6)], warna, tegak(seed + 1, o));
}
const badan = pita(-85, 85, 0, HB, 50, POT, 3);
const badanKanan = pita(16, 84, 1, HB, 50, shift(POT, -.085, 1.05), 9);
const bawahBibir = pita(-85, 85, HB - 8, HB + 2, 50, shift(POT, -.13, 1.05), 15, { tiap: 1e9 });
const bibir = pita(-90, 90, HB, H + 1.6, RL, shift(POT, .025, 1), 21, { panjang: [5, 15] });
const bibirKanan = pita(20, 89, HB + 1, H + 1, RL, shift(POT, -.07, 1.05), 27, { panjang: [5, 15] });

const bulat = (r, amp, seed, n = 36) => kasar(lingkar(r, n), amp, seed, 6);
const LUAR = bulat(RL, 1.8, 31), DALAM = bulat(RD, 1.4, 33);
/* permukaan bibir: cincin, supaya goresannya tidak masuk ke mulut pot */
const atasBibir = bidang([[...LUAR, LUAR[0], DALAM[0], ...DALAM.slice().reverse()]], shift(POT, .11, .92), { seed: 35, tiap: 55, arah: (x, y) => Math.atan2(y, x) + Math.PI / 2, sebar: .1, panjang: [6, 14], lebar: [.8, 2.2] });
/* dinding dalam = isi mulut pot; goresannya tegak di layar (sumbu b) dan tertutup tanah di bagian depan */
const dalamPot = bidang([DALAM], shift(POT, -.17, .85), { seed: 41, tiap: 70, arah: () => Math.PI / 2, sebar: .12, panjang: [5, 13], lebar: [1, 2.6] });

/* Tanah hanya tampak lewat mulut pot: irisan mulut dengan mulut yang diturunkan sedalam tanahnya.
   Bentuknya digambar langsung di bidang bibir, jadi bibir depan menutupnya tanpa potongan tiap bingkai. */
const busur = (cy, dari, sampai) => Array.from({ length: 15 }, (_, i) => { const a = dari + (sampai - dari) * i / 14; return [Math.cos(a) * (RD - 1), cy + Math.sin(a) * (RD - 1)]; });
const A0 = Math.asin(DALAMNYA / 2 / (RD - 1));
const TANAH = '#5A2E12';
const tanah = bidang([kasar([...busur(0, A0, Math.PI - A0), ...busur(DALAMNYA, Math.PI + A0, TAU - A0).slice(1, -1)], 1.2, 45, 6)], TANAH, { seed: 47, tiap: 70, arah: () => .15, sebar: .5, panjang: [5, 14], lebar: [1, 3] });
const gumpal = bidang([[-30, 18, 6], [-13, 37, 4.5], [18, 8, 5.5], [27, 29, 4], [-4, -2, 4.5], [6, 33, 3.5]].map(([x, y, r], i) => kasar(lingkar(r, 7, x, y), 2.2, 50 + i, 4)), shift(TANAH, .09, 1), { seed: 57, tiap: 30, panjang: [3, 7] });

/* yang tidak bergerak dibangun sekali */
const petak = [];
petak.push(['bayang', jalur([lingkar(54, 40).map(([a, b]) => lantai(a + 13, b + 3))]), BAYANG, .2]);
const dinding = r => ([u, z]) => selubung(u, z, r ?? jari(z), 50);
lukis(petak, 'badan', badan, dinding());
lukis(petak, 'badanr', badanKanan, dinding());
lukis(petak, 'bawah', bawahBibir, dinding());
lukis(petak, 'bibir', bibir, ([u, z]) => selubung(u, z, RL, RL));
lukis(petak, 'bibirr', bibirKanan, ([u, z]) => selubung(u, z, RL, RL));
lukis(petak, 'atas', atasBibir, ([a, b]) => lantai(a, b, H));
lukis(petak, 'dalam', dalamPot, ([a, b]) => lantai(a, b, H));
lukis(petak, 'tanah', tanah, ([a, b]) => lantai(a, b, H));
lukis(petak, 'gumpal', gumpal, ([a, b]) => lantai(a, b, H));

/* ---------- kelopak ---------- */
const MERAH_MUDA = '#EC5FA3', PUCAT = '#F9A3C8', PLUM = '#8E1246';
/* kelopak terbentang: u dari pangkal ke ujung (0..1), v melintang (-.5..5) */
const bentukKelopak = (len, w, seed) => kasar([[0, -.26], [.3, -.47], [.7, -.5], [.93, -.3], [.88, -.02], [1, .24], [.74, .48], [.32, .46], [0, .26]].map(([u, v]) => [u * len, v * w]), 1.6, seed, 5);
const gurat = seed => ({ seed, tiap: 36, arah: () => 0, sebar: .14, panjang: [6, 19], lebar: [.7, 2.1] });

/* lapis belakang lebih gelap; satu tempat di tiap lapis kosong: kelopak yang sudah jatuh */
const lapis = (jumlah, offset, hilang, warna, o, len, w, seed) => Array.from({ length: jumlah }, (_, i) => {
  const sudut = offset + i * 360 / jumlah, p = len * (.9 + .2 * ((i * 7 + seed) % 5) / 4);
  return { sudut: sudut * RAD, len: p, b: bidang([bentukKelopak(p, w, seed + i)], warna, { ...gurat(seed + 20 + i), ...o }) };
}).filter((_, i) => i !== hilang);
const BELAKANG_ = lapis(10, 18, 8, shift(MERAH_MUDA, -.11, 1.02), { terang: MERAH_MUDA, gelap: PLUM }, 40, 21, 61);
const DEPAN_ = lapis(10, 0, 9, MERAH_MUDA, { terang: PUCAT, gelap: shift(MERAH_MUDA, -.13, 1.05) }, 35, 19, 101);
const cakramBunga = bidang([kasar(lingkar(13.5, 14), 2.2, 130, 5)], '#5A0F1F', { seed: 131, tiap: 17, arah: (x, y) => Math.atan2(y, x), panjang: [3, 6], terang: '#7A1838' });
const serbuk = bidang([[0, 0], [-7, 2], [6, 4], [3, -7], [-4, -6], [-1, 8], [8, -2]].map(([x, y], i) => kasar(lingkar(2.1, 5, x, y), 1, 140 + i, 3)), '#F2B53C', { seed: 141, tiap: 1e9 });

/* banyak bidang sewarna menjadi tiga path saja */
function tumpuk(out, k, daftar) {
  const b = daftar[0][0];
  out.push([k, daftar.map(([x, f]) => jalur(x.bentuk.map(p => p.map(f)))).join(''), b.warna, 1],
    [k + '-g', daftar.map(([x, f]) => jalur(x.gores[0].map(p => p.map(f)))).join(''), b.gelap, .7],
    [k + '-t', daftar.map(([x, f]) => jalur(x.gores[1].map(p => p.map(f)))).join(''), b.terang, .65]);
}

/* ---------- batang dan daun ---------- */
const BATANG = '#35A07A', DAUN = '#2A8C69'; // warna di tangkai.js
const ARAH = satu(tambah(KANAN, kali(DEPAN, .3))); // ke mana kepalanya merunduk
const PANGKAL = lantai(-12, 0, ZT), PANJANG = 186, N = 28;
const halus = p => p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p);

/* batang yang panjangnya tetap: sudut dari tegak bertambah ke arah ujung sampai `ujung` radian */
function batang(ujung) {
  const titikTitik = [PANGKAL];
  let p = PANGKAL;
  for (let i = 1; i <= N; i++) {
    const s = (i - .5) / N, a = -.14 + (ujung + .14) * halus((s - .3) / .7) ** 1.15;
    p = tambah(p, tambah(kali(ARAH, Math.sin(a) * PANJANG / N), [0, 0, Math.cos(a) * PANJANG / N]));
    titikTitik.push(p);
  }
  return titikTitik;
}
const garis = (p, i) => satu(kurang(p[Math.min(N, i + 1)], p[Math.max(0, i - 1)]));
function lukisBatang(out, p) {
  const kiri = [], kanan = [], sinar = [], balik = [];
  p.forEach((q, i) => {
    /* tidak dibalik supaya "menghadap kanan": itu memuntir pitanya di puncak lengkungan */
    const sisi = satu(silang(garis(p, i), PANDANG)), w = 4.6 - 1.3 * i / N;
    kiri.push(tambah(q, kali(sisi, -w))); kanan.unshift(tambah(q, kali(sisi, w)));
    sinar.push(tambah(q, kali(sisi, -w * .72))); balik.unshift(tambah(q, kali(sisi, -w * .1)));
  });
  out.push(['batang', jalur([kiri.concat(kanan)]), BATANG, 1], ['batang-t', jalur([sinar.concat(balik)]), terang(BATANG), .85]);
}

/* tanah yang mengumpul menutup pangkal batang */
const kaki = [];
lukis(kaki, 'kaki', bidang([kasar([[-11, 1], [-6, -4], [4, -4.5], [11, 0], [7, 4], [-4, 5]], 1.6, 180, 4)], shift(TANAH, .09, 1), { seed: 181, tiap: 26, panjang: [3, 7] }), ([a, b]) => tambah(PANGKAL, lantai(a, b)));

/* daun: dua belah, dibentang di (u sepanjang tulang, v melintang), lalu tulangnya dilengkungkan ke bawah */
const belah = (ke, warna, seed) => bidang([kasar([[0, 0], [9, 8.5], [24, 13], [42, 10], [60, 0], [42, -1.8], [20, -1.8]].map(([u, v]) => [u, v * ke]), 1.7, seed, 5)], warna, { seed: seed + 1, tiap: 34, arah: () => .3 * ke, panjang: [6, 16] });
const belahan = [belah(1, DAUN, 150), belah(-1, shift(DAUN, .09, .95), 160)];
function daun(out, k, p, i, keluar, naik, jatuh, skala) {
  const q = p[i], h = satu([keluar[0], keluar[1], 0]), lintang = satu(silang(ATAS, h));
  /* tulang daun: sudut terhadap datar turun dari `naik` sebanyak `jatuh` radian sepanjang daun */
  const tulang = [q];
  let r = q;
  for (let j = 1; j <= 8; j++) { const a = naik - jatuh * ((j - .5) / 8) ** .9; r = tambah(r, tambah(kali(h, Math.cos(a) * 7.5), [0, 0, Math.sin(a) * 7.5])); tulang.push(r); }
  const peta = ([u, v]) => {
    const x = Math.max(0, Math.min(7.999, u / 7.5)), j = x | 0, f = x - j, a = tulang[j], b = tulang[j + 1];
    /* lebar daun selalu tegak lurus pandangan, supaya helainya tidak menipis jadi garis */
    let s = satu(silang(PANDANG, kurang(b, a))); if (titik(s, lintang) < 0) s = kali(s, -1);
    return [0, 1, 2].map(n => q[n] + (a[n] + (b[n] - a[n]) * f - q[n]) * skala + s[n] * v * skala);
  };
  belahan.forEach((b, n) => lukis(out, k + n, b, peta));
}

/* ---------- kepala ---------- */
function kepala(out, p, angkat, miring) {
  const ujung = p[N], arah = satu(kurang(p[N], p[N - 3]));
  const n = satu(tambah(tambah(kali(arah, .92), kali(PANDANG, 1.12)), kali(DEPAN, .1)));
  const atas0 = satu(kurang(ATAS, kali(n, titik(n, ATAS)))), samping0 = silang(atas0, n), sm = titik(samping0, KANAN) < 0 ? kali(samping0, -1) : samping0;
  const c = Math.cos(miring), s = Math.sin(miring), a = tambah(kali(sm, c), kali(atas0, s)), b = tambah(kali(atas0, c), kali(sm, -s));
  const pusat = tambah(ujung, kali(arah, 6)), lemas = .6 - .3 * angkat;
  const helai = (k, tebal) => {
    const radial = tambah(kali(a, Math.cos(k.sudut)), kali(b, Math.sin(k.sudut))), lintang = silang(n, radial);
    return [k.b, ([u, v]) => {
      /* kelopak atas merunduk lebih sedikit: kalau penuh, ia terlihat dari samping dan tinggal serpihan */
      const t = u / k.len, maju = 7 + u * (.96 - .2 * t), turun = lemas * t * t * k.len * (1 - .5 * Math.max(0, radial[2])), mundur = tebal - .2 * u * t;
      return [0, 1, 2].map(i => pusat[i] + radial[i] * maju + lintang[i] * v * (1 - .12 * t) + n[i] * mundur - (i === 2 ? turun : 0));
    }];
  };
  tumpuk(out, 'kb', BELAKANG_.map(k => helai(k, 0)));
  tumpuk(out, 'kd', DEPAN_.map(k => helai(k, 3)));
  const muka = ([u, v]) => [0, 1, 2].map(i => pusat[i] + a[i] * u + b[i] * v + n[i] * 7);
  lukis(out, 'cakram', cakramBunga, muka);
  lukis(out, 'serbuk', serbuk, muka);
}

/* ---------- kelopak yang jatuh ---------- */
const jatuh = bidang([bentukKelopak(38, 27, 170)], MERAH_MUDA, { ...gurat(171), tiap: 28, terang: PUCAT, gelap: shift(MERAH_MUDA, -.13, 1.05) });
const diLantai = (geser, angkatUjung) => ([u, v]) => { const a = -38 * RAD, t = u / 38; return lantai(68 + Math.cos(a) * u - Math.sin(a) * v + geser, 60 + Math.sin(a) * u + Math.cos(a) * v + geser * .5, angkatUjung * t * t); };
const gugur = [['bayangk', jalur([jatuh.bentuk[0].map(diLantai(4, 0))]), BAYANG, .2]];
lukis(gugur, 'gugur', jatuh, diLantai(0, 9));

/* ---------- waktu ---------- */
export function pose(waktu) {
  const t = bungkus(waktu, LAMA), g = (t - 2.05) / 1.05;
  return {
    angkat: kunci(t, [[.9, 0], [2.35, 1], [2.95, .93], [3.95, -.07], [4.3, 0]]),
    getar: g > 0 && g < 1 ? Math.sin(g * Math.PI) * Math.sin(g * TAU * 3.5) : 0,
    desah: goyang(t, 3.85, .45, 2)
  };
}

export function bingkai(t) {
  const { angkat, getar, desah } = pose(t), out = [...petak];
  const p = batang(2.95 - 1.15 * angkat + .05 * getar);
  lukisBatang(out, p);
  out.push(...kaki);
  daun(out, 'dl', p, 7, tambah(kali(KANAN, -1), kali(DEPAN, .35)), .42 + .34 * angkat + .04 * getar, 2 - .35 * angkat, 1.08);
  daun(out, 'dr', p, 11, tambah(kali(KANAN, 1), kali(DEPAN, .75)), -.05 + .42 * angkat - .05 * getar, 1.55 - .25 * angkat, .85);
  kepala(out, p, angkat, -.16 + .1 * angkat + .05 * getar - .05 * desah);
  out.push(...gugur);
  return out;
}

export default { kotak: '-102 -232 246 284', lama: LAMA, gerak: GERAK, bingkai };
