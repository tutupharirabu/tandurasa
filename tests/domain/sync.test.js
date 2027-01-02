import test from 'node:test';
import assert from 'node:assert/strict';
import { bacaKode, beda, buatKode, catatan, gabung, tanpaFoto, tulisKode } from '#lib/domain/sync.js';
import { emptyA } from '#lib/domain/almanac.js';
import { emptyB } from '#lib/domain/storage.js';

const isi = (ids, nama = 'Irfan', buket = []) => ({ flowers: ids.map(id => ({ id })), bouquet: { ...emptyB(), items: buket }, nama, almanak: emptyA() });
const ids = s => s.flowers.map(f => f.id).join('');

test('kode bisa diketik ulang dengan gaya apa pun', () => {
  const k = buatKode();
  assert.equal(bacaKode(tulisKode(k)), k);
  assert.equal(bacaKode(' ' + tulisKode(k).toLowerCase().replaceAll('-', ' ')), k);
  assert.equal(bacaKode('mekar-oil0-0000-0000'), '011000000000');
  assert.equal(bacaKode('MEKARMEKAR00'), 'MEKARMEKAR00');
  for (const s of ['', 'MEKAR-1234', 'U'.repeat(12), 'A'.repeat(13), null, 12]) assert.equal(bacaKode(s), null);
});

test('bunga dari dua perangkat bergabung, yang dicabut tidak muncul lagi', () => {
  const dasar = catatan('k', isi(['a', 'b', 'c']));
  // perangkat ini mencabut a dan menanam x; perangkat lain mencabut b dan menanam y
  assert.equal(ids(gabung(dasar, isi(['b', 'c', 'x']), isi(['a', 'c', 'y']))), 'cxy');
});

test('bunga yang dicabut lalu ditanam lagi tetap ada', () => {
  assert.equal(ids(gabung(catatan('k', isi(['b'])), isi(['a', 'b']), isi(['b']))), 'ab');
});

test('perangkat baru: kebun digabung, buket dan nama server didahulukan kalau ada', () => {
  const s = gabung(null, isi(['x'], 'Fan', [1]), isi(['a'], 'Irfan', [2]));
  assert.deepEqual([ids(s), s.nama, s.bouquet.items], ['xa', 'Irfan', [2]]);
  const t = gabung(null, isi(['x'], 'Fan', [1]), isi([], ''));
  assert.deepEqual([ids(t), t.nama, t.bouquet.items], ['x', 'Fan', [1]]);
});

test('buket: perubahan di perangkat ini menang, selain itu ikut server', () => {
  const dasar = catatan('k', isi([], 'Irfan', [1]));
  assert.deepEqual(gabung(dasar, isi([], 'Irfan', [9]), isi([], 'Irfan', [2])).bouquet.items, [9]);
  assert.deepEqual(gabung(dasar, isi([], 'Irfan', [1]), isi([], 'Irfan', [2])).bouquet.items, [2]);
});

test('urutan yang berbeda tidak dianggap perubahan, foto tidak ikut', () => {
  assert.equal(beda(isi(['a', 'b']), isi(['b', 'a'])), false);
  assert.equal(beda(isi(['a', 'b']), isi(['a', 'c'])), true);
  assert.deepEqual(tanpaFoto({ ...isi([]), flowers: [{ id: 'a', thumb: 'data:image/x' }] }).flowers, [{ id: 'a' }]);
});

test('almanak ikut dikirim tanpa fotonya, dan isi server dari sebelum ada almanak tetap terbaca', () => {
  const f = { id: 'a', origin: 'foto', slug: 'rosa-chinensis' }, almanak = { isi: [{ origin: 'foto', slug: 'rosa-chinensis', thumb: 'data:image/x', at: 5 }] };
  assert.deepEqual(tanpaFoto({ ...isi([]), almanak }).almanak.isi, [{ origin: 'foto', slug: 'rosa-chinensis', at: 5 }]);
  const { almanak: _, ...lama } = { ...isi([]), flowers: [f] }, s = gabung(null, isi([]), lama);
  assert.deepEqual(s.almanak.isi.map(e => e.slug), ['rosa-chinensis']);
  assert.equal(beda(s, lama), true);
  assert.equal(beda({ ...isi([]), almanak }, { ...isi([]), almanak }), false);
});
