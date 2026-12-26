---
inclusion: always
---

# Tandurasa: Project Conventions

## Produk

| Layar | Rute | Tugas |
|---|---|---|
| Depan | `/` | Hamparan bunga dan pintu masuk |
| Taman bersama | `/taman` | Petak pengguna contoh, saring dan cari |
| Kebunku | `/kebun` | Bunga milik pengguna: tanam, cabut, kosongkan |
| Tanam dari foto | `/foto` | Mengambil warna dari foto, lalu memilih bentuk |
| Silangkan | `/silang` | Dua induk menjadi satu anak |
| Buket | `/buket` | Merangkai, menulis kartu, menyimpan PNG |

Tautan versi lama (`#/kebun`) dialihkan di `src/hooks.client.js`.

## Sungguhan dan simulasi

| Sungguhan | Simulasi |
|---|---|
| Model 3D, warna dari foto, pewarisan sifat, buket, simpanan browser | Pengenalan jenis dari foto, bentuk 3D dari foto, pengguna lain, data Trefle |

Daftar lengkap dan sumber data ada di `catatan.txt`. Kalau sebuah simulasi menjadi sungguhan, perbarui file itu, `README.md`, dan teks di layar bersamaan.

## Istilah

| Konsep | Di layar | Di kode |
|---|---|---|
| Parameter pembentuk satu bunga | tidak ditampilkan | genom, `g` |
| Asal bunga | preset, dari foto, persilangan | `origin`: `preset`, `foto`, `silang` |
| Kebun satu pengguna | petak | `petak` |
| Tempat kosong di kebun | Tanam di sini | `.lubang` |
| Bunga di dalam buket | tangkai | `items` |
| Hasil silang | anak | `kid` |
| Mencabut bunga | Cabut | `cabut()`, bisa dikembalikan dari `bin` |

Identifier domain berbahasa Indonesia (`tanam`, `cabut`, `silangkan`). Ikuti itu untuk kode baru.

## Bahasa

- Teks layar berbahasa Indonesia, menyapa dengan "kamu", dan ditulis langsung di komponennya. Tidak ada i18n.
- Nama ilmiah ditulis miring dengan `<em>`.

## Nilai yang harus diubah bersamaan

Mengubah satu saja menimbulkan bug yang tidak tertangkap build.

| Nilai | Tempat |
|---|---|
| Nama rute | folder di `src/routes/(layar)/`, navigasi `src/routes/+layout.svelte`, regex `src/hooks.client.js`, `body[data-view=…]` di `style.css`, `/kebun` di `kebun.svelte.js` |
| Alamat `127.0.0.1:8765` | `vite.config.js`, `README.md`, `catatan.txt` |
| Batas layar 720px dan 900px | `media.js`, dua `@media` di `style.css`; 720 juga di `bunga/field.js` |
| Warna langit `#CBE7EA` | `--langit` di `style.css`, `theme-color` di `app.html` |
| Warna daun `#12604A` | `--daun` di `style.css`, latar `poster()` di `bunga/bouquet.js` |
| Panjang teks kartu 24 dan 140 | `Kartu.svelte`, `cleanState()` di `simpanan.js` |
| Skala bunga 0,6 sampai 1,7 | `aksi()` di `buket/+page.svelte`, `cleanState()` |
| Nama font | `@font-face` di `style.css`, `poster()`, `Kartu.svelte` |
| Token `:root` | `style.css`, `design/themes/tandurasa/tokens.json`, `DESIGN.md` |
