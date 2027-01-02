import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BENTUK_LAIN } from '#lib/flowers/shapes.js';
import { PRESET } from '#lib/flowers/data.js';
import { breed } from '#lib/flowers/genes.js';
import { SPESIES, JENIS, bentukMirip, kelangkaan, silang } from '#lib/flowers/species.js';
import { cleanState } from '#lib/domain/storage.js';

const preset = slug => ({ slug, g: PRESET[slug] });
const undi = (a, b, n = 300) => Array.from({ length: n }, (_, k) => silang(a, b, k * 7919 + 1).sp);

test('setiap spesies di katalog punya bentuk, foto, dan kredit', () => {
  for (const s of SPESIES) {
    assert.ok(s.g, s.slug + ' tanpa bentuk'); assert.ok(existsSync(`static/species/${s.slug}.jpg`), s.slug + ' tanpa foto');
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

test('setiap bentuk di luar katalog bisa jadi induk', () => {
  for (const [k, g] of Object.entries(BENTUK_LAIN)) for (const B of [preset('rosa-chinensis'), { slug: null, g: BENTUK_LAIN.anturium }]) {
    const anak = breed({ slug: null, g }, B, 7).g;
    for (const [sifat, v] of Object.entries(anak)) if (typeof v === 'number') assert.ok(Number.isFinite(v), k + ' ' + sifat);
    assert.ok(SPESIES.includes(silang({ slug: null, g }, B, 7).sp), k);
  }
});

test('bentuk jenis di luar katalog diambil dari kerabatnya', () => {
  assert.equal(bentukMirip({ gbif: 3152559 }), PRESET['hibiscus-rosa-sinensis']);
  assert.equal(bentukMirip({ gbif: 1, genus: 'Tulipa', family: 'Liliaceae' }), PRESET['tulipa-gesneriana']);
  assert.ok(bentukMirip({ gbif: 1, genus: 'Abutilon', family: 'Malvaceae' }));
  assert.equal(bentukMirip({ gbif: 1, genus: 'Bougainvillea', family: 'Nyctaginaceae' }), BENTUK_LAIN.bugenvil);
  // marga lebih menentukan daripada suku: putri malu tidak mirip bunga telang
  assert.equal(bentukMirip({ gbif: 1, genus: 'Mimosa', family: 'Fabaceae' }), BENTUK_LAIN.putrimalu);
  assert.equal(bentukMirip({ gbif: 1, genus: 'Entah', family: 'Entahaceae' }), undefined);
});
