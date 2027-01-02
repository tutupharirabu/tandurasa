---
description: Aturan kerja UI Tandurasa - token, komponen, gerak, aksesibilitas, teks, dan gerbang kualitas visual. Baca sebelum mengubah UI, lalu lanjut ke DESIGN.md.
globs: ["src/lib/components/**", "src/lib/assets/style.css", "src/routes/**", "src/app.html", "design/**"]
---

# Tandurasa: Design Rules

**Buka `design/themes/tandurasa/DESIGN.md` sebelum menulis markup atau CSS.** File ini hanya mengatur cara bekerja; nama token, daftar komponen, dan angka ada di sana. Kalau berbeda, `DESIGN.md` yang berlaku.

## 1. Sebelum mengubah UI

1. Baca `DESIGN.md`.
2. Cari komponen dan class yang sudah ada di `src/lib/components/` dan `src/lib/assets/style.css`.
3. Tentukan state yang terdampak: kosong, memuat, gagal, penuh, nonaktif, fokus.
4. Tentukan perilakunya di HP, tanpa WebGL2, dan dengan reduced motion.
5. Ajukan dulu perubahan arah visual besar.

## 2. Token dan komponen

- Pakai token `:root`. Token yang salah nama gagal tanpa pesan, jadi cari namanya dulu di `src/lib/assets/style.css`.
- Token berubah → perbarui `src/lib/assets/style.css`, `DESIGN.md`, dan `tokens.json` di perubahan yang sama. `npm run check` menolak kalau berbeda.
- Tombol memakai class yang terdaftar di `DESIGN.md` §5.
- Warna layar datang dari `body[data-view]` lewat `--ground` dan `--ink`. Komponen yang tampil di beberapa layar memakai dua token itu.

## 3. Aksesibilitas

Target WCAG 2.2 AA:

- Kontras teks minimal 4,5:1, batas kontrol dan garis fokus minimal 3:1.
- Target sentuh minimal 44px.
- Semua yang bisa diseret juga bisa dilakukan dengan ketukan atau keyboard.
- Canvas yang bermakna punya `role="img"` dan `aria-label`; yang hiasan `aria-hidden="true"`.
- Tombol yang hilang atau mati setelah ditekan harus memindahkan fokus ke tempat yang masuk akal, bukan ke `<body>`.
- Pesan salah tampil di dekat field, dan fokus pindah ke field itu.

## 4. Gerak

- Gerak harus menjelaskan sesuatu: bunga tumbuh saat ditanam, serbuk saat menyilang, model yang ikut jari.
- Gerak CSS dimatikan global untuk reduced motion. Gerak canvas memeriksa `calm` dari `src/lib/ui/media.js` sendiri.

## 5. Teks

- Kalimat lengkap yang santai dengan "kamu". Tombol menyebut hasilnya: "Tanam di kebunku", bukan "OK".
- Pesan gagal menyebut apa yang terjadi dan langkah berikutnya.
- Tindakan yang menghapus selalu bisa dikembalikan, dan teksnya menyebut caranya. Kecuali menyilangkan: kedua induk habis untuk selamanya, dan itu ditulis tepat di atas tombolnya.
  <!-- 2026-12-26: "tanpa ulang aja biar lebih menantang" -->
- Pemisah teks memakai `|`, lihat `DESIGN.md` §8.

## 6. Mencatat koreksi

Koreksi desain dari user dicatat di bagian `DESIGN.md` yang sesuai, dengan tanggal dan kata-kata aslinya di komentar. Jangan menambah aturan selera yang tidak pernah dikatakan user, dan jangan mengarang alasannya.

## 7. Gerbang kualitas

Sebelum menyatakan selesai, periksa di browser:

- Layar yang berubah di 390px dan 1280px, tanpa geser ke samping.
- Fokus keyboard, state yang terdampak, dan reduced motion.
- `npm run check` lolos.
