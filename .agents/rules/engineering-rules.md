---
description: Aturan kerja Tandurasa - scope, kode, git, verifikasi, dan definisi selesai. Baca di setiap task.
---

# Tandurasa: Engineering Rules

## Hard rules

- Jangan mengarang hasil verifikasi. Laporkan hanya perintah dan uji yang benar-benar dijalankan.
- Jangan commit, push, atau deploy tanpa diminta. Repo ini publik.
- Jangan membuat simpanan lama tidak terbaca. Bunga yang rusak dilewati dan diberitahukan, tidak pernah menghapus sisanya.
- Jangan meninggalkan placeholder, stub, `TODO`, atau fallback palsu.
- Jangan mematikan layar tanpa WebGL2, reduced motion, atau pita gagal simpan demi meloloskan fitur.

## Rule precedence

1. Instruksi langsung user di sesi berjalan.
2. `.agents/steering/**` dan `design/themes/tandurasa/DESIGN.md`.
3. `.agents/rules/**`.
4. `AGENTS.md`.

Aturan keamanan tidak kalah oleh preferensi gaya. Kalau kode dan dokumen berbeda, perbaiki salah satunya di perubahan yang sama.

## Sebelum mengubah kode

1. Baca file yang diubah dan semua pemanggilnya.
2. Cek tabel "Nilai yang harus diubah bersamaan" di `project-conventions.md`.
3. Pakai ulang pola yang sudah ada. Jangan membuat konvensi kedua.
4. Untuk bug yang penyebabnya belum terbukti, reproduksi dulu sebelum menambal.

## Scope

- Kerjakan yang diminta saja. Masalah lain cukup dilaporkan.
- Hapus kode yang dibuat usang oleh perubahanmu, termasuk selector CSS dan komentar.
- Ajukan proposal dulu sebelum mengubah rute, bentuk data tersimpan, alamat dev server, atau arah visual besar.

## Kode

- Runes saja: `$state`, `$derived`, `$props`. Koleksi yang diganti utuh memakai `$state.raw`.
- Aturan bisnis dan pemeriksaan data berada di `src/lib/domain/storage.js` atau `src/lib/flowers/`, bukan di markup.
- Validasi dilakukan di tepi: isi `localStorage` di `cleanState()`, kiriman ke server di `bacaIsi()`, input foto di `muat()`, form di handler `onsubmit`.
- Tanpa Tailwind, library komponen, library 3D, atau library animasi. Dependensi baru butuh alasan konkret dan persetujuan user.
- `svelte-ignore` hanya dengan alasan singkat di dalam kurung.
- Komentar hanya untuk "mengapa" yang tidak terlihat dari kode, dalam bahasa Indonesia.
- Angka acak bunga memakai `rng(seed)` dari `src/lib/flowers/flower3d.js`, supaya genom yang sama selalu menghasilkan gambar yang sama.

## Git

- Branch: `main`.
- Format commit: `<type>(<scope>): <ringkas>` dalam bahasa Inggris, sama seperti `stellar-express`. Tipe: `feat`, `fix`, `perf`, `style`, `refactor`, `docs`, `chore`.
- Satu commit untuk satu tema.
- Rencana, laporan audit, dan screenshot uji tidak masuk repo.

## Definisi selesai

- Perilaku yang diminta jalan di browser, bukan hanya lolos build.
- Verifikasi sesuai `tech.md` §Verifikasi sudah dijalankan setelah edit terakhir.
- Tidak ada file sementara atau server uji yang masih hidup.
- Dokumen yang terdampak ikut diperbarui: token atau komponen → `DESIGN.md` dan `tokens.json`; kontrak modul → `structure.md`; perintah → `tech.md`; yang dilihat pengguna → `README.md` dan `README.en.md`; simulasi → `notes.txt`.

## Laporan akhir

Sebutkan hasil, file yang berubah, pemeriksaan yang dijalankan, dan yang belum diuji.
