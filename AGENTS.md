# Tandurasa: Agent Entry Point

Prototipe taman bunga bersama berbahasa Indonesia: foto bunga, tanam, silangkan, lalu rangkai jadi buket. SvelteKit yang berjalan di browser, dengan server kecil (Cloudflare Workers dan D1) hanya untuk kebun permanen lewat kode kebun. Bunga 3D digambar kode sendiri dengan WebGL2.

## Baca dulu

Setiap task:

1. `.agents/steering/project-conventions.md`: produk, istilah, nilai yang harus diubah bersamaan
2. `.agents/steering/structure.md`: letak kode dan kontrak antar-modul
3. `.agents/steering/tech.md`: stack, perintah, verifikasi
4. `.agents/rules/engineering-rules.md`: scope, kode, git, definisi selesai

Sesuai pekerjaan:

- Menyentuh UI, gerak, atau teks UI: buka **keduanya**, `design/themes/tandurasa/DESIGN.md` (token, komponen, angka) dan `.agents/rules/design-rules.md` (cara kerja)
- Menyentuh foto, simpanan browser, server, data luar, atau dependensi: `.agents/rules/security-rules.md`

Routing skill dan agent: `.agents/rules/README.md`.

## Non-negotiables

- `localStorage` key `tandurasa.v1` tetap sumber utama kebun. Semua fitur harus jalan tanpa kode kebun dan tanpa jaringan. Perubahan bentuk data harus tetap membaca simpanan lama lewat `cleanState()`.
- Dev server dan preview tetap di `http://127.0.0.1:8765`. Alamat lain berarti kebun yang berbeda.
- Foto tidak pernah keluar dari perangkat, dan alamat IP tidak pernah disimpan.
- Yang masih simulasi disebut simulasi di layar. Jangan menulis seolah pengenalan jenis dan pengguna lain sudah sungguhan, atau hasil silang adalah keturunan induknya.
- Tanda titik tengah (U+00B7) tidak dipakai di mana pun. Pemisahnya `|`.
- Warna dan radius memakai token di `:root` `src/lib/style.css`.
- Commit dan push hanya saat diminta.
