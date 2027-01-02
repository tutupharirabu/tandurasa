---
description: Aturan keamanan dan privasi Tandurasa - kode kebun, server, foto pengguna, simpanan browser, HTML mentah, token Trefle, dependensi.
globs: ["src/lib/domain/storage.js", "src/lib/state/garden.svelte.js", "src/routes/**", "src/hooks.*", "src/lib/server/**", "src/lib/state/account.svelte.js", "src/lib/domain/sync.js", "migrations/**", "cloudflare.config.ts", "vite.config.js", "package.json"]
---

# Tandurasa: Security Rules

Risikonya ada di kode kebun, foto pengguna, isi `localStorage` yang bisa diubah siapa pun di perangkat itu, dan nama bunga yang bebas diketik.

## Kode kebun

- Kode adalah satu-satunya kunci. Server hanya menyimpan hash SHA-256-nya; kode asli hanya ada di cookie dan di tangan pengguna. Hash tanpa garam cukup karena kodenya acak 60 bit, jadi jangan pernah mengizinkan kode buatan pengguna.
- Cookie sesi `kebun`: `httpOnly`, `sameSite: lax`, `secure` di HTTPS. Jangan menyalin kode ke `localStorage`, URL, atau log.
- Endpoint yang membuat atau menerima kode memakai `batasi()`.

## Data di server

- Yang disimpan: nama panggilan, bunga, almanak, buket, dan tulisan kartu. **Alamat IP dan foto tidak pernah masuk database.** IP dipakai sebagai kunci hitungan sementara di `batasi()`, dan ada di log Cloudflare paling lama 7 hari.
- Semua isi dari browser melewati `bacaIsi()`: batas 512 KB, `cleanState()`, dan foto dibuang lagi di server.
- Isi yang rusak ditolak utuh. Membuang sebagian diam-diam membuat perangkat mengira bunganya dicabut.
- Kalau yang disimpan bertambah, perbarui kalimat "Yang dikirim ke server" di `Account.svelte`, halaman `/privacy` beserta tanggalnya, dan kedua README (`README.md`, `README.en.md`). Hal yang sama berlaku kalau yang dikirim ke pihak lain atau yang tampil di Taman bersama berubah.

## Taman bersama

Satu-satunya isi buatan pengguna yang sampai ke orang lain.

- Awalnya tertutup. Hanya pemilik yang bisa menampilkan, dan menarik kembali langsung berlaku.
- Yang keluar hanya hasil `petakUmum()`. Nama bunga buatan pengguna, nama induk, buket, dan kartu tidak pernah ikut.
- Nama panggilan melewati `namaUmum()`. Yang lolos dari saringan disembunyikan pengelola lewat kolom `sembunyi`, lihat `tech.md`.
- Angka genom dibatasi ke rentang bunga buatan kita: jumlah titik di mesh ikut angka itu, jadi genom liar bisa membuat browser pengunjung macet. Jumlah kuntum dibatasi lagi di `kuntum()`.

## Foto

- Foto dikirim begitu dipilih di layar foto, ke `/api/identify` lalu ke Pl@ntNet. Keterangannya tertulis di bawah tombol "Pilih foto" dan di `/privacy`, jadi keduanya harus tetap ada. Foto contoh tidak dikirim.
  <!-- 2027-01-02: "jangan kenali bunga terlebih dahulu tapi foto nya langsung menyocokkan ke model bunga yang paling dekat lalu tanya ke pengguna apakah ini bunga yang benar atau tidak" -->
- Layar foto tidak menampilkan daftar semua jenis, paling banyak tiga calon per foto: daftar itu bisa dipakai membuka seluruh almanak tanpa foto bunganya.
- Yang dikirim gambar ulangan dari canvas, bukan berkas aslinya, supaya lokasi GPS dan data kamera tidak ikut. Server tidak menyimpan atau mencatat fotonya.
- Yang disimpan hanya gambar kecil 176px (`thumb`) dan warna hasil hitungan, bukan foto aslinya.
- URL dari `createObjectURL()` dilepas setelah gambar selesai dimuat atau gagal.

## Isi simpanan

- Semua isi `localStorage` melewati `cleanState()` sebelum dipakai. Field baru harus diperiksa di sana.
- Warna harus cocok dengan `#rrggbb`, dan `thumb` harus diawali `data:image/`, karena keduanya masuk ke `style` dan `src`.
- Setiap akses `localStorage` dibungkus `try/catch`: penyimpanan bisa penuh atau diblokir. Kegagalan simpan harus terlihat lewat `kebun.saveBad`.

## HTML mentah

- `{@html}` hanya untuk konstanta ikon `ALAT` di `bouquet/+page.svelte`. Nama bunga, teks kartu, dan data tanaman selalu lewat `{…}` biasa.

## Lapor masalah

- Laporan jadi issue publik atas nama pemilik token. `susunLaporan()` menghapus kode kebun dan membungkus isinya dalam blok kode, supaya `@nama`, gambar, dan tautan di dalamnya mati. Jangan mengirim teks pengguna ke GitHub tanpa lewat sana.
- `GITHUB_TOKEN` hanya di secret Worker: jenis fine-grained, hanya repo ini, izin Issues saja. Yang dicatat di log hanya status jawabannya, bukan isi laporan.
- `/api/report` memakai `batasi()` dengan hitungan sendiri.

## Pl@ntNet, Trefle, dan GBIF

- `PLANTNET_KEY` hanya ada di `.env` dan secret Worker. Kuncinya ikut di alamat permintaan, jadi jangan mencatat alamat atau galat `fetch` dari `server/identify.js`.
- `/api/identify` memakai `batasi()` dengan hitungan sendiri: jatahnya 500 foto per hari untuk semua pengguna.
- Nama jenis dari foto tampil ke orang lain, jadi bentuknya diperiksa ketat di `cleanJenis()`.

- `TREFLE_TOKEN` hanya dipakai `scripts/catalog.js` di komputer pengembang. Situs tidak pernah memanggil Trefle dan tidak memegang tokennya. GBIF hanya dipanggil dari server, dengan nomor jenis saja.
- `.env` tidak di-commit. `.env.example` tanpa nilai asli.
- Foto disalin ke `static/species/`, bukan dimuat dari server lain, supaya alamat IP pengunjung tidak sampai ke pihak ketiga.
- Skrip katalog menolak foto selain CC BY-SA. Nama pemotret, lisensi, dan "Data: Trefle.io (CC BY 4.0)" wajib bisa dibuka dari fotonya: tooltip `.kredit` lewat hover, ketukan, atau keyboard.

## Dependensi

- Jalankan `npm audit` sebelum menambah atau memperbarui paket, dan commit `package-lock.json` bersamanya.
- Jangan menjalankan `npm audit fix --force`.
