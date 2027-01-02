import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clamp, tata } from '#lib/flowers/bouquet.js';

const isi = n => Array.from({ length: n }, (_, k) => ({ fid: 'f' + k, x: 0, y: 0, s: 1, r: 0 }));

test('buket seimbang kiri dan kanan, di dalam bungkus, dan tidak bertumpuk untuk 1 sampai 24 tangkai', () => {
  for (let n = 1; n <= 24; n++) {
    const b = tata(isi(n)); assert.equal(b.length, n);
    assert.ok(Math.abs(b.reduce((q, i) => q + i.x - 500, 0)) < 1, n + ' tangkai berat sebelah');
    b.forEach((i, k) => {
      const c = clamp({ ...i }); assert.ok(Math.hypot(c.x - i.x, c.y - i.y) < 1, n + ' tangkai keluar dari bungkus');
      b.slice(0, k).forEach(j => assert.ok(Math.hypot(i.x - j.x, i.y - j.y) > 80, n + ' tangkai: ada yang saling menutupi'));
    });
  }
});
test('bunga yang diatur sendiri tidak dipindah, dan tempatnya tidak dipakai bunga lain', () => {
  const b = isi(6); b[2] = { ...b[2], x: 620, y: 300, s: 1.5, r: 1, m: true }; const t = tata(b);
  assert.equal(t[2], b[2]); assert.equal(new Set(t.map(i => i.x.toFixed() + ',' + i.y.toFixed())).size, 6);
});
