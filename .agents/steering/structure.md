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
| Kebijakan privasi | `src/routes/(layar)/privasi/+page.svelte`, ditautkan dari halaman depan dan dialog kode kebun |
| Pilihan bahasa dan `tr()` | `src/lib/bahasa.svelte.js` |
| Nama bunga, kelangkaan, dan petak dalam bahasa layar | `src/lib/nama.js`, dengan nama Inggris di `src/lib/bunga/nama-en.json` |
| Komponen yang dipakai lebih dari satu layar, atau berdiri sendiri | `src/lib/komponen/` |
| State kebun, buket, dan persilangan | `src/lib/kebun.svelte.js` |
| Masuk, keluar, dan sinkronisasi | `src/lib/akun.svelte.js` |
| Bentuk kode kebun dan penggabungan, tanpa DOM dan jaringan | `src/lib/sinkron.js` |
| Yang boleh dilihat orang lain dari sebuah kebun, tanpa DOM dan jaringan | `src/lib/taman.js` |
| Pengenalan bunga dari foto | `src/lib/kenali.js` memilih jawaban yang layak ditawarkan, dan menyusun daftar untuk `PilihJenis.svelte` dari katalog dan `bunga/umum.json` (buatan `scripts/umum.js`); `src/lib/server/kenali.js` memanggil Pl@ntNet dan GBIF, dari `src/routes/api/kenali/` |
| Laporan masalah dari pengunjung | `src/lib/lapor.js` menyusun isinya; `src/lib/server/lapor.js` membuat issue GitHub, dari `src/routes/api/lapor/` |
| Akses database dan cookie sesi | `src/lib/server/kebun.js`, dipanggil `src/routes/api/` |
| Skema database | File baru bernomor di `migrations/`. Jangan mengubah yang lama |
| Bentuk data tersimpan dan pemeriksaannya | `src/lib/simpanan.js`, tanpa DOM supaya bisa diuji di Node |
| Isi almanak: apa yang membuka siluet, penggabungan, dan daftar yang tampil | `src/lib/almanak.js`, tanpa DOM dan jaringan; dialognya `komponen/Almanak.svelte` |
| Penghubung canvas dengan mesin bunga | `src/lib/gambar.js` |
| Animasi melebur di Silangkan | `src/lib/fusi.js` |
| Ilustrasi layar kosong | Satu berkas adegan di `src/lib/ilustrasi/`, dipasang dengan `komponen/Ilustrasi.svelte` |
| Halaman tidak ditemukan dan kegagalan di luar grup `(layar)` | `src/routes/+error.svelte` |
| Batas layar dan reduced motion | `src/lib/media.js` |
| Gerak pil pilihan aktif | `src/lib/luncur.js` |
| Mesin bunga | `src/lib/bunga/` |
| Gambar untuk `README.md` dan `README.en.md` | `docs/` dan `docs/en/` |
| Gaya | `src/lib/style.css`, di bagian berkomentar yang sesuai |

## Arah dependensi

`routes` → `komponen` → `akun.svelte.js` → `kebun.svelte.js`, `gambar.js` → `simpanan.js`, `media.js`, `toast.svelte.js` → `almanak.js` → `bunga/`

`routes` dan `komponen` → `ilustrasi/` → `bunga/`. `ilustrasi/` JavaScript biasa tanpa Svelte dan tanpa DOM.

`bunga/` tidak mengimpor Svelte, state, atau komponen. Di dalamnya: `flower3d.js` paling dasar, lalu `genes.js` dan `data.js`, lalu `bentuk.js`, lalu `spesies.js`, `bouquet.js`, dan `field.js`.

## Mesin bunga

| File | Isi |
|---|---|
| `flower3d.js` | Genom menjadi mesh dan gambar. `sprite()` untuk gambar diam (disimpan di cache), `render()` untuk yang bergerak |
| `genes.js` | Warna dari foto (`analyze`), pewarisan sifat (`breed`) |
| `spesies.js` | Bentuk 3D 65 spesies asli, kelangkaan, dan `silang()` yang mencocokkan hasil `breed` ke salah satunya. Faktanya di `spesies.json`, buatan `scripts/katalog.js` |
| `bentuk.js` | 52 bentuk untuk jenis di luar katalog, dan petanya menurut marga lalu suku. `PILIHAN` adalah yang tampil di layar foto |
| `bouquet.js` | Menggambar buket, batas posisi, deteksi sentuhan, dan `poster()` untuk PNG |
| `field.js` | Hamparan bunga halaman depan. Menoleh ke kursor, atau ke kemiringan HP begitu sensornya mengirim data |
| `data.js` | 12 preset, pengguna fiktif, `makeGenome()` |

- Bunga majemuk memakai `susun` di genomnya: 1 tandan, 2 bola atau payung, 3 berseling. `letak()` menaruh `m` kuntum, dan genom yang sama menggambar tiap kuntumnya. Tanpa `susun`, bunganya tunggal seperti semula.
- Menambah bentuk: satu baris di `BENTUK_LAIN`, lalu marga atau sukunya di peta. Lihat hasilnya di ketiga mode (`plant`, `head`, `live`), karena bingkainya dihitung `reach()`.
- Semua gambar bunga memakai satu konteks WebGL (`getStudio()`), ditambah satu untuk hamparan depan. Jangan membuat konteks per komponen: browser membatasi jumlahnya.
- `Painter` melempar `Error('no-webgl2')`. Pesan itu diteruskan `handleError` di `hooks.client.js` ke `<svelte:boundary>` di `(layar)/+layout.svelte`.

## Ilustrasi

| File | Isi |
|---|---|
| `ilustrasi/iso.js` | Proyeksi, tepi digores, goresan krayon, potongan (bidang tanah atau batas lain seperti bibir lubang), dan easing |
| `ilustrasi/tangkai.js` | Batang, daun, dan kepala bunga yang dipakai adegan |
| `ilustrasi/buket.js`, `lubang.js`, `kaca.js`, `kamera.js`, `layu.js`, `peti.js` | Satu adegan per berkas |
| `ilustrasi/pot.js` | Dua adegan, `kosong` dan `satu`, dengan `kotak` yang sama |

Menambah adegan cukup satu berkas yang mengekspor default `{ kotak, lama, gerak: [mulai, selesai], bingkai(t) }`, lalu `<Ilustrasi adegan={...} />`.

- `kotak` adalah `viewBox` dalam satuan dunia. `lama` 7 sampai 8 detik, `gerak` paling lama 3,5 detik.
- `bingkai(t)` murni: daftar `[kunci, d, warna, opasitas]` menurut urutan lukis. `d` dari `jalur()`, yang menulis koordinat `SKALA` kali lipat; komponennya yang mengecilkan kembali.
- Daftar kuncinya tetap sama di semua waktu (bentuk yang hilang ber-`d` kosong), dan semua waktu di luar `gerak` menghasilkan bingkai yang sama. Komponennya hanya menggambar selama `gerak`.
- Goresan dan tepi dibuat sekali di tingkat modul. Yang dihitung ulang tiap bingkai hanya proyeksinya.
- Tambahkan adegannya ke daftar di `ilustrasi/ilustrasi.test.js`.

## Kontrak state

- `kebun.flowers`, `kebun.bouquet`, dan riwayat buket memakai `$state.raw`. **Ganti isinya dengan objek baru, jangan diubah di tempat**: perubahan di tempat tidak tampil dan merusak riwayat, karena riwayat menyimpan rujukan ke isi lama.
- Perubahan kebun lewat method `kebun` (`tanam`, `lebur`, `namai`, `cabut`, `kosongkan`, `kembalikan`), perubahan buket lewat `rangkaian`. Keduanya menyimpan sendiri.
- `kebun.almanak` diisi oleh `tanam()`, `lebur()`, dan `kenalkan()`, bukan oleh layar. Mencabut bunga atau mengosongkan kebun tidak menguranginya.
- Panggil `rangkaian.catat()` sebelum `ubah()` supaya bisa diurungkan. Teks kartu sengaja tidak masuk riwayat, kecuali untuk "Mulai lagi".
- Selama bunga diseret, `buket/+page.svelte` mengganti `kebun.bouquet` langsung dan baru menyimpan saat dilepas.
- Foto yang sedang dikerjakan, saringan taman, dan pilihan induk bertahan saat pindah layar.

## Sinkronisasi

`akun.sinkronkan()` mengambil isi server, menggabungkannya dengan isi lokal, lalu mengirim kalau berbeda. Dipicu 1,5 detik setelah `kebun.simpan()`, saat tab kembali terlihat, dan saat jaringan tersambung.

- Penggabungan tiga arah di `gabung()`: `kebun.sinkron` mencatat isi terakhir yang sama. Tanpa catatan itu, bunga yang dicabut tidak bisa dibedakan dari bunga baru di perangkat lain.
- **`kebun.sinkron` selalu ditulis bersama isinya** lewat `tulis()`. Kalau dipisah, dua tab bisa saling menghapus bunga.
- Kalau isi lokal rusak, `sinkron` dikosongkan supaya bunga yang hilang diambil lagi dari server.
- Bunga tidak pernah berubah setelah ditanam: `namai()` menggantinya dengan bunga ber-id baru. Kalau nanti bisa diubah di tempat, `gabung()` dan `beda()` harus ikut diubah karena keduanya hanya membandingkan id.
- `versi` mencegah perangkat menimpa simpanan yang belum dilihatnya: server menjawab 409, lalu klien menggabung ulang.
- Buket yang diubah di dua perangkat sekaligus: yang terakhir mengirim menang.
- Almanak digabung per jenis, yang `at`-nya terbaru menang. Isinya hanya bertambah: kalau nanti bisa dihapus, `gabungAlmanak()` harus ikut diubah supaya isi lama dari perangkat lain tidak muncul lagi. Simpanan tanpa almanak diisi dari bunga yang masih tumbuh lewat `dariKebun()`.

## Taman bersama

Kolom `kebun.petak` berisi salinan umum buatan `petakUmum()`, atau `NULL` kalau pemiliknya tidak menampilkan kebun. Disusun ulang setiap kali kebunnya tersimpan, dan `GET /api/taman` hanya membaca kolom itu, tidak pernah `isi`. Isinya 10 kebun sekali minta (`?lewati=10` untuk berikutnya, paling jauh 50), karena setiap bunga memegang kanvas sendiri.

- Menambah yang bisa dilihat orang lain berarti mengubah `petakUmum()`, kalimat di `Akun.svelte`, dan kedua README bersamaan.
- Preset dan hasil silang dikirim sebagai `slug` saja, dan genomnya diambil dari katalog di browser pengunjung. Bunga dari foto selalu membawa genomnya, yang angkanya sudah dibatasi, supaya warna fotonya tidak hilang walau jenisnya dikenal.
- Salinan lama tidak ikut berubah saat aturan `taman.js` berubah, sampai pemiliknya menyimpan lagi.

## Canvas di Svelte

- Hubungkan canvas lewat `{@attach}` dan kembalikan fungsi pembersih untuk `requestAnimationFrame` dan listener.
- Gambar diam memakai `Sprite.svelte`, yang antreannya dibatasi 14ms per bingkai. Model yang bisa diputar memakai `Hidup.svelte`.

## Dialog

Semua dialog memakai `Dialog.svelte` dan dipasang dengan `{#if}`. Tutup dengan fungsi `tutup` dari snippet, bukan dengan mengubah kondisi `{#if}` langsung, supaya fokus kembali ke tombol pembukanya.
