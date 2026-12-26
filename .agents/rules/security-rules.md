---
description: Aturan keamanan dan privasi Tandurasa - kode kebun, server, foto pengguna, simpanan browser, HTML mentah, token Trefle, dependensi.
globs: ["src/lib/simpanan.js", "src/lib/kebun.svelte.js", "src/routes/**", "src/hooks.*", "src/lib/server/**", "src/lib/akun.svelte.js", "src/lib/sinkron.js", "migrations/**", "cloudflare.config.ts", "vite.config.js", "package.json"]
---

# Tandurasa: Security Rules

Risikonya ada di kode kebun, foto pengguna, isi `localStorage` yang bisa diubah siapa pun di perangkat itu, dan nama bunga yang bebas diketik.

## Kode kebun

- Kode adalah satu-satunya kunci. Server hanya menyimpan hash SHA-256-nya; kode asli hanya ada di cookie dan di tangan pengguna. Hash tanpa garam cukup karena kodenya acak 60 bit, jadi jangan pernah mengizinkan kode buatan pengguna.
- Cookie sesi `kebun`: `httpOnly`, `sameSite: lax`, `secure` di HTTPS. Jangan menyalin kode ke `localStorage`, URL, atau log.
- Endpoint yang membuat atau menerima kode memakai `batasi()`.

## Data di server

- Yang disimpan: nama panggilan, bunga, buket, dan tulisan kartu. **Alamat IP dan foto tidak pernah disimpan.** IP hanya lewat sebagai kunci hitungan sementara di `batasi()`.
- Semua isi dari browser melewati `bacaIsi()`: batas 512 KB, `cleanState()`, dan foto dibuang lagi di server.
- Isi yang rusak ditolak utuh. Membuang sebagian diam-diam membuat perangkat mengira bunganya dicabut.
- Kalau yang disimpan bertambah, perbarui kalimat "Yang dikirim ke server" di `Akun.svelte` dan `README.md`.

## Taman bersama

Satu-satunya isi buatan pengguna yang sampai ke orang lain.

- Awalnya tertutup. Hanya pemilik yang bisa menampilkan, dan menarik kembali langsung berlaku.
- Yang keluar hanya hasil `petakUmum()`. Nama bunga buatan pengguna, nama induk, buket, dan kartu tidak pernah ikut.
- Nama panggilan melewati `namaUmum()`. Yang lolos dari saringan disembunyikan pengelola lewat kolom `sembunyi`, lihat `tech.md`.
- Angka genom dibatasi ke rentang bunga buatan kita: jumlah titik di mesh ikut angka itu, jadi genom liar bisa membuat browser pengunjung macet.

## Foto

- Foto diproses di browser dan tidak pernah dikirim ke mana pun. Itu janji yang tertulis di layar.
- Yang disimpan hanya gambar kecil 176px (`thumb`) dan warna hasil hitungan, bukan foto aslinya.
- URL dari `createObjectURL()` dilepas setelah gambar selesai dimuat atau gagal.

## Isi simpanan

- Semua isi `localStorage` melewati `cleanState()` sebelum dipakai. Field baru harus diperiksa di sana.
- Warna harus cocok dengan `#rrggbb`, dan `thumb` harus diawali `data:image/`, karena keduanya masuk ke `style` dan `src`.
- Setiap akses `localStorage` dibungkus `try/catch`: penyimpanan bisa penuh atau diblokir. Kegagalan simpan harus terlihat lewat `kebun.saveBad`.

## HTML mentah

- `{@html}` hanya untuk konstanta ikon `ALAT` di `buket/+page.svelte`. Nama bunga, teks kartu, dan data tanaman selalu lewat `{…}` biasa.

## Trefle dan GBIF

- `TREFLE_TOKEN` hanya dipakai `scripts/katalog.js` di komputer pengembang. Situs tidak pernah memanggil Trefle atau GBIF dan tidak memegang tokennya.
- `.env` tidak di-commit. `.env.example` tanpa nilai asli.
- Foto disalin ke `static/spesies/`, bukan dimuat dari server lain, supaya alamat IP pengunjung tidak sampai ke pihak ketiga.
- Skrip katalog menolak foto selain CC BY-SA. Nama pemotret, lisensi, dan "Data: Trefle.io (CC BY 4.0)" wajib bisa dibuka dari fotonya: tooltip `.kredit` lewat hover, ketukan, atau keyboard.

## Dependensi

- Jalankan `npm audit` sebelum menambah atau memperbarui paket, dan commit `package-lock.json` bersamanya.
- Jangan menjalankan `npm audit fix --force`.
