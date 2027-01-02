import test from 'node:test';
import assert from 'node:assert/strict';
import { bagian, catat, emptyA, gabungAlmanak, samaAlmanak } from '#lib/domain/almanac.js';
import { PRESET } from '#lib/flowers/data.js';
import { SPESIES } from '#lib/flowers/species.js';
import UMUM from '#lib/flowers/common.json' with { type: 'json' };
import { cleanState } from '#lib/domain/storage.js';

const g = c => ({ ...PRESET['rosa-chinensis'], c: [c, c, c] });
const foto = x => ({ id: 'f1', origin: 'foto', name: 'Pagar', slug: 'rosa-chinensis', g: g('#112233'), ...x }), silang = slug => ({ id: 's1', origin: 'silang', name: 'Silangan', slug, g: g('#445566') });
const buka = (a, o) => bagian(a, o).filter(b => b.buka), S = SPESIES[0].slug;

test('awalnya semua siluet, dan tiap jenis hanya punya satu tempat', () => {
  for (const [o, n] of [['foto', UMUM.length], ['silang', SPESIES.length]]) {
    const b = bagian(emptyA(), o); assert.deepEqual([b.length, b.filter(x => x.buka).length, new Set(b.map(x => x.k)).size], [n, 0, n]); assert.ok(b.every(x => x.f.g));
  }
});

test('foto dan silang terpisah walau jenisnya sama', () => {
  const a = catat(emptyA(), foto({ slug: S }));
  assert.deepEqual([buka(a, 'foto').length, buka(a, 'silang').length], [1, 0]);
  const b = catat(a, silang(S));
  assert.deepEqual([buka(b, 'foto').length, buka(b, 'silang').length], [1, 1]);
  assert.equal(bagian(b, 'silang').length, SPESIES.length);
});

test('jenis di luar katalog membuka siluetnya, walau tanda silang di namanya atau nomor GBIF-nya berbeda', () => {
  const { jenis } = UMUM.find(u => u.jenis.scientific_name.includes('×')) ?? UMUM[0];
  const a = catat(emptyA(), foto({ slug: null, jenis: { ...jenis, scientific_name: jenis.scientific_name.replace(/× ?/g, ''), gbif: 1 } }));
  assert.deepEqual([bagian(a, 'foto').length, buka(a, 'foto').length], [UMUM.length, 1]);
});

test('yang tidak membuka apa pun: foto contoh, foto tanpa jenis, bunga koleksi', () => {
  for (const f of [foto({ sample: true }), foto({ slug: null }), { ...foto(), origin: 'preset' }]) assert.deepEqual(catat(emptyA(), f), emptyA());
});

test('foto jenis yang sama mengganti warnanya, dan menanam dari almanak tidak mengubah apa pun', () => {
  const a = catat(emptyA(), foto()), b = catat(a, foto({ g: g('#ABCDEF') }));
  assert.deepEqual(buka(b, 'foto').map(x => x.f.g.c[0]), ['#ABCDEF']);
  assert.equal(catat(b, { id: 'f9', ...buka(b, 'foto')[0].f }), b);
  const c = catat(b, silang(S)); assert.equal(catat(c, { id: 's9', ...buka(c, 'silang')[0].f }), c);
});

test('dua perangkat: digabung, foto terbaru menang, dan urutannya tidak dianggap beda', () => {
  const lama = { isi: [{ ...foto(), at: 10 }] }, baru = { isi: [{ origin: 'silang', slug: S, at: 5 }, { ...foto({ g: g('#ABCDEF') }), at: 20 }] };
  const x = gabungAlmanak(lama, baru), y = gabungAlmanak(baru, lama);
  assert.ok(samaAlmanak(x, y)); assert.equal(samaAlmanak(x, lama), false);
  assert.deepEqual([x, y].map(a => buka(a, 'foto')[0].f.g.c[0]), ['#ABCDEF', '#ABCDEF']);
});

test('simpanan lama: yang masih tumbuh langsung terbuka, dengan foto yang terakhir', () => {
  const [s, lost] = cleanState({ flowers: [foto(), foto({ id: 'f2', g: g('#ABCDEF') }), silang(S), { ...foto({ id: 'f3' }), sample: true, slug: S }] });
  assert.equal(lost, 0); assert.equal(buka(s.almanak, 'foto').length, 1); assert.equal(buka(s.almanak, 'foto')[0].f.g.c[0], '#ABCDEF'); assert.equal(buka(s.almanak, 'silang').length, 1);
});

test('isi almanak diperiksa: yang rusak dihitung, yang asing dilewati, yang sehat utuh', () => {
  const sehat = catat(catat(emptyA(), foto({ thumb: 'data:image/jpeg;base64,AA' })), silang(S)), pulih = a => cleanState(JSON.parse(JSON.stringify({ flowers: [], almanak: a })));
  assert.deepEqual(pulih(sehat), [{ ...cleanState({ flowers: [] })[0], almanak: sehat }, 0]);
  const [s, lost] = pulih({ isi: [...sehat.isi, null, { ...foto(), g: {}, at: 5 }, { ...foto(), at: 'x' }, { origin: 'silang', slug: 'belum-ada', at: 5 }] });
  assert.equal(lost, 3); assert.deepEqual(s.almanak, sehat);
  assert.deepEqual(pulih('rusak')[0].almanak, emptyA());
});
