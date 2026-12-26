# Tandurasa

Prototipe taman bunga bersama. Foto bunga yang kamu temui, tanam di kebunmu, silangkan dua bunga, lalu rangkai jadi buket.

## Menjalankan

Butuh Node 22.17 atau lebih baru.

```sh
npm install
npm run dev
```

lalu buka <http://127.0.0.1:8765/>. Kebun tersimpan per alamat, jadi pakai alamat ini supaya kebun dari versi sebelumnya tetap ada.

Untuk versi jadi: `npm run build`, lalu `npm run preview`. Hasilnya file statis di `build/`.

Pemeriksaan: `npm run check` dan `npm test`.

## Isi folder

| Tempat | Isi |
| --- | --- |
| `src/routes/` | Enam layar dan kerangka halaman |
| `src/lib/komponen/` | Dialog, bunga, dan pemberitahuan |
| `src/lib/kebun.svelte.js` | Kebun, buket, persilangan, dan penyimpanan di peramban |
| `src/lib/simpanan.js` | Bentuk data tersimpan dan pemeriksaannya |
| `src/lib/bunga/` | Model 3D, warna dan persilangan, buket, hamparan depan, data contoh |
| `src/lib/style.css` | Token dan gaya |
| `design/themes/tandurasa/` | Design system |
| `AGENTS.md`, `.agents/` | Panduan untuk agent yang mengerjakan proyek ini |
| `catatan.txt` | Mana yang sungguhan, mana yang simulasi, dan sumbernya |

## Masih simulasi

- Jenis bunga tidak dikenali dari foto, dan foto tidak diubah jadi model 3D. Hanya warnanya yang dipakai.
- Pengguna lain fiktif. Tidak ada akun atau server.
- Data tanaman adalah contoh. Trefle belum tersambung.

Foto tidak diunggah. Kebun dan buket tersimpan di peramban masing-masing.

## Belum diuji

Safari, Firefox, HP dan kamera sungguhan, dan pembaca layar.
