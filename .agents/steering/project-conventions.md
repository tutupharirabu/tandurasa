---
inclusion: always
---

# Tandurasa: Project Conventions

## Produk

| Layar | Rute | Tugas |
|---|---|---|
| Depan | `/` | Hamparan bunga, nama panggilan (opsional), dan pintu masuk kode kebun |
| Taman bersama | `/community` | Petak sendiri, kebun orang lain yang memilih tampil, dan pengguna contoh selama masih sepi; saring dan cari |
| Kebunku | `/garden` | Bunga milik pengguna: tanam, cabut, kosongkan |
| Tanam dari foto | `/photo` | Mencocokkan foto dengan bunga yang paling mirip, menanyakan benar atau tidak, lalu menanamnya dengan warna dari foto |
| Silangkan | `/crossbreed` | Dua induk dicocokkan ke satu spesies asli |
| Buket | `/bouquet` | Merangkai, menulis kartu, menyimpan PNG |

Alamat halaman lama (`/taman`, `/kebun`, `/foto`, `/silang`, `/buket`, `/privasi`) dialihkan di `_redirects` di akar proyek, dan tautan hash versi lama (`#/taman`, `#/kebun`, `#/foto`, `#/silang`, `#/buket`) dialihkan di `src/hooks.client.js`. Kalau rute diganti nama lagi, alamat lama harus tetap dialihkan.

## Sungguhan dan simulasi

| Sungguhan | Simulasi |
|---|---|
| Model 3D, warna dari foto, pengenalan jenis lewat Pl@ntNet, buket, simpanan browser, kebun orang lain yang tampil, data 12 bunga koleksi, data dan foto 65 spesies hasil silang | Bentuk 3D dari foto, empat pengguna contoh, hubungan induk dan hasil silang |

Daftar lengkap dan sumber data ada di `notes.txt`. Kalau sebuah simulasi menjadi sungguhan, perbarui file itu. Layar tidak memberi label simulasi atau contoh, tetapi juga tidak menyebut yang masih simulasi sebagai sungguhan.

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
| Jenis bunga dari foto, yang sudah dibenarkan pengguna | nama ilmiah; "Belum dikenali" hanya di simpanan lama | `slug` kalau ada di katalog, selain itu `jenis`; dibaca lewat `jenisnya()` |
| Label di bawah nama bunga | tingkat kelangkaan | `tingkat()` di `src/lib/domain/storage.js` |
| Kebun satu pengguna di taman | petak | `petak`; salinan umumnya di server kolom `petak` |
| Tempat kosong di kebun | Tanam di sini | `.lubang` |
| Bunga di dalam buket | tangkai | `items` |
| Hasil silang | nama spesiesnya | `kid.sp`, dari `SPESIES` |
| Jumlah catatan temuan di GBIF | Umum, Jarang, Langka, Sangat langka | `kelangkaan()` |
| 12 bunga yang bisa langsung ditanam | koleksi | `PRESET` |
| Jenis yang pernah didapat dan bisa ditanam lagi, dari foto dan dari persilangan secara terpisah | almanak; yang belum tampil sebagai siluet hitam | `kebun.almanak`, `src/lib/domain/almanac.js` |
| Rahasia pembuka kebun permanen | kode kebun | `kode`, 12 karakter; di layar `MEKAR-XXXX-XXXX-XXXX` |
| Isi terakhir yang sama di server dan perangkat | tidak ditampilkan | catatan, `kebun.sinkron` |
| Mencabut bunga | Cabut | `cabut()`, bisa dikembalikan dari `bin` |
| Induk habis saat disilangkan | melebur, habis | `lebur()`, sengaja tidak masuk `bin` |

Identifier domain berbahasa Indonesia (`tanam`, `cabut`, `silangkan`). Ikuti itu untuk kode baru.

Nama file dan folder berbahasa Inggris, sedangkan identifier di kode tetap berbahasa Indonesia.
<!-- 2027-01-02: "perbaiki penamaan seluruh file dan folder ke inggris agar menghindari ambiguitas dan menekankan efisiensi dong" -->
Berkas di `migrations/` tidak pernah diganti namanya, karena D1 mencatat migrasi yang sudah dijalankan menurut nama berkasnya; nama baru akan menjalankannya lagi di produksi.
Uji ada di `tests/`.
<!-- 2027-01-02: "itu file test jangan gabungkan jadi satu dong buat folder test sendiri" -->

## Bahasa

- Layar tampil dalam bahasa Indonesia (menyapa dengan "kamu") atau Inggris. Keduanya ditulis berdampingan di komponennya: `tr('Kebunku', 'My garden')` dari `src/lib/i18n/language.svelte.js`. Teks baru selalu ditulis dalam dua bahasa.
- Bahasa Inggrisnya ditulis dari awal untuk pembaca Inggris, bukan diterjemahkan kata per kata. Ejaan Amerika, huruf kapital hanya di awal kalimat.
- `tr()` dipanggil saat menampilkan. Teks di konstanta modul ditulis sebagai pasangan `[id, en]` lalu ditampilkan dengan `tr(...pasangan)`, begitu juga semua data di `src/lib/flowers/`.
- Yang tersimpan tidak ikut bahasa. Nama bunga bawaan ditampilkan lewat `sebut()`, dan `tingkat()` serta `kelangkaan()` tetap kunci berbahasa Indonesia yang ditampilkan lewat `namaTingkat()`.
- Kunjungan pertama mengikuti bahasa peramban. Yang sudah punya kebun sebelum ada pilihan ini tetap berbahasa Indonesia. Tombolnya di kanan atas semua layar.
- Laporan masalah di GitHub tetap berbahasa Indonesia.
- Nama ilmiah ditulis miring dengan `<em>`.

## Nilai yang harus diubah bersamaan

Mengubah satu saja menimbulkan bug yang tidak tertangkap build.

| Nilai | Tempat |
|---|---|
| Nama rute | folder di `src/routes/(screens)/`, navigasi `src/routes/+layout.svelte`, regex `src/hooks.client.js`, `_redirects` untuk pengalihan alamat lama, `body[data-view=...]` di `src/lib/assets/style.css`, `/garden` di `src/lib/state/garden.svelte.js` |
| Alamat `127.0.0.1:8765` | `vite.config.js`, `notes.txt` |
| Batas layar 720px dan 900px | `src/lib/ui/media.js`, dua `@media` di `src/lib/assets/style.css`; 720 juga di `src/lib/flowers/field.js` |
| Warna langit `#CBE7EA` | `--langit` di `src/lib/assets/style.css`, `theme-color` di `src/app.html` |
| Warna daun `#12604A` | `--daun` di `src/lib/assets/style.css`, latar `poster()` di `src/lib/flowers/bouquet.js` |
| ID database D1 | `cloudflare.config.ts`, skrip `db` di `package.json` |
| Nama bunga bawaan dan nama Inggrisnya | `src/lib/flowers/data.js`, `NAMA` di `src/lib/flowers/species.js`, `NAMA` di `scripts/common.js`, `src/lib/i18n/names-en.json` |
| Panjang nama panggilan 24 | `src/routes/+page.svelte`, `cleanState()` di `src/lib/domain/storage.js` |
| Nama bunga yang tampil untuk umum dan batas 12 bunga | `src/lib/domain/community.js`; angka 12 juga di `README.md`, `README.en.md`, dan `notes.txt` |
| Bentuk kode kebun | `src/lib/domain/sync.js`, teks dan placeholder `Account.svelte`, pesan 400 di `src/lib/state/account.svelte.js` |
| Panjang teks kartu 24 dan 140 | `Card.svelte`, `cleanState()` di `src/lib/domain/storage.js` |
| Skala bunga 0,6 sampai 1,7 | `aksi()` di `src/routes/(screens)/bouquet/+page.svelte`, `cleanState()` |
| Nama font | `@font-face` di `src/lib/assets/style.css`, `poster()`, `Card.svelte` |
| Bunga merek `HERO` | `src/lib/flowers/data.js`, tiga berkas logo di `DESIGN.md` §1 |
| Spesies hasil silang | `FOTO` di `scripts/catalog.js`, `BENTUK` dan `NAMA` di `src/lib/flowers/species.js`, lalu `npm run catalog` |
| Bentuk bunga di luar katalog | `BENTUK_LAIN`, `MARGA`, `SUKU`, dan `PILIHAN` di `src/lib/flowers/shapes.js`; jumlahnya juga di `structure.md` dan `notes.txt` |
| Jenis untuk pencocokan dari warna dan "Pilih jenisnya" di bunga foto lama, serta siluet bagian foto di almanak | `NAMA` di `scripts/common.js`, lalu `node scripts/common.js`; tiap bentuk di `src/lib/flowers/shapes.js` minimal punya satu jenis; jumlahnya di `notes.txt` |
| Token `:root` | `src/lib/assets/style.css`, `design/themes/tandurasa/tokens.json`, `DESIGN.md` |
