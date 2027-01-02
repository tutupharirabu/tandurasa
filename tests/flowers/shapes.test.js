import test from 'node:test';
import assert from 'node:assert/strict';
import { BENTUK_LAIN, PETA, PILIHAN } from '#lib/flowers/shapes.js';
import { buildMesh } from '#lib/flowers/flower3d.js';
import { cleanState } from '#lib/domain/storage.js';
import { petakUmum } from '#lib/domain/community.js';

const semua = Object.entries(BENTUK_LAIN);

test('setiap bentuk tersimpan dan tampil di Taman bersama tanpa berubah', () => {
  const [s, rusak] = cleanState(JSON.parse(JSON.stringify({ flowers: semua.map(([k, g]) => ({ id: k, origin: 'foto', name: k, slug: null, g })) })));
  assert.equal(rusak, 0);
  for (let i = 0; i < semua.length; i += 12) { const b = semua.slice(i, i + 12); assert.deepEqual(petakUmum({ nama: '', flowers: s.flowers.slice(i, i + 12) }).bunga.map(x => x.g), b.map(([, g]) => g)); }
});

test('peta marga, suku, dan pilihan hanya menunjuk bentuk yang ada, dan tidak ada bentuk yang yatim', () => {
  const dipakai = new Set([...Object.values(PETA.MARGA), ...Object.values(PETA.SUKU)]);
  for (const k of [...dipakai, ...PILIHAN.map(([k]) => k)]) assert.ok(BENTUK_LAIN[k], k);
  assert.deepEqual(semua.map(([k]) => k).filter(k => !dipakai.has(k)), []);
  for (const suku of Object.keys(PETA.SUKU)) assert.match(suku, /aceae$/);
});

test('mesh setiap bentuk utuh, dan susunan yang liar tetap ringan', () => {
  for (const [k, g] of semua) for (const lod of [0, 1, 2]) { const m = buildMesh(g, lod); assert.ok(m.v.every(isFinite) && (!m.e || m.e.every(isFinite) && m.e.length / 8 === m.v.length / 16), k); assert.ok(m.v.length / 16 < 20000, k + ' ' + m.v.length / 16); }
  assert.ok(buildMesh({ ...BENTUK_LAIN.bawang, m: 1e9, n: 24, layers: 8 }, 0).v.length / 16 < 40000);
});
