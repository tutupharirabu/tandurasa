# Tandurasa

Prototipe taman bunga bersama. Foto bunga yang kamu temui, tanam di kebunmu, silangkan dua bunga, lalu rangkai jadi buket.

## Menjalankan

Klik dua kali `index.html`, atau dari folder ini:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

lalu buka <http://127.0.0.1:8765/>. Tidak ada yang perlu dipasang atau di-build. Kalau halaman depan tampil tanpa bunga, muat ulang: server kecil ini kadang memutus satu file.

## Isi folder

| File | Isi |
| --- | --- |
| `index.html`, `style.css` | Kerangka halaman dan gaya |
| `app.js` | Semua layar, alur, dan penyimpanan di peramban |
| `flower3d.js` | Model bunga 3D |
| `genes.js` | Warna dari foto dan aturan persilangan |
| `bouquet.js` | Buket, kartu, dan gambar PNG |
| `field.js` | Hamparan bunga di halaman depan |
| `data.js` | 12 tanaman contoh dan pengguna fiktif |
| `foto-contoh.js` | Foto contoh (CC0) |
| `catatan.txt` | Mana yang sungguhan, mana yang simulasi, dan sumbernya |

## Masih simulasi

- Jenis bunga tidak dikenali dari foto, dan foto tidak diubah jadi model 3D. Hanya warnanya yang dipakai.
- Pengguna lain fiktif. Tidak ada akun atau server.
- Data tanaman adalah contoh. Trefle belum tersambung.

Foto tidak diunggah. Kebun dan buket tersimpan di peramban masing-masing.

## Belum diuji

Safari, Firefox, HP dan kamera sungguhan, pembaca layar, dan membuka lewat klik dua kali.
