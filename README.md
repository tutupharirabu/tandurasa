# Tandurasa

Taman bunga 3D di browser. Kamu menanam bunga dari foto atau dari 12 bunga preset, menyilangkan dua bunga, lalu merangkainya jadi buket. Semua bunganya digambar kode dengan WebGL2, tanpa library 3D dan tanpa file model.

Situs: <https://tandurasa.irfanzharauri.com>

## Yang bisa dilakukan

- **Tanam dari foto.** Warna kelopak dan bagian tengah diambil dari fotomu, lalu kamu memilih bentuk yang paling mirip. Fotonya diproses di browser dan tidak dikirim ke mana pun.
- **Silangkan dua bunga.** Kedua induk melebur, lalu muncul salah satu dari 65 spesies asli, lengkap dengan nama ilmiah, foto, dan tingkat kelangkaannya. Makin langka spesiesnya, makin kecil peluangnya.
- **Rangkai buket.** Paling banyak 24 tangkai, dengan pilihan kertas, tisu, dan kartu. Hasilnya bisa disimpan sebagai PNG.
- **Buka di perangkat lain.** Kebun tersimpan di browser. Dengan kode kebun, kebun yang sama bisa dibuka di perangkat lain tanpa email atau kata sandi.

### Tingkat kelangkaan

Dihitung dari jumlah catatan temuan spesies itu di GBIF. Artinya jarang tercatat, belum tentu hampir punah. Status IUCN ditampilkan terpisah kalau ada.

| Tingkat | Catatan di GBIF | Jumlah spesies |
| --- | --- | --- |
| Umum | 10.000 atau lebih | 19 |
| Jarang | 1.000 sampai 9.999 | 25 |
| Langka | 100 sampai 999 | 16 |
| Sangat langka | di bawah 100 | 5 |

## Menjalankan

Butuh Node 22.17 atau lebih baru.

```sh
npm install
npm run dev
```

lalu buka <http://127.0.0.1:8765/>. Kebun tersimpan per alamat, jadi pakai alamat ini supaya kebun dari versi sebelumnya tetap ada.

Untuk versi jadi: `npm run build`, lalu `npm run preview`. Hasilnya Cloudflare Worker di `.cloudflare/output/`.

Database lokal (D1) dibuat otomatis di `.cloudflare/state/` saat `dev` atau `preview` dijalankan, terpisah dari database situs.

Pemeriksaan: `npm run check` dan `npm test`.

Katalog hasil silang (`src/lib/bunga/spesies.json` dan `static/spesies/`) sudah ada di repo. Untuk menyusunnya ulang di macOS, salin `.env.example` ke `.env`, isi `TREFLE_TOKEN`, lalu `npm run katalog`.

## Deploy

Push ke GitHub tidak memperbarui situs. Deploy dijalankan manual ke Cloudflare Workers:

```sh
npx cf deploy
```

Kalau ada migrasi database baru, jalankan dulu sesuai `.agents/steering/tech.md`.

## Isi folder

| Tempat | Isi |
| --- | --- |
| `src/routes/` | Enam layar dan kerangka halaman |
| `src/lib/komponen/` | Dialog, bunga, dan pemberitahuan |
| `src/lib/kebun.svelte.js` | Kebun, buket, persilangan, dan penyimpanan di peramban |
| `src/lib/akun.svelte.js`, `src/lib/sinkron.js` | Kode kebun dan penggabungan antar perangkat |
| `src/routes/api/`, `src/lib/server/`, `migrations/` | Server dan database kebun permanen |
| `src/lib/simpanan.js` | Bentuk data tersimpan dan pemeriksaannya |
| `src/lib/bunga/` | Model 3D, warna dari foto, spesies dan persilangan, buket, hamparan depan |
| `src/lib/fusi.js` | Animasi dua induk melebur jadi bunga baru |
| `scripts/` | Pemeriksa aturan desain dan penyusun katalog spesies |
| `src/lib/style.css` | Token dan gaya |
| `design/themes/tandurasa/` | Design system |
| `AGENTS.md`, `.agents/` | Panduan untuk agent yang mengerjakan proyek ini |
| `catatan.txt` | Mana yang sungguhan, mana yang simulasi, dan sumbernya |

## Masih simulasi

- Jenis bunga tidak dikenali dari foto, dan foto tidak diubah jadi model 3D. Hanya warnanya yang dipakai.
- Pengguna lain fiktif. Taman bersama belum menampilkan kebun orang lain.
- Persilangan adalah permainan. Bunga yang muncul spesies asli, tapi bukan keturunan kedua induknya, dan model 3D-nya pendekatan dari foto.
- Data 12 bunga preset adalah contoh yang ditulis tangan.

## Yang disimpan

- Tanpa kode kebun: semuanya hanya di peramban.
- Dengan kode kebun: nama panggilan, bunga, buket, dan tulisan kartu juga disimpan di server. Kode aslinya tidak disimpan, jadi kode yang hilang tidak bisa dipulihkan.
- Tidak pernah disimpan di server: foto dan alamat IP.

## Sumber data dan foto

- Data spesies: [Trefle.io](https://trefle.io/), CC BY 4.0. Jumlah catatan temuan dan status IUCN: [GBIF](https://www.gbif.org/).
- Foto di `static/spesies/`: kontributor Pl@ntNet lewat Trefle, CC BY-SA, diperkecil. Nama pemotret dan tautan aslinya ada di `spesies.json`.

## Belum diuji

Safari, Firefox, HP dan kamera sungguhan, dan pembaca layar.
