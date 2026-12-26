import test from 'node:test';
import assert from 'node:assert/strict';
import { BENTUK_LAIN } from './bunga/bentuk.js';
import { SHARED } from './bunga/data.js';
import { JENIS, kelangkaan } from './bunga/spesies.js';
import { jenisMirip, pilihCalon } from './kenali.js';
import { cleanJenis, jenisnya } from './simpanan.js';

const h = (nama, score, id, common = []) => ({ score, species: { scientificNameWithoutAuthor: nama, scientificNameAuthorship: 'L.', family: { scientificNameWithoutAuthor: 'Malvaceae' }, commonNames: common }, gbif: id && { id: String(id) } });

test('jawaban nyata untuk foto contoh: satu jenis katalog, dan yakin walau skornya 0,40', () => {
  const r = pilihCalon([h('Hibiscus rosa-sinensis', .4, 3152559), h('Hibiscus spp.', .031), h('Hibiscus moscheutos', .01, 3152596)]);
  assert.deepEqual(r, { calon: [{ slug: 'hibiscus-rosa-sinensis' }], yakin: true });
});

test('jenis katalog dikenali walau nomor GBIF-nya berbeda', () => {
  assert.deepEqual(pilihCalon([h('Tulipa clusiana', .89, 5299471)]).calon, [{ slug: 'tulipa-clusiana' }]);
  assert.deepEqual(pilihCalon([h('Dahlia pinnata', .5, 1)]).calon, [{ slug: 'dahlia-pinnata' }]);
});

test('bukan bunga atau skor kecil tidak ditawarkan', () => {
  for (const r of [[], [h('Centaurea cyanus', .09, 3089561), h('Rhodanthe chlorocephala', .05, 3137676)]]) assert.deepEqual(pilihCalon(r), { calon: [], yakin: false });
});

test('jenis di luar katalog membawa datanya, paling banyak tiga, dan tidak yakin kalau skornya berdekatan', () => {
  const r = pilihCalon([h('Abutilon pictum', .4, 1, ['Lampion']), h('Abutilon indicum', .3, 2, ['Nama tanaman ini memiliki bentuk daun yang berurat dan lebar']), h('Abutilon theophrasti', .1, 3), h('Abutilon grandifolium', .09, 4)]);
  assert.equal(r.yakin, false);
  assert.deepEqual(r.calon.map(c => c.nama), ['Lampion', 'Abutilon indicum', 'Abutilon theophrasti']);
  assert.deepEqual(r.calon[0].jenis, { scientific_name: 'Abutilon pictum', author: 'L.', genus: 'Abutilon', family: 'Malvaceae', gbif: 1, catatan: 0 });
});

test('daftar pilih sendiri: semua punya bentuk, data yang lolos simpanan, dan nama yang muat', () => {
  const semua = jenisMirip('#D6248A');
  for (const { c, nama, latin, g } of semua) {
    assert.ok(g && nama.length <= 32, latin);
    if (c.jenis) assert.deepEqual(cleanJenis(c.jenis), c.jenis); else assert.match(kelangkaan(JENIS.get(c.slug)), /^(Umum|Jarang)$/);
  }
  assert.equal(new Set(semua.map(s => s.latin)).size, semua.length);
  const bentuk = new Set(semua.map(s => s.g)); assert.deepEqual(Object.keys(BENTUK_LAIN).filter(k => !bentuk.has(BENTUK_LAIN[k])), []);
});

test('daftar pilih sendiri dimulai dari warna yang paling mirip', () => {
  assert.equal(jenisMirip('#D6248A')[0].nama, 'Bugenvil');
  assert.equal(jenisMirip('#7C9BE8')[0].nama, 'Hortensia');
});

test('semua bunga di petak contoh punya jenis', () => { for (const f of SHARED) assert.ok(jenisnya(f), f.name); });
