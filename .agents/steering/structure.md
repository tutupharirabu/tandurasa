---
inclusion: always
---

# Tandurasa: Structure

## Penempatan

| Yang ditambah | Tempat |
|---|---|
| Layar baru | `src/routes/(layar)/<nama>/+page.svelte`. Grup `(layar)` memberi `<main>`, pita gagal simpan, dan penanganan error |
| Halaman depan | `src/routes/+page.svelte`, di luar grup karena memenuhi layar |
| Navigasi dan toast | `src/routes/+layout.svelte` |
| Komponen yang dipakai lebih dari satu layar, atau berdiri sendiri | `src/lib/komponen/` |
| State kebun, buket, dan persilangan | `src/lib/kebun.svelte.js` |
| Bentuk data tersimpan dan pemeriksaannya | `src/lib/simpanan.js`, tanpa DOM supaya bisa diuji di Node |
| Penghubung canvas dengan mesin bunga | `src/lib/gambar.js` |
| Batas layar dan reduced motion | `src/lib/media.js` |
| Mesin bunga | `src/lib/bunga/` |
| Gaya | `src/lib/style.css`, di bagian berkomentar yang sesuai |

## Arah dependensi

`routes` → `komponen` → `kebun.svelte.js`, `gambar.js` → `simpanan.js`, `media.js`, `toast.svelte.js` → `bunga/`

`bunga/` tidak mengimpor Svelte, state, atau komponen. Di dalamnya: `flower3d.js` paling dasar, lalu `genes.js` dan `data.js`, lalu `bouquet.js` dan `field.js`.

## Mesin bunga

| File | Isi |
|---|---|
| `flower3d.js` | Genom menjadi mesh dan gambar. `sprite()` untuk gambar diam (disimpan di cache), `render()` untuk yang bergerak |
| `genes.js` | Warna dari foto (`analyze`), pewarisan sifat (`breed`), nama campuran |
| `bouquet.js` | Menggambar buket, batas posisi, deteksi sentuhan, dan `poster()` untuk PNG |
| `field.js` | Hamparan bunga halaman depan |
| `data.js` | 12 preset, pengguna fiktif, `makeGenome()` |

- Semua gambar bunga memakai satu konteks WebGL (`getStudio()`), ditambah satu untuk hamparan depan. Jangan membuat konteks per komponen: browser membatasi jumlahnya.
- `Painter` melempar `Error('no-webgl2')`. Pesan itu diteruskan `handleError` di `hooks.client.js` ke `<svelte:boundary>` di `(layar)/+layout.svelte`.

## Kontrak state

- `kebun.flowers`, `kebun.bouquet`, dan riwayat buket memakai `$state.raw`. **Ganti isinya dengan objek baru, jangan diubah di tempat**: perubahan di tempat tidak tampil dan merusak riwayat, karena riwayat menyimpan rujukan ke isi lama.
- Perubahan kebun lewat method `kebun` (`tanam`, `cabut`, `kosongkan`, `kembalikan`), perubahan buket lewat `rangkaian`. Keduanya menyimpan sendiri.
- Panggil `rangkaian.catat()` sebelum `ubah()` supaya bisa diurungkan. Teks kartu sengaja tidak masuk riwayat, kecuali untuk "Mulai lagi".
- Selama bunga diseret, `buket/+page.svelte` mengganti `kebun.bouquet` langsung dan baru menyimpan saat dilepas.
- Foto yang sedang dikerjakan, saringan taman, dan pilihan induk bertahan saat pindah layar.

## Canvas di Svelte

- Hubungkan canvas lewat `{@attach}` dan kembalikan fungsi pembersih untuk `requestAnimationFrame` dan listener.
- Gambar diam memakai `Sprite.svelte`, yang antreannya dibatasi 14ms per bingkai. Model yang bisa diputar memakai `Hidup.svelte`.

## Dialog

Semua dialog memakai `Dialog.svelte` dan dipasang dengan `{#if}`. Tutup dengan fungsi `tutup` dari snippet, bukan dengan mengubah kondisi `{#if}` langsung, supaya fokus kembali ke tombol pembukanya.
