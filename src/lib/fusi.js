/* Dua induk melebur jadi satu bunga: ditarik ke tengah, siluetnya berganti makin cepat, lalu bunga barunya mekar.
   Iramanya meniru adegan evolusi Pokémon Emerald. Siluetnya sewarna terus, tanpa kilat, supaya aman untuk yang peka cahaya. */
import { rng, sprite, TAU } from './bunga/flower3d.js';

const TARIK = 760, MEKAR = 1960, HABIS = 2660, KECIL = .72, SERBUK = 72;
const GANTI = [['a', 'b', 260], ['b', 'a', 220], ['a', 'c', 190], ['c', 'b', 160], ['b', 'c', 140]], DIAM = TARIK + GANTI.reduce((p, g) => p + g[2], 0);
const jepit = v => Math.max(0, Math.min(1, v)), campur = (a, b, t) => a + (b - a) * t;
const masukKeluar = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, keluar = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);

/**
 * @param c kanvas yang menutupi `.meja`
 * @param o induk: [{ g, x, y, w }] letak kepala bunga sebelum mulai, relatif terhadap `.meja`; warna: warna bunga baru; ramai: jumlah goresan semburan;
 *   laju: pengali kecepatan; mekar(): bunga baru mulai tampak; habis(): kanvas boleh dilepas
 */
export function satukan(c, { induk, warna, ramai, laju, mekar, habis }) {
  const x = c.getContext('2d'), anak = c.parentNode.querySelector('.hidup'), gaya = getComputedStyle(c), krem = gaya.getPropertyValue('--krem'), mentega = gaya.getPropertyValue('--mentega');
  const R = rng(induk[0].g.seed * 31 + induk[1].g.seed), t0 = performance.now(); let raf, sudahMekar = false;

  // Siluet krem dengan sedikit goresan aslinya, supaya tetap terasa digambar krayon.
  function siluet(dari, ke = document.createElement('canvas')) {
    ke.width = dari.width; ke.height = dari.height; const k = ke.getContext('2d'); k.drawImage(dari, 0, 0);
    k.globalCompositeOperation = 'source-atop'; k.globalAlpha = .92; k.fillStyle = krem; k.fillRect(0, 0, ke.width, ke.height); return ke;
  }
  const [a, b] = induk.map(i => { const asli = sprite(i.g, 'head', 440, 440); return { ...i, asli, polos: siluet(asli) }; }), polosAnak = document.createElement('canvas');
  const serbuk = Array.from({ length: SERBUK }, (_, i) => { const p = i % 2 ? b : a, w = [p.g.c[0], p.g.c[1], p.g.cc[1]]; return { p, warna: w[(R() * 3) | 0], lahir: i / SERBUK * (DIAM - 620), sudut: R() * TAU, jarak: .42 + R() * .22, putar: 2.6 + R() * 1.2, tebal: 5 + R() * 6 }; });
  const sembur = Array.from({ length: ramai }, (_, i) => ({ sudut: (i + R() * .7) / ramai * TAU, jauh: .52 + R() * .3, panjang: .06 + R() * .08, tebal: 5 + R() * 7, warna: [...warna, mentega][i % 3] }));

  function gambar(img, px, py, ukuran, putar, alfa) { if (alfa <= 0) return; x.save(); x.globalAlpha = alfa; x.translate(px, py); x.rotate(putar); x.drawImage(img, -ukuran / 2, -ukuran / 2, ukuran, ukuran); x.restore(); }
  function gores(x1, y1, x2, y2, tebal, w, alfa) { x.globalAlpha = alfa; x.strokeStyle = w; x.lineWidth = tebal; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.globalAlpha = 1; }

  function bingkai(now) {
    const t = Math.max(0, now - t0) * laju; if (t >= HABIS) { habis(); return; }
    // Diukur tiap bingkai, jadi tetap pas saat jendela berubah ukuran.
    const P = c.getBoundingClientRect(), M = c.parentNode.getBoundingClientRect(), H = anak.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5), lebar = Math.round(P.width * d), tinggi = Math.round(P.height * d);
    if (c.width !== lebar || c.height !== tinggi) { c.width = lebar; c.height = tinggi; }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, P.width, P.height); x.translate(0, M.top - P.top);
    const S = Math.min(H.width, H.height), cx = H.left - M.left + H.width / 2, cy = H.top - M.top + H.height * .42, besar = S * .74;
    const gambarAnak = (k, alfa) => { if (alfa <= 0) return; x.save(); x.globalAlpha = alfa; x.translate(cx, cy); x.scale(k, k); x.drawImage(siluet(anak, polosAnak), -H.width / 2, -H.height * .42, H.width, H.height); x.restore(); };

    if (t < TARIK) {
      const u = t / TARIK, e = masukKeluar(u);
      [b, a].forEach(p => {
        const arah = p === a ? 1 : -1, px = campur(p.x, cx, e), py = campur(p.y, cy, e) - Math.sin(Math.PI * e) * arah * S * .16, uk = campur(p.w, besar * (p === a ? 1 : KECIL), e) * (1 + .06 * Math.sin(Math.PI * u));
        gambar(p.asli, px, py, uk, arah * e * .5, 1); gambar(p.polos, px, py, uk, arah * e * .5, jepit((u - .3) / .5));
      });
    } else if (t < DIAM) {
      let s = t - TARIK, i = 0; while (s >= GANTI[i][2]) s -= GANTI[i++][2];
      const [lama, baru, ms] = GANTI[i], p = masukKeluar(s / ms), putar = .5 + (t - TARIK) * .0025;
      const lukis = (k, uk, alfa) => k === 'c' ? gambarAnak(uk, alfa) : gambar((k === 'a' ? a : b).polos, cx, cy, besar * uk, k === 'a' ? putar : -putar, alfa);
      lukis(lama, campur(1, KECIL, p), 1 - jepit(p * 2 - 1)); lukis(baru, campur(KECIL, 1, p), jepit(p * 2.5));
    } else if (t < MEKAR) gambarAnak(1 - .1 * Math.sin(Math.PI * (t - DIAM) / (MEKAR - DIAM)), 1); // menguncup sebentar sebelum mekar
    else {
      if (!sudahMekar) { sudahMekar = true; mekar(); }
      const s = (t - MEKAR) / (HABIS - MEKAR), e = keluar(s); gambarAnak(1, 1 - jepit(s * 1.7));
      for (const q of sembur) { const r = S * campur(.3, q.jauh, e), l = S * q.panjang * (1 - s * .6), dx = Math.cos(q.sudut), dy = Math.sin(q.sudut); gores(cx + dx * r, cy + dy * r, cx + dx * (r + l), cy + dy * (r + l), q.tebal * (1 - s * .5), q.warna, 1 - s * s); }
    }

    for (const q of serbuk) {
      const u = (t - q.lahir) / 620; if (u <= 0 || u >= 1) continue;
      // Yang lahir lebih awal lepas dari induknya, sisanya berpilin masuk dari sekeliling bunga di tengah.
      const e = masukKeluar(u), pusat = jepit(q.lahir / TARIK * 1.6), sd = q.sudut + q.putar * u, r = campur(q.p.w, S * 1.25, pusat) * q.jarak * (1 - e * .85), k = Math.max(e, pusat), l = 7 + q.tebal;
      const px = campur(q.p.x, cx, k) + Math.cos(sd) * r, py = campur(q.p.y, cy, k) + Math.sin(sd) * r;
      gores(px, py, px + Math.sin(sd) * l, py - Math.cos(sd) * l, q.tebal * (1 - u * .4), q.warna, Math.min(1, u * 5, (1 - u) * 5));
    }
    raf = requestAnimationFrame(bingkai);
  }
  bingkai(t0); // langsung digambar, supaya induknya tidak berkedip saat aslinya disembunyikan
  return () => cancelAnimationFrame(raf);
}
