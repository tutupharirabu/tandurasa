import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanState, presetFlower, emptyB, tingkat, MAX } from '#lib/domain/storage.js';
import { PRESET } from '#lib/flowers/data.js';

const mawar = { id: 'f1', ...presetFlower('rosa-chinensis') };
const tangkai = { fid: 'f1', name: 'Mawar cina', o: 'preset', g: mawar.g, x: 500, y: 400, s: 1, r: 0 };
const pulih = d => cleanState(JSON.parse(JSON.stringify(d)));

test('simpanan v1 yang sehat tidak berubah', () => {
  const lama = {
    flowers: [mawar, { ...mawar, id: 'f2', origin: 'foto', slug: null, name: 'Pagar', thumb: 'data:image/jpeg;base64,AA', sample: true }, { ...mawar, id: 'f3', origin: 'silang', slug: null, name: 'Mawip', parents: ['Mawar cina', 'Tulip'] }],
    bouquet: { items: [tangkai], paper: 2, tissue: 4, card: { to: 'Ibu', from: 'Aku', msg: 'Halo' } }
  };
  const almanak = { isi: [] }; // tidak satu pun bunganya berjenis dan didapat sendiri
  assert.deepEqual(pulih(lama), [{ ...lama, nama: '', sinkron: null, almanak }, 0]);
  const baru = { ...lama, nama: 'Irfan', sinkron: { id: 'k', ids: ['f1'], buket: '{}', nama: 'Irfan' }, almanak };
  assert.deepEqual(pulih(baru), [baru, 0]);
  assert.equal(pulih({ ...lama, sinkron: { id: 'k' } })[0].sinkron, null);
});

test('bunga rusak dilewati dan dihitung, sisanya aman', () => {
  const [s, lost] = pulih({ flowers: [null, mawar, { id: 'x', g: { c: ['merah'] } }], bouquet: { items: [{ g: null }, tangkai] } });
  assert.equal(lost, 3);
  assert.deepEqual(s.flowers, [mawar]);
  assert.equal(s.bouquet.items.length, 1);
});

test('label kelangkaan ada untuk semua preset, dan jujur untuk bunga tanpa jenis', () => {
  for (const s of Object.keys(PRESET)) assert.match(tingkat(presetFlower(s)), /^(Umum|Jarang|Langka|Sangat langka)$/);
  assert.equal(tingkat({ origin: 'foto', slug: null }), 'Belum dikenali');
  assert.equal(tingkat({ origin: 'silang', slug: null }), 'Silangan');
});

test('jenis hasil foto disimpan kalau lengkap, dan hanya untuk bunga dari foto', () => {
  const jenis = { scientific_name: 'Abutilon pictum', author: 'Walp.', genus: 'Abutilon', family: 'Malvaceae', gbif: 3152110, catatan: 250 }, f = { ...mawar, origin: 'foto', slug: null, jenis };
  const [s] = pulih({ flowers: [f, { ...f, id: 'f2', origin: 'silang' }, { ...f, id: 'f3', jenis: { ...jenis, scientific_name: 'Kunjungi toko saya ya' } }, { ...f, id: 'f4', jenis: { ...jenis, catatan: 'banyak' } }] });
  assert.deepEqual(s.flowers.map(x => x.jenis), [jenis, undefined, undefined, undefined]);
  assert.deepEqual([tingkat(s.flowers[0]), tingkat(s.flowers[2])], ['Langka', 'Belum dikenali']);
});

test('id kembar dipisah supaya daftar berkunci id tidak bentrok', () => {
  const [s] = pulih({ flowers: [mawar, mawar] });
  assert.equal(new Set(s.flowers.map(f => f.id)).size, 2);
});

test('buket hilang, kepenuhan, atau di luar batas diperbaiki', () => {
  assert.deepEqual(pulih({ flowers: [] })[0].bouquet, emptyB());
  const [s] = pulih({ flowers: [], bouquet: { items: Array(MAX + 5).fill({ ...tangkai, x: 1e9, s: 99 }), paper: 77 } });
  assert.equal(s.bouquet.items.length, MAX);
  assert.ok(s.bouquet.items[0].x <= 825 && s.bouquet.items[0].s === 1.7);
  assert.equal(s.bouquet.paper, 0);
});
