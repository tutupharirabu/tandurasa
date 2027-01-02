import { test } from 'node:test';
import assert from 'node:assert/strict';
import buket from '#lib/illustrations/bouquet.js';
import kaca from '#lib/illustrations/magnifier.js';
import kamera from '#lib/illustrations/camera.js';
import layu from '#lib/illustrations/wilted.js';
import lubang, { terlihat } from '#lib/illustrations/hole.js';
import peti from '#lib/illustrations/chest.js';
import * as pot from '#lib/illustrations/pot.js';
import { SKALA, layar, potong } from '#lib/illustrations/iso.js';

const angka = d => (d.match(/-?[\d.]+/g) || []).map(Number);

for (const [nama, a] of Object.entries({ buket, lubang, kaca, kamera, layu, peti, 'pot kosong': pot.kosong, 'pot satu': pot.satu })) {
  test(`${nama}: putaran tersambung, istirahat diam, daftar bentuknya tetap, dan tidak terpotong`, () => {
    const [mulai, selesai] = a.gerak, awal = a.bingkai(0);
    for (const t of [mulai - .01, selesai, selesai + .5, a.lama - 1 / 60, a.lama, -.01]) assert.deepEqual(a.bingkai(t), awal, `bingkai ${t} harus sama dengan bingkai istirahat`);
    assert.ok(a.lama >= 7 && a.lama <= 8 && selesai - mulai <= 3.5);

    const kunci = awal.map(x => x[0]).sort();
    assert.equal(new Set(kunci).size, kunci.length);
    assert.ok(kunci.length <= 150);
    const [kx, ky, kw, kh] = a.kotak.split(' ').map(Number);
    for (let t = mulai; t < selesai; t += .1) {
      const isi = a.bingkai(t);
      assert.deepEqual(isi.map(x => x[0]).sort(), kunci);
      for (const [k, d] of isi) {
        assert.doesNotMatch(d, /NaN|Infinity|undefined/, `${k} pada ${t}`);
        angka(d).forEach((n, i) => { const v = n / SKALA, [dari, lebar] = i % 2 ? [ky, kh] : [kx, kw]; assert.ok(v >= dari && v <= dari + lebar, `${k} terpotong kotak pada ${t}`); });
      }
      // di tengah gerak pun waktu dibungkus; dibandingkan dengan toleransi karena penjumlahan pecahan
      const lanjut = a.bingkai(t + a.lama);
      isi.forEach(([k, d], i) => { const b = angka(lanjut[i][1]), beda = angka(d).findIndex((n, j) => !(Math.abs(n - b[j]) < .2)); assert.equal(beda, -1, `${k} pada ${t}`); });
    }
  });
}

test('buket: daun tidak menembus kertas saat diam maupun saat bergoyang sesudah mendarat', () => {
  const poligon = d => d.split('Z').filter(Boolean).map(s => { const n = angka(s); return n.flatMap((x, i) => i % 2 ? [] : [[x, n[i + 1]]]); });
  const didalam = (P, [x, y]) => P.reduce((c, a, i) => { const b = P.at(i - 1); return a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !c : c; }, false);
  for (const t of [0, 3.75, 3.85, 3.95, 4.1]) {
    const isi = buket.bingkai(t), kertas = isi.filter(([k]) => /^k[dlr]$/.test(k)).flatMap(([, d]) => poligon(d)), daun = isi.filter(([k]) => /^[kum]d\d$/.test(k));
    assert.equal(daun.length, 6);
    for (const [k, d] of daun) for (const p of poligon(d).flat()) assert.ok(kertas.some(P => didalam(P, p)), `${k} keluar dari kertas pada ${t}`);
  }
});

test('potong membuang yang di bawah tanah, atau yang ditolak batas lain', () => {
  // batas melengkung: titik potongnya harus jatuh di lingkaran, bukan di tebakan lurus
  for (const [x, y] of potong([[0, 0, 0], [30, 0, 0], [0, 30, 0]], p => 100 - p[0] ** 2 - p[1] ** 2)) assert.ok(x * x + y * y <= 101);
  assert.deepEqual(potong([[0, 0, -2], [4, 0, -2], [4, 0, 2], [0, 0, 2]]), [[4, 0, 0], [4, 0, 2], [0, 0, 2], [0, 0, 0]]);
  assert.deepEqual(potong([[0, 0, -3], [1, 0, -1], [0, 1, -2]]), []);
});

test('lubang: bunga tampak turun ke dalam lubang sampai bibir depan, dan habis saat istirahat', () => {
  const bunga = t => lubang.bingkai(t).filter(([k]) => k.startsWith('bunga'));
  assert.ok(bunga(0).length > 0);
  for (const [k, d] of bunga(0)) assert.equal(d, '', k);
  // saat tegak, batangnya melewati garis tengah lubang (masuk ke dalam gelap) tetapi tidak menembus bibir depan
  const tengah = layar([-18, -6, 0])[1], batang = bunga(2).find(([k]) => k === 'bungab')[1];
  const bawah = Math.max(...angka(batang).filter((_, i) => i % 2).map(y => y / 4));
  assert.ok(bawah > tengah + 20 && bawah < tengah + 34, `ujung bawah batang di ${bawah}, tengah lubang di ${tengah}`);
  assert.ok(terlihat([-18, -6, -20]) > 0, 'sedikit di bawah mulut lubang masih tampak');
  assert.ok(terlihat([-18, -6, -40]) < 0, 'lebih dalam dari bibir depan tertutup');
  assert.ok(terlihat([60, -60, -5]) < 0, 'di bawah tanah di luar lubang tertutup');
  assert.ok(terlihat([60, -60, 5]) > 0);
});
