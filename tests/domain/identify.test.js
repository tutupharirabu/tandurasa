import test from 'node:test';
import assert from 'node:assert/strict';
import { BENTUK_LAIN } from '#lib/flowers/shapes.js';
import { SHARED } from '#lib/flowers/data.js';
import { JENIS, kelangkaan } from '#lib/flowers/species.js';
import { calonWarna, jenisMirip, pilihCalon } from '#lib/domain/identify.js';
import { cleanJenis, jenisnya } from '#lib/domain/storage.js';

const h = (nama, score, id, common = []) => ({ score, species: { scientificNameWithoutAuthor: nama, scientificNameAuthorship: 'L.', family: { scientificNameWithoutAuthor: 'Malvaceae' }, commonNames: common }, gbif: id && { id: String(id) } });

test('jawaban nyata untuk foto contoh: satu jenis katalog, walau skornya hanya 0,40', () => {
  assert.deepEqual(pilihCalon([h('Hibiscus rosa-sinensis', .4, 3152559), h('Hibiscus spp.', .031), h('Hibiscus moscheutos', .01, 3152596)]), [{ slug: 'hibiscus-rosa-sinensis' }]);
});

test('jenis katalog dikenali walau nomor GBIF-nya berbeda', () => {
  assert.deepEqual(pilihCalon([h('Tulipa clusiana', .89, 5299471)]), [{ slug: 'tulipa-clusiana' }]);
  assert.deepEqual(pilihCalon([h('Dahlia pinnata', .5, 1)]), [{ slug: 'dahlia-pinnata' }]);
});

test('bukan bunga atau skor kecil tidak ditawarkan', () => {
  for (const r of [[], [h('Centaurea cyanus', .09, 3089561), h('Rhodanthe chlorocephala', .05, 3137676)]]) assert.deepEqual(pilihCalon(r), []);
});

test('jenis di luar katalog membawa datanya, paling banyak tiga', () => {
  const r = pilihCalon([h('Abutilon pictum', .4, 1, ['Lampion']), h('Abutilon indicum', .3, 2, ['Nama tanaman ini memiliki bentuk daun yang berurat dan lebar']), h('Abutilon theophrasti', .1, 3), h('Abutilon grandifolium', .09, 4)]);
  assert.deepEqual(r.map(c => c.nama), ['Lampion', 'Abutilon indicum', 'Abutilon theophrasti']);
  assert.deepEqual(r[0].jenis, { scientific_name: 'Abutilon pictum', author: 'L.', genus: 'Abutilon', family: 'Malvaceae', gbif: 1, catatan: 0 });
});

test('daftar jenis menurut warna: semua punya bentuk, data yang lolos simpanan, dan nama yang muat', () => {
  const semua = jenisMirip('#D6248A');
  for (const { c, nama, latin, g } of semua) {
    assert.ok(g && nama.length <= 32, latin);
    if (c.jenis) assert.deepEqual(cleanJenis(c.jenis), c.jenis); else assert.match(kelangkaan(JENIS.get(c.slug)), /^(Umum|Jarang)$/);
  }
  assert.equal(new Set(semua.map(s => s.latin)).size, semua.length);
  const bentuk = new Set(semua.map(s => s.g)); assert.deepEqual(Object.keys(BENTUK_LAIN).filter(k => !bentuk.has(BENTUK_LAIN[k])), []);
});

test('daftar jenis dimulai dari warna yang paling mirip', () => {
  assert.equal(jenisMirip('#D6248A')[0].nama, 'Bugenvil');
  assert.equal(jenisMirip('#7C9BE8')[0].nama, 'Hortensia');
});

test('tebakan dari warna paling banyak tiga, dan tetap sama untuk warna yang sama', () => {
  assert.equal(calonWarna('#D6248A').length, 3); assert.equal(calonWarna('#D6248A')[0].nama, 'Bugenvil');
  assert.deepEqual(calonWarna('#D6248A'), calonWarna('#D6248A'));
});

test('semua bunga di petak contoh punya jenis', () => { for (const f of SHARED) assert.ok(jenisnya(f), f.name); });
