---
inclusion: always
---

# Tandurasa: Project Conventions

## Produk

| Layar | Rute | Tugas |
|---|---|---|
| Depan | `/` | Hamparan bunga, nama panggilan (opsional), dan pintu masuk kode kebun |
| Taman bersama | `/taman` | Petak sendiri, kebun orang lain yang memilih tampil, dan pengguna contoh selama masih sepi; saring dan cari |
| Kebunku | `/kebun` | Bunga milik pengguna: tanam, cabut, kosongkan |
| Tanam dari foto | `/foto` | Mengambil warna dari foto, mengenali jenisnya kalau diminta, lalu memilih bentuk |
| Silangkan | `/silang` | Dua induk dicocokkan ke satu spesies asli |
| Buket | `/buket` | Merangkai, menulis kartu, menyimpan PNG |

Tautan versi lama (`#/kebun`) dialihkan di `src/hooks.client.js`.

## Sungguhan dan simulasi

| Sungguhan | Simulasi |
|---|---|
| Model 3D, warna dari foto, pengenalan jenis lewat Pl@ntNet, buket, simpanan browser, kebun orang lain yang tampil, data 12 bunga koleksi, data dan foto 65 spesies hasil silang | Bentuk 3D dari foto, empat pengguna contoh, hubungan induk dan hasil silang |

Daftar lengkap dan sumber data ada di `catatan.txt`. Kalau sebuah simulasi menjadi sungguhan, perbarui file itu. Layar tidak memberi label simulasi atau contoh, tetapi juga tidak menyebut yang masih simulasi sebagai sungguhan.

`README.md` (Indonesia) dan `README.en.md` (Inggris) adalah halaman perkenalan untuk calon pengguna, bukan panduan pengembangan. Isinya sama, jadi keduanya diubah bersamaan. Info teknis ditulis di `.agents/steering/`. Yang masih simulasi tidak boleh dijanjikan di sana.
<!-- 2026-12-26: "informasi ini seperti informasi marketing aja dong bukan readme untuk pengembangan" -->

## Penyimpanan

- **Tanpa kode:** nama, kebun, almanak, dan buket hanya di browser itu.
- **Dengan kode:** disalin ke server dan digabung dengan perangkat lain yang memakai kode sama. Tidak ada email, kata sandi, atau IP.
  <!-- 2026-12-26: "ip ga usah disimpan tapi simpan session kebunnya di browser masing masing pengguna" -->
- **Tampil di Taman bersama:** pilihan terpisah yang awalnya mati, dan butuh kode kebun. Keluar tidak menyembunyikannya.
- Keluar mengosongkan perangkat itu, supaya kebun dua orang tidak tercampur.

## Istilah

| Konsep | Di layar | Di kode |
|---|---|---|
| Parameter pembentuk satu bunga | tidak ditampilkan | genom, `g` |
| Asal bunga | hanya di detail bunga | `origin`: `preset`, `foto`, `silang` |
| Jenis bunga dari foto, dikenali atau dipilih sendiri | nama ilmiah; "Belum dikenali" hanya di simpanan lama | `slug` kalau ada di katalog, selain itu `jenis`; dibaca lewat `jenisnya()` |
| Label di bawah nama bunga | tingkat kelangkaan | `tingkat()` di `simpanan.js` |
| Kebun satu pengguna di taman | petak | `petak`; salinan umumnya di server kolom `petak` |
| Tempat kosong di kebun | Tanam di sini | `.lubang` |
| Bunga di dalam buket | tangkai | `items` |
| Hasil silang | nama spesiesnya | `kid.sp`, dari `SPESIES` |
| Jumlah catatan temuan di GBIF | Umum, Jarang, Langka, Sangat langka | `kelangkaan()` |
| 12 bunga yang bisa langsung ditanam | koleksi | `PRESET` |
| Jenis yang pernah didapat dan bisa ditanam lagi, dari foto dan dari persilangan secara terpisah | almanak; yang belum tampil sebagai siluet hitam | `kebun.almanak`, `almanak.js` |
| Rahasia pembuka kebun permanen | kode kebun | `kode`, 12 karakter; di layar `MEKAR-XXXX-XXXX-XXXX` |
| Isi terakhir yang sama di server dan perangkat | tidak ditampilkan | catatan, `kebun.sinkron` |
| Mencabut bunga | Cabut | `cabut()`, bisa dikembalikan dari `bin` |
| Induk habis saat disilangkan | melebur, habis | `lebur()`, sengaja tidak masuk `bin` |

Identifier domain berbahasa Indonesia (`tanam`, `cabut`, `silangkan`). Ikuti itu untuk kode baru.

## Bahasa

- Layar tampil dalam bahasa Indonesia (menyapa dengan "kamu") atau Inggris. Keduanya ditulis berdampingan di komponennya: `tr('Kebunku', 'My garden')` dari `bahasa.svelte.js`. Teks baru selalu ditulis dalam dua bahasa.
- Bahasa Inggrisnya ditulis dari awal untuk pembaca Inggris, bukan diterjemahkan kata per kata. Ejaan Amerika, huruf kapital hanya di awal kalimat.
- `tr()` dipanggil saat menampilkan. Teks di konstanta modul ditulis sebagai pasangan `[id, en]` lalu ditampilkan dengan `tr(...pasangan)`, begitu juga semua data di `bunga/`.
- Yang tersimpan tidak ikut bahasa. Nama bunga bawaan ditampilkan lewat `sebut()`, dan `tingkat()` serta `kelangkaan()` tetap kunci berbahasa Indonesia yang ditampilkan lewat `namaTingkat()`.
- Kunjungan pertama mengikuti bahasa peramban. Yang sudah punya kebun sebelum ada pilihan ini tetap berbahasa Indonesia. Tombolnya di kanan atas semua layar.
- Laporan masalah di GitHub tetap berbahasa Indonesia.
- Nama ilmiah ditulis miring dengan `<em>`.

## Nilai yang harus diubah bersamaan

Mengubah satu saja menimbulkan bug yang tidak tertangkap build.

| Nilai | Tempat |
|---|---|
| Nama rute | folder di `src/routes/(layar)/`, navigasi `src/routes/+layout.svelte`, regex `src/hooks.client.js`, `body[data-view=…]` di `style.css`, `/kebun` di `kebun.svelte.js` |
| Alamat `127.0.0.1:8765` | `vite.config.js`, `catatan.txt` |
| Batas layar 720px dan 900px | `media.js`, dua `@media` di `style.css`; 720 juga di `bunga/field.js` |
| Warna langit `#CBE7EA` | `--langit` di `style.css`, `theme-color` di `app.html` |
| Warna daun `#12604A` | `--daun` di `style.css`, latar `poster()` di `bunga/bouquet.js` |
| ID database D1 | `cloudflare.config.ts`, skrip `db` di `package.json` |
| Nama bunga bawaan dan nama Inggrisnya | `bunga/data.js`, `NAMA` di `bunga/spesies.js`, `NAMA` di `scripts/umum.js`, `bunga/nama-en.json` |
| Panjang nama panggilan 24 | `src/routes/+page.svelte`, `cleanState()` di `simpanan.js` |
| Nama bunga yang tampil untuk umum dan batas 12 bunga | `taman.js`; angka 12 juga di `README.md`, `README.en.md`, dan `catatan.txt` |
| Bentuk kode kebun | `sinkron.js`, teks dan placeholder `Akun.svelte`, pesan 400 di `akun.svelte.js` |
| Panjang teks kartu 24 dan 140 | `Kartu.svelte`, `cleanState()` di `simpanan.js` |
| Skala bunga 0,6 sampai 1,7 | `aksi()` di `buket/+page.svelte`, `cleanState()` |
| Nama font | `@font-face` di `style.css`, `poster()`, `Kartu.svelte` |
| Bunga merek `HERO` | `bunga/data.js`, tiga berkas logo di `DESIGN.md` §1 |
| Spesies hasil silang | `FOTO` di `scripts/katalog.js`, `BENTUK` dan `NAMA` di `bunga/spesies.js`, lalu `npm run katalog` |
| Bentuk bunga di luar katalog | `BENTUK_LAIN`, `MARGA`, `SUKU`, dan `PILIHAN` di `bunga/bentuk.js`; jumlahnya juga di `structure.md` dan `catatan.txt` |
| Jenis yang bisa dipilih sendiri di layar foto, dan siluet bagian foto di almanak | `NAMA` di `scripts/umum.js`, lalu `node scripts/umum.js`; tiap bentuk di `bentuk.js` minimal punya satu jenis; jumlahnya di `catatan.txt` |
| Token `:root` | `style.css`, `design/themes/tandurasa/tokens.json`, `DESIGN.md` |
