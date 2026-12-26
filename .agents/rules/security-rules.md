---
description: Aturan keamanan dan privasi Tandurasa - foto pengguna, simpanan browser, HTML mentah, token Trefle, dependensi.
globs: ["src/lib/simpanan.js", "src/lib/kebun.svelte.js", "src/routes/**", "src/hooks.*", "vite.config.js", "package.json"]
---

# Tandurasa: Security Rules

Belum ada server atau akun. Risikonya ada di foto pengguna, isi `localStorage` yang bisa diubah siapa pun di perangkat itu, dan nama bunga yang bebas diketik.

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

## Saat Trefle atau akun ditambahkan

- Token Trefle hanya dibaca di server route lewat env privat, tidak pernah dengan awalan `PUBLIC_`.
- `.env` tidak di-commit. Sediakan `.env.example` tanpa nilai asli.
- Respons dari luar diperiksa di server sebelum sampai ke komponen.

## Dependensi

- Jalankan `npm audit` sebelum menambah atau memperbarui paket, dan commit `package-lock.json` bersamanya.
- Jangan menjalankan `npm audit fix --force`.
