# Design system Tandurasa

Status: **AKTIF**, menggambarkan kode per 2026-12-26.

Sumbernya `src/lib/assets/style.css`: token di `:root`, lalu komponen per bagian berkomentar. `tokens.json` di sebelah file ini menyalin `:root`. Kalau kode dan file ini berbeda, perbaiki salah satunya di perubahan yang sama.

## 1. Tampilan

**Kebun krayon.** Bunga 3D bergores krayon di atas bidang warna rata, tanah bertepi kasar, dan judul serif besar. Hanya ada tema terang.

1. **Bunga adalah isinya.** Kontrol di sekitarnya rata, tanpa bayangan dan gradien.
2. **Setiap layar punya satu warna latar.** Pindah layar terasa seperti pindah tempat.
3. **Tekstur digambar kode.** Tepi tanah (`--rough`) dan goresannya (`--crayon`) dibuat `pasangTekstur()` di `ui/canvas.js`, bukan file gambar.

### Logo

Bunga ungu dari halaman depan (`HERO` di `flowers/data.js`), digambar mesin bunga yang sama.

| File | Dipakai untuk |
|---|---|
| `static/logo.png` | Ikon tab dan logo di bilah atas |
| `static/apple-touch-icon.png` | Ikon di layar utama iPhone, dengan latar `--langit` |
| `design/themes/tandurasa/logo.png` | Berkas induk 1024px berlatar transparan, untuk keperluan lain |

- Ketiganya dibuat dari `HERO`. Kalau `HERO` berubah, gambar ulang ketiganya.
- Di sebelah nama "Tandurasa", logonya hiasan: `alt=""`.

## 2. Warna

### Latar per layar

`body[data-view]` mengisi `--ground` dan `--ink`. Komponen yang tampil di beberapa layar memakai dua token itu, bukan nama warnanya.

| Layar | `--ground` | `--ink` | Kontras |
|---|---|---|---|
| Depan, taman | `--langit` `#CBE7EA` | `--tinta` | 13,55 |
| Kebun | `--lila` `#CDBDF0` | `--tinta` | 10,18 |
| Foto | `--mentega` `#F6CF57` | `--tinta` | 11,73 |
| Silang | `--marun` `#3E0B1B` | `--krem` | 14,97 |
| Buket | `--daun` `#12604A` | `--krem` | 6,79 |

### Peran lain

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--tinta` | `#1C1626` | Teks, tombol utama, toast, navigasi HP |
| `--tinta-muda` | `#35294A` | Hover tombol utama |
| `--krem` | `#FBF3DF` | Dialog, tombol di layar gelap, teks di atas tanah |
| `--mentega` | `#F6CF57` | Pilihan aktif dan fokus di layar gelap, aksi toast |
| `--ungu` | `#6F4FCB` | Garis fokus di layar terang dan dialog, hover lubang tanam |
| `--salah` | `#9C1408` | Pesan salah di latar terang. Di layar silang memakai `--mentega` |
| `--rimbun` | `#2E4A3B` | Latar pratinjau foto untuk kelopak terang |
| `--taruh`, `--taruh-aktif` | `#E9B93A`, `#FFE28A` | Area taruh foto, biasa dan saat diseret |

Garis fokus `--ungu` paling lemah di `--lila`: 3,32, masih di atas batas 3:1. Jangan dipakai untuk teks di sana.

Warna tanah dan petak (`SOIL`, `BAND` di `community/+page.svelte`) adalah data ilustrasi, bukan token. Teks krem di atas semua warna tanah minimal 9,56.

## 3. Tipografi

- **Young Serif** untuk `h1` sampai `h3`, nama aplikasi, nama induk, dan nama ilmiah. **Schibsted Grotesk** untuk sisanya. Judul semua layar dalam memakai `.kepala`, jadi ukuran dan posisinya sama, termasuk di Buket.
- Judul layar `clamp(2.3rem,5vw,4.25rem)`, judul dialog 1,8 sampai 2,7rem, judul depan sampai 7,2rem.
- Teks isi 1rem. Keterangan `.catat` 0,875rem. Yang terkecil 0,8125rem, untuk tingkat kelangkaan di bawah nama bunga dan label navigasi HP.
- Field memakai ukuran 1rem, karena iOS memperbesar halaman untuk field yang lebih kecil.
- Judul memakai `text-wrap: balance`, paragraf `pretty`. Lebar paragraf judul layar 38ch.

## 4. Bentuk dan tata letak

- Radius: `--r` 10px untuk kontrol, `--r-kecil` 6px untuk label dan swatch, `--r-besar` 16px untuk dialog. Di halaman depan, tautan di atas bunga diberi latar `--krem` (`.punya`) supaya terbaca. Lingkaran hanya untuk lubang tanam, tanda plus, dan pin foto. Ujung melengkung penuh hanya untuk dock HP dan pilnya.
- Garis kontrol 2px `currentColor`.
- Tepi kiri dan kanan halaman `clamp(1rem,3vw,2.5rem)`.
- Bayangan jatuh hanya untuk yang melayang di atas isi layar: `.daftar`, `.bawah` (pilihan bungkus), dan `.perkakas` (alat buket di HP) di buket, serta `.layang` di kebun.
- Baris kebun yang berisi bunga diberi jarak 3rem dari baris di atasnya, supaya bunga tinggi tidak menutupi label.
  <!-- 2026-12-26: "buat jaraknya agak lebih renggang dong sehingga bisa lebih tampak per bunga nya" -->

| Batas | Perubahan |
|---|---|
| ≤ 1000px (hanya di `ui/media.js`) | Kebun 4 kolom, dari 6 |
| ≤ 900px | Buket jadi satu kolom, bunga pindah ke bawahnya |
| ≤ 720px | Navigasi jadi dock `--tinta` yang melayang di bawah layar dengan ujung melengkung penuh (99px, juga pilnya), dengan ikon, label, dan pil `--mentega` untuk yang aktif. Jaraknya dari bawah dipakai bersama lewat `--dock`. Kebun 3 kolom, dialog satu kolom |
| ≤ 350px | Alat buket dan tombol `.ringkas` dirapatkan |

Di layar kosong berilustrasi (`.bergambar`), gambar berada di tengah sisa layar dengan teks dan tombol rata tengah di bawahnya; judul layar seperti "Rangkai buket" tetap di kiri atas <!-- 2026-12-26: "taruh ditengah ga sih maksudku ini" -->. Tingginya mengikuti tinggi layar dikurangi `--sisa` (tinggi semua yang bukan gambar, diisi per layar), dan di 1280x720 maupun 390x844 judul, teks, dan kedua tombol tetap terlihat tanpa menggulir. Ukuran gambar ikut `viewBox`, jadi tempatnya sudah dipesan dan tidak ada geser tata letak.

Urutan tumpukan: isi 1 sampai 3, panel bungkus buket 3, bilah atas 5, daftar buket 8, tombol melayang 10, navigasi HP 20, tirai 30, bunga yang diseret 40, tautan lewati 50. Dialog dan toast berada di top layer browser.

## 5. Komponen

### Tombol

```text
Menutup dialog?
├── Ya → .tutup
└── Tidak
    ├── Alat yang menempel di buket atau di daftarnya? → .kecil
    ├── Saringan yang bisa aktif? → .chip dengan aria-pressed
    │   (deretan tombol yang tidak muat sebaris di HP: tambah .ringkas, lihat di bawah)
    ├── Mengosongkan kebun? → .layang, ikon melayang `--krem` di kanan bawah (terbaca di atas tanah) dengan aria-label dan title
    ├── Tindakan sampingan atau yang mengurangi isi? → .link
    ├── Tindakan utama layar?
    │   ├── Latar terang → .btn
    │   └── Latar gelap (silang, buket) → .btn.terang
    └── Pilihan kedua di samping tombol utama, atau deretan tindakan di `.kepala` (buket) → .btn.alt
```

<!-- 2026-12-26: "kosongkan kebun itu ganti dengan button flying aja dengan ikon alih alih tulisan" -->

`.big` hanya memperbesar `.btn` untuk langkah penutup sebuah alur. Tidak ada gaya tombol umum lain.

`.ringkas` ditambahkan ke `.chip` atau `.btn` yang berderet: di HP hanya ikon bergarisnya yang tampil, di layar lebar hanya tulisannya. Namanya wajib ada di `aria-label`. Dipakai di bagian almanak, alat buket (jumlah tangkainya tetap tampil), saringan taman, yang menandai tingkat kelangkaan dengan satu sampai empat bunga kecil ("Semua" tetap tulisan), dan dua tombol tanam di Kebunku, yang melayang bertumpuk di atas `.layang` dengan gaya yang sama <!-- 2026-12-28: "ini juga jadikan ikon aja deh"; "lalu almanac dan photo ikon itu taruh diatas ikon hapus itu aja gimana?" -->, juga saat kebunnya kosong <!-- 2026-12-28: "ini kenapa belum jadi ikon juga? khusus dikebun ini aja ya ketika masih kosong" -->. Layar kosong lain dan langkah penutup (`.big`) tetap bertulisan. Tanpa tooltip, karena layar sentuh tidak punya hover <!-- 2026-12-28: "wait lupa tooltip ga guna kalau touch ya" -->.

Di HP, alat buket (`.perkakas`: urungkan, ulangi, acak, mulai lagi) melayang tegak di kanan bawah buket, dekat deretan bunganya, dan jumlah tangkai di bawah kalimat petunjuk, rata kiri. <!-- 2026-12-28: "ini dibuat dikanan aja ga sih melayang gitu"; "taruh didekat bunga yang bawah saja"; "nah list nya taruh dibawah teks deskripsi itu aja gimana?" -->
<!-- 2026-12-28: "di hp sederhanakan buttonnya jadi ikon saja gimana denga style dari tandurasa dong"; "ini juga karena keduanya itu panjang sekali buttonnya bagusnya diganti jadi ikon gimana?" -->

```svelte
<!-- Benar: garden/+page.svelte -->
<button type="button" class="btn">Tanam dari almanak</button><a class="btn alt" href="/photo">Tanam dari foto</a>

<!-- Salah: dua tombol utama berdampingan -->
<button type="button" class="btn">Tanam dari almanak</button><a class="btn" href="/photo">Tanam dari foto</a>
```

Yang berpindah layar adalah `<a>`, yang mengubah isi adalah `<button>`.

Pilihan aktif di navigasi atas dan saringan taman adalah satu pil `--ink` per kelompok yang meluncur ke pilihan baru, dan pil serta sapuan sorotnya digores `--crayon` yang diredam supaya teks tetap 4,5:1.
<!-- 2026-12-26: "improve button disini dengan skills nya emil sehingga lebih immersive"; "kerasa lambat dan nge lag sekali ya untuk perpindahan setiap buttonnya" -->

### Bunga

| Komponen | Dipakai untuk | Bukan untuk |
|---|---|---|
| `Sprite` | Gambar bunga diam | Bunga yang diputar |
| `LiveFlower` | Satu model yang bisa diputar | Daftar bunga: tiap model digambar terus-menerus |
| `FlowerButton` | Bunga di atas tanah yang membuka detail | Bunga di layar buket |
| `Species` | Foto, suku, dan kelangkaan spesies katalog, dari persilangan atau dikenali lewat foto. Kreditnya di tooltip foto (`.kredit`) | Bunga preset dan jenis di luar katalog |
| `Badge` | Tingkat kelangkaan di bawah nama bunga: umum bergaris, jarang `--langit` (`--krem` di almanak, yang latarnya `--langit`), langka `--lila`, sangat langka `--mentega` | Label selain kelangkaan |
| `LooseFlower` | Bunga di samping buket, diketuk atau diseret | Layar lain |

### Ilustrasi layar kosong

`Illustration` memasang satu adegan dari `src/lib/illustrations/`. Gambarnya `aria-hidden`: judul dan teks di sebelahnya sudah menjelaskan.
<!-- 2026-12-26: "gas, pakai ovnfs ya lalu gaya gambarnya krayon tanpa garis tepi seperti saranmu. dengan geraknya adalah bergerak lalu istirahat dalam jangka waktu tertentu yang akan looping begitu. untuk saat ini cakupannya cukup buket dan 404 dulu untuk lihat hasilnya" -->

| Dipakai di | Adegan | Latar |
|---|---|---|
| Buket tanpa bunga | Buket dalam corong kertas: tiga tangkai keluar, corong terbuka jadi lembaran, digulung lagi, tangkai kembali | `--daun` |
| Halaman tidak ditemukan | Petak tanah berlubang dan sekop; bunga ungu mengintip, mencari ke kiri dan kanan, lalu masuk | `--langit` |
| Silangkan, belum ada bunga | Dua pot kosong bergantian melompat, lalu saling melongok | `--marun` |
| Silangkan, baru satu bunga | Bunga di pot kiri melongok ke pot kanan yang kosong, menunggu pasangan | `--marun` |
| Taman, pencarian tanpa hasil | Kaca pembesar memeriksa tiga lubang; tunas muncul di belakangnya, tepat saat ia tidak melihat | `--langit` |
| Area taruh foto | Kamera menarik fotonya, memotret, lalu bunga berdiri dari hasil cetaknya | `--taruh` |
| Kebijakan privasi, di kanan teks mulai lebar 1000px, di bawah semua teks pada layar yang lebih sempit <!-- 2026-12-28: "kalau di mobile, flatten isometric animationnya taruh paling bawah tapi jangan sampai ketutupan sama docking" --> | Bunga ungu menengok sekitar lalu bersembunyi di peti benih; tutupnya jatuh dan gemboknya terkunci, lalu terbuka lagi | `--langit` |
| Halaman gagal dibuka, atau tanpa WebGL2 | Bunga layu mencoba mengangkat kepala, lalu terkulai lagi. Sengaja kecil dan tenang | semua, jadi bayangannya `--tinta` tembus |

<!-- 2026-12-26: "oke udah cocok, lanjut untuk halaman lainnya yang tadi butuh untuk ada animasi nya ketika kosong atau error ya" -->

Tidak dipakai di Kebunku kosong (lubang tanamnya sudah jadi gambarnya) dan di lingkaran "Pilih induk". Keduanya sengaja tanpa ilustrasi.

Gaya gambarnya:

- Isometrik datar (dimetrik 2:1), **tanpa garis tepi**. Sisi dibedakan warna: atas paling terang, kiri sedang, kanan paling gelap, semuanya turunan satu warna palet lewat `shift()`.
- Permukaan besar punya goresan krayon terang dan gelap searah bidangnya, di dalam bentuknya, dan ikut diproyeksikan. Acaknya `rng(seed)`, sekali saat adegan dibangun, jadi tidak berkedip.
- Tepi sedikit tidak rata. Tanpa gradien, kilau, buram, atau partikel hiasan.
- Warnanya dari palet yang sudah ada: tanah, kertas `PAPERS`, tisu `TISSUES`, daun, dan warna preset. Jangan membuat palet baru.
- Bayangan lantai jejak datar yang lebih gelap dari latarnya.
- Bunganya SVG, bukan `sprite()`, supaya tetap tampil tanpa WebGL2.

### Dialog dan pemberitahuan

| Komponen | Dipakai untuk |
|---|---|
| `Dialog` | Dasar semua dialog: Escape, klik di luar, dan fokus kembali |
| `Detail`, `Almanac`, `Card` | Detail bunga, semua bunga yang bisa didapat, kartu buket |
| `Account` | Kode kebun: membuat, melihat, memasukkan, dan keluar; juga menampilkan atau menyembunyikan kebun di Taman bersama |
| `Confirm` | Konfirmasi. Fokus awal di "Batal" |
| Toast lewat `beri()` | Hasil tindakan, dengan tombol pengembali kalau ada yang dihapus |
| `SaveFailed` | Simpanan gagal. Menetap sampai berhasil lagi |
| `SaveReminder` | Pengingat menetap di Kebunku dan almanak bagi yang belum punya kode kebun. Tidak bisa ditutup, tidak menyela, dan hilang begitu kodenya ada |

## 6. Gerak

| Nilai | Dipakai untuk |
|---|---|
| 100ms | Sapuan sorot navigasi dan saringan menghilang |
| 120ms | Warna teks navigasi dan saringan |
| 150ms | Sapuan sorot navigasi dan saringan masuk dari kiri |
| 160ms | Tekan dan hover tombol, latar kolom cari |
| 180ms | Pil aktif meluncur ke pilihan baru, mulai saat diklik dan hanya lewat `transform` |
| 250ms | Bunga terangkat saat hover |
| 280ms | Dialog masuk |
| 300ms | Toast |
| 240ms pergi, 500ms datang | Sapaan di halaman depan, tiap 6 detik. Berhenti selagi formulirnya disorot atau dipakai |
| 320ms | Bunga di buket meluncur ke tempat barunya setelah ditambah, dibuang, atau diacak. Tidak berlaku saat diseret |
| 450ms | Warna latar saat pindah layar |
| 520ms naik, 460ms turun | Tirai antara halaman depan dan layar dalam, dua arah, termasuk tombol Back dan Forward (`Curtain.svelte`, dipicu navigasinya sendiri): sepetak kebun menutup layar, bunga ungu tumbuh 760ms, dan tirainya baru turun setelah bunga yang terlihat selesai digambar. Antar layar dalam tetap langsung |
| 1960ms | Dua induk melebur sebelum bunga barunya mekar (`ui/fusion.js`), lalu 700ms semburan. Selalu bisa dilewati. Siluetnya sewarna terus, tanpa kilat |
| 1700ms | Bunga tumbuh setelah ditanam |
| 5s | Ayunan bunga di tanah |
| 7400ms | Satu putaran ilustrasi layar kosong: istirahat 800ms (atau 900ms di 404) supaya judulnya terbaca, bergerak 3400ms, lalu diam total sampai putaran berikutnya |

Selama ilustrasi istirahat, DOM-nya tidak disentuh. Ilustrasi berhenti saat di luar layar dan saat tab tersembunyi. Dengan reduced motion ia satu gambar diam tanpa loop.

Di halaman depan, bunga menoleh ke kursor. Di HP bunga mengikuti kemiringan HP, bukan sentuhan. iPhone meminta izin sensor saat hamparan bunga pertama kali diketuk; kalau ditolak atau tidak ada sensor, bunga tetap mengikuti sentuhan.
<!-- 2026-12-26: "pergerakan bunga nya disesuaikan dengan gyro nya mobile alih alih sentuhan atau cursor" -->

Easing bawaan `--out`. Dengan reduced motion, semua animasi CSS mati, bunga langsung mekar, dan halaman depan langsung berpindah.

## 7. State

| State | Perlakuan |
|---|---|
| Sebelum menyilang | Kalimat di atas tombol menyebut kedua induk langsung habis dan tidak bisa diulang <!-- 2026-12-26: "ketika bersilang bisakah bunga yang lama hilangkan sehingga ada efek gamification nya"; "tanpa ulang aja biar lebih menantang" --> |
| Selesai menyilang | Kelangkaan selalu tampil di atas model lewat `Badge`. Kedua induk memudar, dan bunga barunya sudah ada di kebun |
| Kebun kosong | Lubang tanam dengan "Tanam di sini" |
| Almanak | Dialog dengan tiga bagian lewat `.chip`: Koleksi (12 jenis, selalu terbuka), Dari foto, dan Hasil silang. Di HP chip-nya hanya ikon bergaris seperti di dock, dengan nama di `aria-label` <!-- 2026-12-28: "di hp sederhanakan buttonnya jadi ikon saja gimana denga style dari tandurasa dong" -->. Tingginya tetap, dan judul beserta saringannya menempel selama digulir <!-- 2026-12-28: "almanac ini kek kumpulan bunga yang bisa didapatkan dia akan hitam object 3d bunga nya jika belum di unlock. nah ketika udah di unlock dia bebas bisa ditanam didalam situ tapi pisahkan antara yang difoto dengan yang memang dari hasil crossbread"; "modal pop up seperti plant from the collection aja" --> |
| Bunga almanak sudah terbuka | Tombol berisi bunga, nama, dan `Badge`; diketuk langsung ditanam, sesering apa pun. Bunga dari foto memakai warna fotonya. Dalam satu baris, nama dan labelnya sejajar, dan jarak antarbaris selalu 2rem <!-- 2026-12-28: "perhatikan spacing untuk masing masing baris di almanac ini dong" --> |
| Bunga almanak belum terbuka | Siluet hitam polos dan `Badge`, tanpa nama jenis di teks maupun labelnya. Bukan tombol. Kalimat di atas daftar menyebut cara membukanya dan jumlah yang sudah terbuka, dengan tautan ke Foto atau Silangkan |
| Mengosongkan almanak | Tidak disediakan <!-- 2026-12-28: "hilangkan pilihan untuk mengosongkan almanac" --> |
| Kurang dari dua bunga di silang | `.kosong` dengan dua jalan untuk menanam, di bawah ilustrasi pot yang mengikuti jumlah bunganya |
| Tidak ada bunga di buket | `.kosong` dengan dua jalan untuk menanam, di bawah ilustrasi buket |
| Alamat tidak ditemukan | "Tidak ada yang tumbuh di sini" dengan ilustrasi lubang, tombol ke Taman bersama dan ke Kebunku |
| Halaman gagal dibuka | "Halaman ini gagal dibuka" dengan "Muat ulang" dan "Ke Taman bersama", di bawah ilustrasi bunga layu |
| Bunga tanpa jenis | Tidak bisa ditanam lagi <!-- 2026-12-26: "jangan tanam tanpa jenis kan kelihatan lewat label ya, coba cari cara workaround" -->. Yang sudah telanjur tersimpan berlabel "Belum dikenali" (dari foto, dengan tombol "Pilih jenisnya" di kartunya) atau "Silangan" (silangan lama) |
| Memuat kebun orang lain | Petak sendiri tampil dulu, "Memuat kebun orang lain…" di bawahnya |
| Kebun orang lain gagal dimuat | Pengguna contoh mengisi taman, dengan "Coba lagi" di bawahnya |
| Masih ada kebun lain | Dibuka dengan 10 kebun, lalu "Tampilkan 10 kebun lagi" di bawahnya. Saat pencarian kosong, tombolnya menjadi "Cari di 10 kebun berikutnya" <!-- 2026-12-26: "ketika buka batasi hanya 10 saja, nanti bisa view more dong untuk menampilkan 10 berikutnya" --> |
| Kebun sungguhan kurang dari empat | Ratih, Bima, Sekar, dan Togar mengisi sampai empat petak, tanpa label. Namanya tetap, tidak diganti petak bertema <!-- 2026-12-27: "engga tetap ratih, bima, sekar, dan togar tetap ada aja" --> |
| Petak sendiri di taman | Selalu menyebut siapa yang bisa melihatnya |
| Pencarian tanpa hasil | `.kosong` dengan tombol menghapus saringan |
| Belum ada foto | Area taruh foto sendirian di tengah <!-- 2026-12-26: "dikanan itu ga perlu ga sih jadinya taruh tengah aja langsung" --> |
| Foto sudah dipilih | Kolom kiri selebar fotonya, dan pratinjau mengisi sisanya tanpa ruang kosong di tengah. Hanya dua jarak: 1.4rem antar bagian dan 0.6rem di dalam satu bagian <!-- 2026-12-26: "spacing nya tolong diperbaiki agar sama dong antara semua komponen yang ada disini" --> <!-- 2026-12-26: "jangan sisakan banyak whitespace dong jadi itu yang grid kanan nya perbesar saja hingga kiri" --> |
| Mengambil warna foto | "Mengambil warna dari foto…" di atas foto |
| Mencocokkan foto | Jalan sendiri begitu warnanya terbaca: "Mencari bunga yang paling mirip…" di tempat modelnya nanti muncul, lalu model 3D calon pertama dengan "Apakah ini bunganya?", nama, dan kelangkaannya. "Bukan" menampilkan calon berikutnya, paling banyak tiga. Tidak ada daftar semua jenis di layar ini <!-- 2027-01-02: "foto nya langsung menyocokkan ke model bunga yang paling dekat lalu tanya ke pengguna apakah ini bunga yang benar atau tidak"; "dia ada kemungkinan abuse ini agar bisa mendapatkan semua bunganya" --> |
| Semua calon ditolak, atau tidak ada yang cocok | Penjelasan dengan "Ganti foto", dan "Lihat lagi dari awal" kalau tadi ada calonnya |
| Pengenal bunga gagal, jatah habis, atau tanpa jaringan | Tiga calon dari warna foto saja, dengan keterangan bahwa tebakannya sering meleset dan "Coba lagi" <!-- 2027-01-02: "baiknya fotonya dicocokkan dengan database internal kita dari model yang sudah ada itu bagaimana?" -->. Terlalu sering mencoba tidak memakai cadangan ini: pengguna diminta menunggu satu menit |
| Sebelum dijawab "Ya, benar" | Nama, tombol tanam, dan penyesuaian bentuk belum tampil. Setelah itu "Ubah jawaban" kembali ke pertanyaannya |
| Foto tidak terbaca | Pesan di area taruh foto, menyebut format yang bisa dipakai |
| Buket penuh (24 tangkai) | Bunga di samping diredupkan, ketukan menjelaskan sebabnya |
| Belum punya kode kebun | `SaveReminder` di Kebunku dan di atas isi almanak, dengan "Simpan permanen" (di Kebunku juga "Punya kode kebun?"). Selalu tampil sampai kodenya dibuat, tidak pernah sebagai pop up <!-- 2026-12-28: "ingatkan terus pengguna yang belum punya kode kebun untuk menyimpan permanen"; "bukan pop up berulang, dan hilang setelah kodenya dibuat" --> |
| Tanpa jaringan | "akan dikirim ke kebun permanenmu begitu tersambung". Semua tetap bisa dipakai |
| Sesi habis | Penjelasan di Kebunku, kebun di perangkat tetap ada |
| Simpanan rusak | Toast menyebut jumlah yang dilewati, salinan aslinya disimpan |
| Tanpa WebGL2 | Penjelasan di tempat isi layar; halaman depan tetap tampil tanpa hamparan |

## 8. Teks

- **Pemisah teks selalu `|`, tidak pernah titik tengah (U+00B7).** Contoh: `Kebunku | Tandurasa`. Diperiksa `npm run check` di seluruh proyek.
  Alasan: tidak disebutkan user.
  <!-- 2026-12-26: "tanda [U+00B7] hilangkan dari keseluruhan projek tandurasa dan ganti menjadi |" -->
- Judul tab: `<nama layar> | Tandurasa`. Halaman depan hanya `Tandurasa`.
- **Tidak ada kata "prototipe", "data contoh", "simulasi", "rekaan", atau "preset" di layar mana pun** <!-- 2026-12-26: "ini data contoh hilangkan dong kerasa masih prototype banget kalau gitu" -->. Keterangan yang akan tidak benar dihilangkan barisnya, bukan diganti klaim lain. "Pakai foto contoh" tetap, karena itu nama tombolnya. Layar foto tidak memakai keterangan sungguhan dan simulasi, dan kredit foto contohnya di tooltip foto <!-- 2026-12-26: "foto contoh ini taruh di tooltip aja", "itu hilangkan saja" -->. Petak pengguna contoh tidak diberi label <!-- 2026-12-26: "jangan tampilkan kata kata "Pengguna contoh" dong" -->. Layar silang tidak memakai keterangan simulasi atau penjelasan cara undian.
  <!-- 2026-12-26: "ini hapus saja" (penjelasan undian), "ini juga hilangkan" (baris Simulasi di layar silang) -->
  Alasan: terasa seperti prototipe.
  <!-- 2026-12-26: "hapus ini" (kotak di halaman depan), "ini hilangkan juga" (kaki layar) -->

## 9. Penyimpangan yang diketahui

Jangan ditambah. Perbaiki hanya saat diminta.

- `schibsted.woff2` tidak punya ketebalan lain: 400 dan 700 tergambar sama persis, padahal CSS memakai 500 sampai 700. Tombol dan label jadi tidak tebal.
- Ukuran teks belum menjadi token; nilainya ditulis langsung di `src/lib/assets/style.css`.
- `#fff` dipakai langsung untuk teks di atas `--tinta` dan isi field.
