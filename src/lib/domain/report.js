/* Menyusun laporan pengunjung jadi issue GitHub, tanpa jaringan supaya bisa diuji. */
export const MAKS_LAPORAN = 2000;

// Bentuk yang diterima bacaKode(): 12 karakter tanpa U, menyambung atau per empat, dengan atau tanpa awalan. Kata empat huruf di sebelahnya ikut terambil, supaya kodenya tidak terpotong.
const KODE = /(?<![0-9A-Z])(MEKAR[^0-9A-Z]{0,3})?(?:[0-9A-TV-Z]{12}|[0-9A-TV-Z]{4}(?:[^0-9A-Z]{1,3}[0-9A-TV-Z]{4}){2,})(?![0-9A-Z])/gi;
// shortcut: "saya coba klik" juga 12 karakter yang sah, jadi huruf kecil tanpa awalan, angka, dan tanda hubung dibiarkan. Hanya sekitar 1 dari 90 kode yang tidak punya angka.
const sensor = (k, awalan) => awalan || /[0-9\u2010-\u2015-]/.test(k) || /(?:[A-Z]{4}[^a-z]*){3}/.test(k) ? '[kode kebun dihapus]' : k;

/** @returns { title, body }, atau null kalau tulisannya kosong atau kepanjangan */
export function susunLaporan(teks) {
  if (typeof teks !== 'string' || teks.length > MAKS_LAPORAN) return null;
  // Laporannya dibaca umum, sedangkan kode kebun adalah kunci.
  const isi = teks.trim().replace(KODE, sensor); if (!isi) return null;
  const awal = isi.split(/\r?\n/)[0];
  // Blok kode mematikan markdown, jadi @nama tidak memanggil orang dan gambar tidak dimuat. Pagarnya lebih panjang dari backtick di dalamnya.
  const pagar = '`'.repeat(Math.max(2, ...(isi.match(/`+/g) ?? []).map(b => b.length)) + 1);
  return { title: 'Laporan: ' + (awal.length > 70 ? awal.slice(0, 69).trimEnd() + '…' : awal), body: `Dikirim lewat formulir di situs, tanpa akun GitHub.\n\n${pagar}text\n${isi}\n${pagar}` };
}
