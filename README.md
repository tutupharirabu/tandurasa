# Tandurasa

Prototipe taman bunga bersama. Foto bunga yang kamu temui, tanam di kebunmu, silangkan dua bunga, lalu rangkai jadi buket. Kebun tersimpan di peramban, dan bisa dibuat permanen dengan kode kebun.

Situs: <https://tandurasa.irfanzharauri.com>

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

## Isi folder

| Tempat | Isi |
| --- | --- |
| `src/routes/` | Enam layar dan kerangka halaman |
| `src/lib/komponen/` | Dialog, bunga, dan pemberitahuan |
| `src/lib/kebun.svelte.js` | Kebun, buket, persilangan, dan penyimpanan di peramban |
| `src/lib/akun.svelte.js`, `src/lib/sinkron.js` | Kode kebun dan penggabungan antar perangkat |
| `src/routes/api/`, `src/lib/server/`, `migrations/` | Server dan database kebun permanen |
| `src/lib/simpanan.js` | Bentuk data tersimpan dan pemeriksaannya |
| `src/lib/bunga/` | Model 3D, warna dan persilangan, buket, hamparan depan, data contoh |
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
