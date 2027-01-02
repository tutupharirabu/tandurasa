---
inclusion: always
---

# Tandurasa: Tech

## Stack

| Bagian | Pilihan |
|---|---|
| Framework | SvelteKit 3, Svelte 5 dengan runes, `ssr = false` dan `prerender = true` |
| Build | Vite 8, `@sveltejs/adapter-cloudflare`, hasil di `.cloudflare/output/` |
| Server | Cloudflare Workers dan D1, dikonfigurasi di `cloudflare.config.ts` dengan CLI `cf` (bukan `wrangler.jsonc`) |
| Bahasa | JavaScript. TypeScript hanya dipakai `svelte-check`, dan ditahan di versi 6 karena versi 7 butuh `@sveltejs/ts-content-mapper` |
| 3D | WebGL2 tanpa library |
| Gaya | Satu file CSS biasa dengan token di `:root` |
| Font | Young Serif dan Schibsted Grotesk, di-host sendiri |
| Runtime | Node 22.17 atau lebih baru, npm |

SvelteKit 3 berbeda dari versi 2: konfigurasinya di `vite.config.js` (tidak ada `svelte.config.js`), dan alias library adalah `#lib` dari `package.json`. Sintaks `class:` dan `{@const}` sudah usang. Cek https://svelte.dev/docs/kit sebelum memakai API dari ingatan.

## Perintah

```sh
npm install
npm run dev       # http://127.0.0.1:8765, migrasi database lokal jalan lebih dulu
npm run db        # hanya migrasi database lokal
npm run check     # aturan desain, lalu svelte-check; peringatan dianggap gagal
npm test          # node --test
node scripts/common.js # susun ulang daftar jenis bunga umum dari GBIF
npm run catalog   # susun ulang data dan foto spesies, butuh macOS dan TREFLE_TOKEN di .env
npm run build
npm run preview   # alamat yang sama dengan dev, jadi matikan dev dulu
```

Nyalakan `preview` setelah build selesai, dan nyalakan ulang setiap kali build diulang: daftar filenya dibaca saat server mulai.

## Verifikasi

| Perubahan | Minimal yang dijalankan |
|---|---|
| Dokumen, token, atau teks | `npm run check` |
| `src/lib/domain/storage.js` | `npm test`, dengan kasus baru untuk bentuk data baru |
| Komponen atau CSS | `npm run check`, lalu cek visual di 390px dan 1280px |
| `src/lib/state/garden.svelte.js` | Tanam, cabut, tanam lagi, kosongkan, lalu muat ulang |
| `src/lib/domain/almanac.js` | `npm test`, lalu foto dan silang membuka siluetnya masing-masing, tanam dari almanak, lalu muat ulang |
| `src/lib/state/account.svelte.js`, `src/lib/domain/sync.js`, atau `api/` | `npm test`, lalu dua alamat berbeda (`127.0.0.1` dan `localhost`) sebagai dua perangkat: cabut bersamaan, tanpa jaringan, sesi habis, dan keluar |
| Buket | Tambah, seret di dalam dan dari samping, urungkan, ulangi, keyboard, simpan PNG, muat ulang |
| Foto | Foto contoh, ketuk kelopak, pilih warna, tanpa nama, file yang bukan gambar |
| Pengenalan bunga | `npm test`, lalu bunga katalog, bunga di luar katalog, foto bukan tanaman, menolak semua calon, tanpa jaringan, dan enam kali berturut-turut. Tiap percobaan memakai jatah harian |
| `src/lib/flowers/species.js` atau katalog | `npm test`, lalu bandingkan model 3D dengan fotonya |
| Rute atau layout | Buka langsung, pindah lewat navigasi, Back, tautan lama `/kebun` dan `#/kebun` |
| `src/lib/ui/canvas.js` atau `src/lib/flowers/` | Tanpa WebGL2 dan reduced motion |

Uji di profil browser terpisah, supaya kebun asli pengguna tidak ikut berubah.

## Deploy

- Produksi: https://tandurasa.irfanzharauri.com, Worker dan database D1 `tandurasa`.
- Push ke `main` **langsung tayang** lewat Cloudflare Workers Builds, sekitar setengah menit. Jadi push berarti rilis: jalankan `npm run check`, `npm test`, dan `npm run build` dulu. Hasilnya terlihat di tanda centang commit di GitHub.
- Migrasi database tidak ikut jalan. Kalau ada yang baru, terapkan **sebelum** push. Perintah kedua hanya untuk deploy manual:

```sh
npx cf d1 migrations apply <ID di cloudflare.config.ts>   # hanya kalau ada migrasi baru, sebelum push
npx cf deploy
```

- Menyembunyikan kebun yang tidak pantas: cari `id`-nya di `/api/community`, lalu ubah `sembunyi` (0 untuk menampilkannya lagi). Pemiliknya diberi tahu di dialog kode kebun.

```sh
npx cf d1 query <ID di cloudflare.config.ts> --sql "UPDATE kebun SET sembunyi = 1 WHERE id = '<id kebun>'"
```

- `PLANTNET_KEY` dan `GITHUB_TOKEN` di produksi adalah secret Worker. Deploy berhenti kalau salah satunya belum ada, jadi secret baru dipasang **sebelum** push. Kalau formulir Lapor masalah selalu gagal, periksa dulu apakah `GITHUB_TOKEN` kedaluwarsa. Pasang atau ganti dari berkas yang hanya berisi kunci itu, supaya token lain di `.env` tidak ikut: `npx cf deploy --secrets-file <berkas>`.
- Setelah deploy, buka semua layar dan coba satu kode kebun, lalu hapus data ujinya.
- Kebun tanpa kode terikat pada alamat. Pindah domain berarti pengguna tanpa kode mulai dari kebun kosong.

## Belum ada

- CI.
- Hapus permanen kebun dari server, dan ganti kode.
