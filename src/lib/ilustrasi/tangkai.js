/* Tangkai bunga ilustrasi: batang, daun, dan tiga bentuk kepala, memakai warna genom preset. */
import { KANAN, PANDANG, antara, bidang, gelap, jalur, kali, kasar, kurang, lingkar, lukis, potong, satu, silang, tambah, terang, titik } from './iso.js';

const TAU = Math.PI * 2, BATANG = '#35A07A', DAUN = '#2A8C69'; // sekeluarga dengan daun di buket
const putar = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const kelopak = (n, r0, r, w, offset, seed) => Array.from({ length: n }, (_, i) => {
  const a = offset + i / n * TAU;
  return kasar([[r0, -w * .3], [r * .62, -w / 2], [r, 0], [r * .62, w / 2], [r0, w * .3]].map(p => putar(p, a)), 2, seed + i, 4.5);
});
const radial = (x, y) => Math.atan2(y, x);
const kuas = (seed, o) => ({ seed, tiap: 24, arah: radial, panjang: [5, 16], lebar: [.7, 2], sebar: .2, ...o });

/* matahari: dua lapis kelopak lancip dan cakram bergerigi */
function cakram({ r, n, c, cc, seed }) {
  const lapis = [
    bidang(kelopak(n, r * .2, r, r * .42, 0, seed), c[0], kuas(seed + 1, { gelap: c[2] })),
    bidang(kelopak(n, r * .2, r * .82, r * .36, Math.PI / n, seed + 40), c[1], kuas(seed + 2, { gelap: c[0] })),
    bidang([kasar(lingkar(r * .37, 14), 2.6, seed + 80, 6)], cc[0], kuas(seed + 3, { tiap: 18, panjang: [3, 7], terang: cc[1] })),
    bidang(lingkar(r * .25, 8).map(([x, y], i) => kasar(lingkar(r * .055, 5, x, y), 1, seed + 90 + i, 4)), cc[1], { seed, tiap: 1e9 })
  ];
  return (out, kunci, C, a, b, n3, sisa) => lapis.forEach((l, i) => lukis(out, kunci + i, l, ([u, v]) => tambah(tambah(C, kali(a, u)), tambah(kali(b, v), kali(n3, i * 2.5))), sisa));
}

/* tulip: cawan tiga kelopak, menghadap penonton */
function cawan({ r, c, seed }) {
  const tegak = () => Math.PI / 2, o = k => kuas(seed + k, { arah: tegak, sebar: .3, panjang: [7, 22], tiap: 28 });
  const bentuk = (pts, k) => [kasar(pts.map(([x, y]) => [x * r, y * r]), 1.9, seed + k, 4.5)];
  const lapis = [
    bidang(bentuk([[-.62, -.4], [-.5, .75], [-.22, .62], [0, 1.08], [.22, .62], [.5, .75], [.62, -.4], [0, -.85]], 1), gelap(c[0]), o(11)),
    bidang(bentuk([[0, -.9], [-.62, -.62], [-.8, -.05], [-.74, .84], [-.36, .48], [.06, -.1], [.12, -.6]], 2), c[0], o(12)),
    bidang(bentuk([[0, -.9], [.62, -.62], [.8, -.05], [.74, .84], [.36, .48], [-.06, -.1], [-.12, -.6]], 3), gelap(c[0]), o(13)),
    bidang(bentuk([[0, -.9], [-.42, -.46], [-.34, .2], [0, .66], [.34, .2], [.42, -.46]], 4), terang(c[0]), { ...o(14), terang: c[1], gelap: c[0] })
  ];
  return (out, kunci, C, a, b, n3, sisa, arah) => {
    const s = satu(silang(arah, PANDANG)), samping = titik(s, KANAN) < 0 ? kali(s, -1) : s;
    lapis.forEach((l, i) => lukis(out, kunci + i, l, ([u, v]) => tambah(tambah(C, kali(samping, u)), kali(arah, v)), sisa));
  };
}

/* kamboja: lima kelopak bundar berpusat kuning */
function kamboja({ r, c, seed }) {
  const satuKelopak = a => [[.06, -.1], [.5, -.4], [.88, -.3], [1, .06], [.86, .42], [.48, .44], [.1, .16]].map(([x, y]) => putar([x * r, y * r], a));
  const semua = k => Array.from({ length: 5 }, (_, i) => kasar(satuKelopak(i / 5 * TAU + .3), 2, seed + k + i, 4.5));
  const lapis = [
    bidang(semua(0).filter((_, i) => i % 2), '#FBE9CF', kuas(seed, { terang: '#FFFFFF', gelap: c[1], tiap: 32 })),
    bidang(semua(0).filter((_, i) => !(i % 2)), c[0], kuas(seed + 4, { terang: '#FFFFFF', gelap: c[1], tiap: 32 })),
    bidang(Array.from({ length: 5 }, (_, i) => kasar([[0, -.09], [.52, -.04], [.4, .16], [0, .1]].map(([x, y]) => putar([x * r, y * r], i / 5 * TAU + .34)), 1.4, seed + 30 + i, 5)), c[2], kuas(seed + 9, { tiap: 20, panjang: [3, 9] })),
    bidang([kasar(lingkar(r * .14, 8), 1.4, seed + 50, 4)], '#F29A12', { seed, tiap: 1e9 })
  ];
  return (out, kunci, C, a, b, n3, sisa) => lapis.forEach((l, i) => lukis(out, kunci + i, l, ([u, v]) => tambah(tambah(C, kali(a, u)), tambah(kali(b, v), kali(n3, i * .6))), sisa));
}

const BENTUK = { cakram, cawan, kamboja };

/* Satu tangkai: `pangkal` sampai pusat kepala, `hadap` arah muka bunga, `lengkung` bengkok batang di layar. */
export function tangkai({ jenis, lebarBatang = 6.5, daun = [[.34, 1], [.55, -1]], ...g }) {
  const kepala = BENTUK[jenis](g);
  const helai = bidang([kasar([[0, 0], [8, -8], [19, -9], [31, 0], [20, 7], [9, 6]], 2, g.seed + 60, 6)], DAUN, kuas(g.seed + 61, { arah: () => -.12, panjang: [6, 18], tiap: 30 }));
  return (out, kunci, pangkal, pusat, hadap, { lengkung = 8, sisa } = {}) => {
    const arah = satu(kurang(pusat, pangkal)), s = satu(silang(arah, PANDANG)), sisi = titik(s, KANAN) < 0 ? kali(s, -1) : s;
    const di = t => tambah(antara(pangkal, pusat, t), kali(sisi, Math.sin(t * Math.PI) * lengkung));
    const kiri = [], kanan = [], garis = [], balik = [];
    for (let i = 0; i <= 10; i++) { const p = di(i / 10 * .96), w = lebarBatang / 2 * (1.1 - i * .02); kiri.push(tambah(p, kali(sisi, -w))); kanan.unshift(tambah(p, kali(sisi, w))); garis.push(tambah(p, kali(sisi, -w * .7))); balik.unshift(tambah(p, kali(sisi, -w * .1))); }
    const d = p => jalur([sisa ? potong(p, sisa) : p]);
    out.push([kunci + 'b', d(kiri.concat(kanan)), BATANG, 1], [kunci + 'b-t', d(garis.concat(balik)), terang(BATANG), .8]);
    daun.forEach(([t, ke], i) => {
      const p = di(t), keluar = satu(tambah(kali(sisi, ke), kali(arah, .7))), lintang = satu(kurang(arah, kali(keluar, titik(arah, keluar))));
      lukis(out, kunci + 'd' + i, helai, ([u, v]) => tambah(p, tambah(kali(keluar, u), kali(lintang, v * ke))), sisa);
    });
    /* bidang muka kepala: sumbu a mendatar di layar, b tegak lurus terhadapnya */
    const n = satu(hadap), a = satu(kurang(KANAN, kali(n, titik(KANAN, n))));
    kepala(out, kunci + 'k', pusat, a, silang(n, a), n, sisa, arah);
  };
}
