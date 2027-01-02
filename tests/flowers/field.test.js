import test from 'node:test';
import assert from 'node:assert/strict';
import { miring, sikap } from '#lib/flowers/field.js';

const dekat = (a, b, m = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < m, `${a} bukan ${b}`));

test('miring ke kanan dan menjauh bernilai positif, di layar tegak maupun rebah', () => {
  const beda = (a, b, sudut) => miring(sikap(...a, sudut), sikap(...b, sudut)).map(v => Math.sign(Math.round(v * 100)) + 0);
  assert.deepEqual(beda([0, 0], [0, 10], 0), [1, 0]);
  assert.deepEqual(beda([45, 0], [35, 0], 0), [0, 1]);
  // layar 90: sisi atas HP ada di kiri, jadi kanan layar adalah sisi bawah HP
  assert.deepEqual(beda([0, 0], [10, 0], 90), [1, 0]);
  assert.deepEqual(beda([0, 0], [-10, 0], 270), [1, 0]);
});

test('HP tegak tidak membuat bunga meloncat', () => {
  // posisi yang hampir sama, tapi beta dan gamma-nya jauh berbeda
  dekat([sikap(89, 0, 0)[0]], [sikap(89, 80, 0)[0]], .02);
});

test('posisi awal terseret kalau miringnya lewat batas', () => {
  const nol = [0, 0];
  dekat(miring(nol, [1, 0]), [1, 0]);
  dekat(miring(nol, [.6, 0]), [0, 0]);
  // melewati batas 180 derajat, misalnya sambil berbaring
  dekat(miring([0, 3.1], [0, -3.1]), [0, (2 * Math.PI - 6.2) / .4]);
});
