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

## Saat Trefle ditambahkan

- Token Trefle hanya dibaca di server route lewat env privat, tidak pernah dengan awalan `PUBLIC_`.
- `.env` tidak di-commit. Sediakan `.env.example` tanpa nilai asli.
- Respons dari luar diperiksa di server sebelum sampai ke komponen.

## Dependensi

- Jalankan `npm audit` sebelum menambah atau memperbarui paket, dan commit `package-lock.json` bersamanya.
- Jangan menjalankan `npm audit fix --force`.
