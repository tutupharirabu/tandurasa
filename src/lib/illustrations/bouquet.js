/* Layar buket kosong. Istirahat: tiga tangkai di dalam corong kertas. Gerak: tangkai melompat keluar, pita lepas,
   corong terbuka jadi lembaran, digulung lagi, lalu semuanya kembali.
   Kertasnya juring: titik (s, sudut) di lembaran digulung menjadi kerucut setengah-sudut `beta`;
   90 derajat berarti rata di lantai. Panjang garis miringnya tetap, jadi gulungannya seperti kertas sungguhan. */
import { PAPERS, TISSUES } from '../flowers/bouquet.js';
import { PRESET } from '../flowers/data.js';
import { mix, shift } from '../flowers/genes.js';
import { ATAS, DEPAN, KANAN, PANDANG, antara, bagian, bidang, bungkus, gelap, goyang, gores, jalur, kali, kasar, keluar, kunci, lewat, lingkar, lipat, lukis, mulus, satu, silang, tambah, terang, titik } from './iso.js';
import { tangkai } from './stem.js';

const RAD = Math.PI / 180, SETENGAH = 116 * RAD, GULUNG = 35 * RAD, BELAKANG = 135 * RAD, DEPANNYA = -45 * RAD;
const LAMA = 7.4, GERAK = [.8, 4.2], TERBANG = [.46, .5];

/* ---------- lembaran ---------- */
const polar = (s, a) => [s * Math.sin(a), s * Math.cos(a)];
/* tepi luar: sudut dan jari-jari yang sedikit tercabik, urut menurut sudut */
function tepi(sudut, amp, seed) {
  const pts = kasar(sudut.map(([a, s]) => polar(s, a * RAD)), amp, seed, 5.5, true);
  return pts.map(([x, y]) => [Math.atan2(x, y), Math.hypot(x, y)]).sort((a, b) => a[0] - b[0]);
}
const jari = (t, a) => {
  if (a <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (a <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (a - t[i - 1][0]) / (t[i][0] - t[i - 1][0] || 1);
  return t.at(-1)[1];
};
const dalam = (a, b, s) => Array.from({ length: 13 }, (_, i) => [a + (b - a) * i / 12, s]); // busur dekat ikatan
const juring = (t, a, b) => [[a, jari(t, a)], ...t.filter(p => p[0] > a && p[0] < b), [b, jari(t, b)]];

function lembar(t, seed, lipatan) {
  const bentuk = [...t.map(([a, s]) => polar(s, a)), ...dalam(t.at(-1)[0], t[0][0], 26).map(([a, s]) => polar(s, a))];
  return [0, 1].map(sisi => {
    const [g, tr] = gores(bentuk, { seed: seed + sisi * 31, tiap: 90, arah: (x, y) => Math.atan2(y, x), panjang: [8, 28], lebar: [.8, 2.9] });
    for (const [a, b, w] of lipatan) g.push(lipat(polar(a[1], a[0] * RAD), polar(b[1], b[0] * RAD), w));
    // tiap goresan disimpan dalam (sudut, s) beserta sudut tengahnya, untuk menentukan bagian mana yang memuatnya
    return [g, tr].map(daftar => daftar.map(poli => { const p = poli.map(([x, y]) => [Math.atan2(x, y), Math.hypot(x, y)]); return { p, a: p.reduce((n, q) => n + q[0], 0) / p.length }; }));
  });
}

const KERTAS = PAPERS[0][1], TISU = TISSUES[0][1];
const TK = tepi([[-116, 150], [-95, 122], [-72, 162], [-38, 148], [0, 186], [38, 148], [72, 162], [95, 122], [116, 146]], 3.6, 5);
const TT = tepi(Array.from({ length: 11 }, (_, i) => [-70 + i * 14, 150 - 30 * (Math.abs(i - 5) / 5) ** 1.6 + (i % 2 ? -9 : 8)]), 3, 6);
const LK = lembar(TK, 11, [[[-38, 144], [-7, 34], 2.8], [[38, 144], [7, 34], 2.8], [[0, 180], [0, 62], 2.4], [[-76, 152], [-44, 30], 2.8], [[76, 152], [44, 30], 2.8]]);
const LT = lembar(TT, 71, [-56, -28, 0, 28, 56].map(a => [[a, jari(TT, a * RAD) - 4], [a * .55, 62], 2.4]));
LK[1][1].push({ a: -112 * RAD, p: lipat(polar(146, -112.5 * RAD), polar(30, -111 * RAD), 6.5).map(([x, y]) => [Math.atan2(x, y), Math.hypot(x, y)]) });
const warnaKertas = { isi: shift(KERTAS, -.105, 1.05), rata: shift(KERTAS, .02, 1), kiri: shift(KERTAS, .015, 1), kanan: shift(KERTAS, -.095, 1.06) };
const warnaTisu = { isi: shift(TISU, -.07, 1.05), rata: TISU, kiri: shift(TISU, -.035, 1), kanan: shift(TISU, -.1, 1.05) };

/* ---------- pita, ekor kertas, tangkai ---------- */
const PITA = shift(TISU, -.13, 1.25), SIMPUL = shift(PITA, -.11, 1.05);
const cermin = p => p.map(([x, y]) => [-x, y]);
const sayap = [[-2, 3], [-13, 15], [-29, 16], [-35, 3], [-29, -9], [-15, -8], [-3, -3]];
const juntai = [[-3, -3], [-17, -37], [-11, -33], [-4, -41], [3, -5]];
const pitaBidang = bidang([kasar(juntai, 1.6, 41, 7), kasar(cermin(juntai).map(([x, y]) => [x * 1.15, y * .9]).reverse(), 1.6, 42, 7), kasar(sayap, 2, 43, 7), kasar(cermin(sayap).reverse(), 2, 44, 7)], PITA, { seed: 45, tiap: 55, arah: (x, y) => Math.atan2(y, x), panjang: [6, 18] });
for (const k of [-1, 1]) pitaBidang.gores[0].push(lipat([4 * k, 1], [27 * k, 6], 1.8), lipat([4 * k, -1], [26 * k, -5], 1.8));
const simpul = bidang([kasar(lingkar(7.5, 9), 1.6, 46, 5)], SIMPUL, { seed: 47, tiap: 24, panjang: [4, 9] });
// mulai di atas gerigi kakinya, supaya goresannya tidak keluar dari kertas
const ekorGores = gores([[-100, 12], [100, 12], [100, 56], [-100, 56]], { seed: 51, tiap: 170, arah: () => Math.PI / 2, sebar: .3, panjang: [8, 26] });

const bunga = (slug, o) => ({ c: PRESET[slug].c, cc: PRESET[slug].cc, seed: PRESET[slug].seed, ...o });
const lantai = (x, y) => tambah(kali(KANAN, x), kali(DEPAN, y));
/* urutan keluar: kamboja, tulip, matahari; masuk lagi: matahari dulu karena paling belakang */
const TANGKAI = [
  { k: 'k', r: 33, lompat: 270, pergi: 1, pulang: 3.24, kepala: [33, 24, 118], lantai: lantai(116, 62), hadap: [.55, -.55, .62], lengkung: 7, gambar: tangkai(bunga('plumeria-rubra', { jenis: 'kamboja', r: 34, daun: [[.3, -1], [.52, -1]] })) },
  { k: 'u', r: 27, lompat: 270, pergi: 1.14, pulang: 3.08, kepala: [-48, -34, 114], lantai: lantai(-116, 64), hadap: [.3, -.7, .6], lengkung: -9, gambar: tangkai(bunga('tulipa-gesneriana', { jenis: 'cawan', r: 33, daun: [[.3, 1], [.52, 1]] })) },
  { k: 'm', r: 36, lompat: 150, pergi: 1.28, pulang: 2.92, kepala: [-14, 10, 165], lantai: lantai(4, 116), hadap: [.42, -.55, .72], lengkung: 6, gambar: tangkai(bunga('helianthus-annuus', { jenis: 'cakram', r: 37, n: 13 })) }
].map(f => ({ ...f, panjang: Math.hypot(f.kepala[0], f.kepala[1], f.kepala[2] - 34), arahLantai: satu(f.lantai) }));

/* Jejak di lantai: lingkaran saat jadi corong, melebar mengikuti juring kertas saat rata. */
const JEJAK = Array.from({ length: 48 }, (_, i) => {
  const psi = i / 48 * 2 * Math.PI, a = Math.atan2(Math.sin(psi - BELAKANG), Math.cos(psi - BELAKANG));
  return [Math.cos(psi), Math.sin(psi), Math.abs(a) <= SETENGAH ? jari(TK, a) : 34];
});

/* ---------- waktu ---------- */
export function pose(waktu) {
  const t = bungkus(waktu, LAMA);
  let beta = kunci(t, [[1.7, 35], [1.82, 32.5], [2.2, 90], [2.28, 85, keluar], [2.36, 90], [2.44, 90], [2.94, 35, lewat]]);
  const tangkaian = TANGKAI.map(f => {
    const pergi = bagian(t, f.pergi, f.pergi + TERBANG[0]), pulang = bagian(t, f.pulang, f.pulang + TERBANG[1]);
    beta += 2.6 * goyang(t, f.pulang + TERBANG[1], .3, 2);
    return { p: pergi - pulang, goyang: .14 * goyang(t, f.pulang + TERBANG[1], .42) + .07 * goyang(t, f.pergi + TERBANG[0], .3, 2) };
  });
  return {
    beta: beta * RAD,
    angkat: kunci(t, [[.8, 0], [.95, -7, keluar], [1.08, 4], [1.2, 0]]),
    pita: bagian(t, 1.44, 1.76) - bagian(t, 2.84, 3.14),
    tangkai: tangkaian
  };
}

export function bingkai(t) {
  const { beta, angkat, pita, tangkai: tt } = pose(t), sb = Math.sin(beta), cb = Math.cos(beta);
  const c = Math.max(0, Math.min(1, (Math.PI / 2 - beta) / (Math.PI / 2 - GULUNG))), datar = 1 - c, za = 34 * c + angkat * c;
  const titikKertas = (a, s, lapis = 0) => {
    const phi = BELAKANG + a / sb, r = s * sb * (1 - .035 * c * a / SETENGAH) - lapis;
    return [r * Math.cos(phi), r * Math.sin(phi), za + s * cb + lapis * .2];
  };
  const peta = ([a, s]) => titikKertas(a, s);
  // bagian yang sisi luarnya menghadap penonton; sisanya terlihat sisi dalamnya
  const k = PANDANG[2] / Math.hypot(PANDANG[0], PANDANG[1]) * Math.tan(beta), batas = Math.min(SETENGAH, (Math.PI - (k < 1 ? Math.acos(k) : 0)) * sb);
  const out = [], smin = 4 + 22 * c;

  const juringan = (kunciNama, t, set, warna, a, b, muat, dari = smin) => {
    if (b - a < .02) { out.push([kunciNama, '', warna, 1], [kunciNama + '-g', '', warna, .7], [kunciNama + '-t', '', warna, .65]); return; }
    const goresan = set.map(d => jalur(d.filter(muat).map(g => g.p.map(peta))));
    out.push([kunciNama, jalur([[...juring(t, a, b), ...dalam(b, a, dari)].map(peta)]), warna, 1], [kunciNama + '-g', goresan[0], gelap(warna), .7], [kunciNama + '-t', goresan[1], terang(warna), .65]);
  };

  // bayangan: satu bentuk halus, sedikit ke kanan
  const geser = kali(KANAN, 12 * c + 6);
  out.push(['bayang', jalur([JEJAK.map(([x, y, r]) => { const j = r * .97 * datar + 62 * c; return [x * j + geser[0], y * j + geser[1], 0]; })]), '#0C4A39', 1]);

  const rt = 30 * sb, zt = za + 30 * cb, ekor = c > .04;
  const dinding = (a, z) => { const phi = DEPANNYA + a * RAD, r = (rt + 18 * c * (1 - z / (zt || 1))) * Math.min(1, c * 2.5); return [r * Math.cos(phi), r * Math.sin(phi), z]; };
  // mulut ekor, di belakang semua lembaran: hanya terlihat di celah dekat ikatan selagi corongnya melebar
  out.push(['e0', ekor ? jalur([Array.from({ length: 16 }, (_, i) => dinding(i * 22.5, zt))]) : '', warnaKertas.isi, 1]);

  const dalamKertas = mix(warnaKertas.isi, warnaKertas.rata, datar), dalamTisu = mix(warnaTisu.isi, warnaTisu.rata, datar);
  juringan('kd', TK, LK[0], dalamKertas, Math.max(TK[0][0], -batas), Math.min(TK.at(-1)[0], batas), g => Math.abs(g.a) <= batas, 2);
  juringan('td', TT, LT[0], dalamTisu, Math.max(TT[0][0], -batas), Math.min(TT.at(-1)[0], batas), g => Math.abs(g.a) <= batas, 2);

  /* tangkai */
  const dasar = [0, 0, za + 34], didalam = [], diluar = [];
  TANGKAI.forEach((f, i) => {
    const { p, goyang: g } = tt[i], m = mulus(p);
    const kepala = [f.kepala[0], f.kepala[1], f.kepala[2] - 34], arahDiam = satu(kepala);
    const ujung = tambah(f.lantai, [0, 0, 7]), pangkalLantai = kali(f.arahLantai, Math.hypot(f.lantai[0], f.lantai[1]) - f.panjang);
    const pangkal = tambah(antara(dasar, tambah(pangkalLantai, [0, 0, 4]), p), [0, 0, f.lompat * p * (1 - p)]);
    let arah = satu(antara(arahDiam, f.arahLantai, m));
    if (g) arah = tambah(tambah(kali(arah, Math.cos(g)), kali(silang(PANDANG, arah), Math.sin(g))), kali(PANDANG, titik(PANDANG, arah) * (1 - Math.cos(g))));
    const pusat = p >= 1 ? ujung : tambah(pangkal, kali(arah, f.panjang)), hadap = satu(antara(f.hadap, ATAS, m));
    (p < .34 ? didalam : diluar).push({ f, p, pangkal, pusat, hadap, dalamnya: titik(pusat, PANDANG) });
  });
  const lukisTangkai = x => x.f.gambar(out, x.f.k, x.pangkal, x.pusat, x.hadap, { lengkung: x.f.lengkung * (1 - x.p) });
  // bayangan bunga hanya saat ada di luar buket
  TANGKAI.forEach(f => {
    const x = diluar.find(d => d.f === f);
    const r = x ? f.r * (.95 - Math.min(.55, x.pusat[2] / 360)) : 0;
    out.push([f.k + 'z', x ? jalur([lingkar(r, 14).map(([a, b]) => [a + x.pusat[0] + 8, b + x.pusat[1] + 8, 0])]) : '', '#0C4A39', 1]);
  });
  didalam.sort((a, b) => a.dalamnya - b.dalamnya).forEach(lukisTangkai);

  /* sisi depan: tisu, ekor di bawah ikatan, lalu dua sayap kertas yang menyilang */
  juringan('tl', TT, LT[1], warnaTisu.kiri, batas, TT.at(-1)[0], g => g.a > batas);
  juringan('tr', TT, LT[1], warnaTisu.kanan, TT[0][0], -batas, g => g.a < -batas);

  const separuh = (a, b) => {
    const bawah = Array.from({ length: 9 }, (_, i) => dinding(a + (b - a) * i / 8, [1, 9, 0, 6, 2, 10, 1, 7, 0][i] * c));
    return [...bawah, ...Array.from({ length: 5 }, (_, i) => dinding(b + (a - b) * i / 4, zt))];
  };
  out.push(['e1', ekor ? jalur([separuh(-105, 0)]) : '', warnaKertas.kiri, 1], ['e2', ekor ? jalur([separuh(0, 105)]) : '', warnaKertas.kanan, 1]);
  const goresEkor = ekorGores.map(d => ekor ? jalur(d.map(p => p.map(([a, z]) => dinding(a, z / 56 * zt)))) : '');
  out.push(['e-g', goresEkor[0], gelap(warnaKertas.kanan), .7], ['e-t', goresEkor[1], terang(warnaKertas.kiri), .65]);

  juringan('kl', TK, LK[1], warnaKertas.kiri, batas, TK.at(-1)[0], g => g.a > batas);
  juringan('kr', TK, LK[1], warnaKertas.kanan, TK[0][0], -batas, g => g.a < -batas);

  /* pita: di ikatan, atau tergeletak di lantai */
  const ikat = tambah(kali(DEPAN, rt + 5), [0, 0, zt - 4]);
  const letak = tambah(antara(ikat, tambah(lantai(-52, 62), [0, 0, 2]), pita), [0, 0, 190 * pita * (1 - pita)]);
  const naik = satu(antara(ATAS, kali(DEPAN, -1), pita));
  const petaPita = lapis => ([x, y]) => tambah(tambah(letak, kali(KANAN, x * 1.1)), tambah(kali(naik, y * 1.1), kali(DEPAN, lapis)));
  lukis(out, 'pita', pitaBidang, petaPita(0));
  lukis(out, 'simpul', simpul, petaPita(1));

  diluar.sort((a, b) => a.dalamnya - b.dalamnya).forEach(lukisTangkai);
  return out;
}

export default { kotak: '-204 -268 412 370', lama: LAMA, gerak: GERAK, bingkai };
