import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PRESET } from './data.js';
import { SPESIES, JENIS, kelangkaan, silang } from './spesies.js';
import { cleanState } from '../simpanan.js';

const preset = slug => ({ slug, g: PRESET[slug] });
const undi = (a, b, n = 300) => Array.from({ length: n }, (_, k) => silang(a, b, k * 7919 + 1).sp);

test('setiap spesies di katalog punya bentuk, foto, dan kredit', () => {
  for (const s of SPESIES) {
    assert.ok(s.g, s.slug + ' tanpa bentuk'); assert.ok(existsSync(`static/spesies/${s.slug}.jpg`), s.slug + ' tanpa foto');
    assert.ok(s.foto.oleh && s.catatan > 0 && s.family_common_name, s.slug + ' datanya kurang');
  }
  assert.equal(JENIS.size, SPESIES.length + Object.keys(PRESET).length);
});

test('hasil silang tersimpan utuh, termasuk jenisnya', () => {
  const flowers = SPESIES.map((s, i) => ({ id: 'f' + i, origin: 'silang', name: s.common_name, slug: s.slug, g: s.g, parents: ['Dahlia', 'Tulip'] }));
  const [s, rusak] = cleanState(JSON.parse(JSON.stringify({ flowers })));
  assert.equal(rusak, 0); assert.deepEqual(s.flowers, flowers);
});

test('induk tidak pernah muncul lagi sebagai hasil', () => {
  const a = SPESIES.find(s => s.slug === 'rosa-canina'), b = SPESIES.find(s => s.slug === 'rosa-rugosa');
  assert.ok(undi(a, b).every(s => s !== a && s !== b));
});

test('kerabat induk didahulukan', () => {
  const suku = undi(preset('phalaenopsis-amabilis'), preset('phalaenopsis-amabilis')).filter(s => s.family === 'Orchidaceae');
  assert.ok(suku.length > 270, suku.length + ' dari 300');
});

test('spesies yang makin langka makin jarang muncul', () => {
  const n = {}, P = Object.keys(PRESET);
  for (const a of P) for (const b of P) if (a !== b) for (const s of undi(preset(a), preset(b), 20)) n[kelangkaan(s)] = (n[kelangkaan(s)] ?? 0) + 1;
  const rata = k => n[k] / SPESIES.filter(s => kelangkaan(s) === k).length;
  assert.ok(rata('Umum') > rata('Langka') && rata('Langka') > rata('Sangat langka') && n['Sangat langka'] > 0, JSON.stringify(n));
});

test('bunga tanpa jenis (dari foto atau silangan lama) tetap bisa disilangkan, dan semua spesies bisa muncul', () => {
  for (const s of SPESIES) assert.ok(undi({ slug: null, g: s.g }, { slug: null, g: s.g }).includes(s), s.slug + ' tidak pernah muncul');
});
