import test from 'node:test';
import assert from 'node:assert/strict';
import { BUNGA_UMUM, bacaPetak, namaUmum, petakUmum } from './taman.js';
import { cleanState, presetFlower } from './simpanan.js';
import { PRESET } from './bunga/data.js';

const kebun = (flowers, nama = 'Irfan') => cleanState({ flowers, nama, bouquet: { card: { to: 'Ibu', from: 'RAHASIA', msg: 'RAHASIA' } } })[0];
const foto = (g, x) => ({ id: 'f1', origin: 'foto', name: 'RAHASIA', slug: null, g: { ...PRESET['helianthus-annuus'], ...g }, ...x });

test('yang tampil hanya nama panggilan, jenis, dan bentuk bunga', () => {
  const s = JSON.stringify(petakUmum(kebun([{ id: 'idku', ...presetFlower('rosa-chinensis'), name: 'RAHASIA' }, foto({}, { thumb: 'data:image/png;RAHASIA', parents: ['RAHASIA'] })])));
  assert.doesNotMatch(s, /RAHASIA|idku|thumb|parents|bouquet|card/);
  const p = bacaPetak({ id: 'k', ...JSON.parse(s) });
  assert.deepEqual([p.name, ...p.fl.map(f => f.name)], ['Petak Irfan', 'Mawar cina', 'Bunga dari foto']);
  assert.deepEqual(p.fl[0].g, PRESET['rosa-chinensis']);
});

test('bunga dari foto yang dikenali membawa jenis dan warnanya sendiri', () => {
  const c = ['#112233', '#445566', '#778899'], jenis = { scientific_name: 'Abutilon pictum', author: 'RAHASIA', family: 'Malvaceae', gbif: 1, catatan: 250 };
  const s = JSON.stringify(petakUmum(kebun([foto({ c }, { slug: 'rosa-chinensis' }), foto({ c }, { id: 'f2', jenis }), foto({ c }, { id: 'f3', jenis: { ...jenis, scientific_name: 'Kontol besar' } })])));
  assert.doesNotMatch(s, /RAHASIA|Kontol/);
  const { fl } = bacaPetak({ id: 'k', ...JSON.parse(s) });
  assert.deepEqual(fl.map(f => [f.name, f.origin, f.g.c]), [['Mawar cina', 'foto', c], ['Abutilon pictum', 'foto', c], ['Bunga dari foto', 'foto', c]]);
});

test('angka genom yang liar tidak sampai ke peramban orang lain', () => {
  const { g } = petakUmum(kebun([foto({ cr: 1e9, stem: 1e9, len: -1e9, n: 1e9, asing: 1 })])).bunga[0];
  assert.ok(g.cr < .5 && g.stem < 2.5 && g.len > .5 && g.n <= 24 && !('asing' in g));
  const wajar = petakUmum(kebun([foto({ n: 24, c: ['#112233', '#445566', '#778899'] })])).bunga[0].g;
  assert.deepEqual(wajar, { ...PRESET['helianthus-annuus'], n: 24, c: ['#112233', '#445566', '#778899'] });
});

test('paling banyak ' + BUNGA_UMUM + ' bunga, yang terbaru', () => {
  const b = petakUmum(kebun([...Array(20)].map((_, i) => ({ id: 'f' + i, ...presetFlower(i < 8 ? 'rosa-chinensis' : 'tulipa-gesneriana') })))).bunga;
  assert.deepEqual([b.length, new Set(b.map(x => x.slug)).size], [BUNGA_UMUM, 1]);
});

test('nama kasar dan kontak tidak ditampilkan, nama biasa tetap utuh', () => {
  for (const n of ['Kontol', 'k0nt0l', 'k o n t o l', 'Koontooll', 'si anjing', 'asu', 'b4b1', 'slot88 gacor', 'FUCK you', '0812-3456-7890', 'wa.me/62', 'sari@mail', 'judi.com']) assert.equal(namaUmum(n), '', n);
  for (const n of ['Irfan', 'Asuka', 'Mentai', 'Babila', 'Siti Aminah', 'Nur 99', 'Ayu 2001', 'M. Idris', 'Sari 🌸', 'Zoë', '花子', 'Anggi', 'Dinda']) assert.equal(namaUmum(n), n, n);
  assert.equal(namaUmum('Ir\u202efan\u200b'), 'Irfan');
  assert.equal(bacaPetak({ id: 'k', nama: '', bunga: [] }).name, 'Petak tetangga');
});

test('jenis yang belum dikenal dilewati', () => assert.deepEqual(bacaPetak({ id: 'k', nama: '', bunga: [{ slug: 'belum-ada' }] }).fl, []));
