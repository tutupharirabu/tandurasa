import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAKS_LAPORAN, susunLaporan } from '#lib/domain/report.js';
import { bacaKode, buatKode, tulisKode } from '#lib/domain/sync.js';

test('laporan kosong, kepanjangan, atau bukan teks ditolak', () => {
  for (const t of ['', '  \n ', 'a'.repeat(MAKS_LAPORAN + 1), null, undefined, 5, {}]) assert.equal(susunLaporan(t), null);
  assert.ok(susunLaporan('a'.repeat(MAKS_LAPORAN)));
});
test('judul diambil dari baris pertama dan dipendekkan', () => {
  assert.equal(susunLaporan('  Buket hilang\r\nsetelah dimuat ulang').title, 'Laporan: Buket hilang');
  assert.equal(susunLaporan('b'.repeat(200)).title.length, 'Laporan: '.length + 70);
});
test('kode kebun dihapus dari judul dan isi, dalam semua bentuk yang bisa dipakai membuka kebun', () => {
  const spasi = k => k.match(/.{4}/g).join(' '), tanpaAngka = 'ABCDEFGHJKMN';
  const bentuk = [tulisKode, k => tulisKode(k).toLowerCase(), k => 'mekar ' + spasi(k).toLowerCase(), k => 'MEKAR' + k, k => 'mekar: ' + k.toLowerCase(), k => k, spasi, k => tulisKode(k).slice(6), k => tulisKode(k).slice(6).toLowerCase(), k => tulisKode(k).replaceAll('-', '\u2013'), k => tulisKode(k).replaceAll('-', '\n')];
  const lolos = (tulis, k) => {
    assert.equal(bacaKode(tulis(k)), k); const l = susunLaporan('kode saya ' + tulis(k) + ' tidak jalan'), t = l.title + l.body;
    return spasi(k).split(' ').some(b => t.toUpperCase().includes(b)) && t;
  };
  for (const tulis of bentuk) for (const k of [tanpaAngka, ...Array.from({ length: 500 }, buatKode)]) assert.equal(lolos(tulis, k), false);
  for (let i = 0; i < 500; i++) { const k = buatKode(); if (/[0-9]/.test(k)) assert.equal(lolos(x => spasi(x).toLowerCase(), k), false); }
});
test('kalimat biasa tidak ikut disensor', () => {
  for (const t of ['Saya coba klik tapi diam saja', 'Bunga mekar berwarna pink hilang', 'Bunga mekar satu dari lima', 'Di iPhone 15 Pro, Safari 18.2, tombolnya diam', 'Sudah klik 12 kali di Chrome 143', 'Terjadi 2026-12-26 jam 20.03', 'https://tandurasa.irfanzharauri.com/kebun kosong']) assert.ok(susunLaporan(t).body.includes(t), t);
});
test('backtick di laporan tidak bisa menutup blok kode', () => {
  const baris = susunLaporan('x\n````\n@seseorang ![](http://contoh.id/a.png)').body.split('\n');
  const pagar = baris[2].replace('text', ''); assert.equal(baris.at(-1), pagar);
  assert.equal(baris.slice(3, -1).some(b => b.includes(pagar)), false);
});
