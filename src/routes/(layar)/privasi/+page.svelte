<!-- Setiap kalimat di sini harus cocok dengan kodenya. Kalau yang disimpan, dikirim, atau ditampilkan berubah, ubah juga halaman ini dan tanggalnya. -->
<script>
  import adeganPeti from '#lib/ilustrasi/peti.js';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';
</script>

<svelte:head><title>Kebijakan privasi | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>Kebijakan privasi</h1><p>Berlaku sejak 26 Desember 2026.</p></div></div>
<div class="berdamping">
<div class="prosa">
  <p>Tandurasa bisa dipakai tanpa akun, tanpa email, dan tanpa kata sandi. Situs ini tidak memasang iklan, dan datamu tidak dijual. Tandurasa dikelola oleh <a href="https://zara.is-a.dev/" target="_blank" rel="noreferrer">Irfan Zharauri</a>.</p>

  <section>
    <h2>Yang tersimpan di perangkatmu</h2>
    <p>Nama panggilan, bunga, buket, dan tulisan kartumu disimpan di peramban yang kamu pakai. Untuk bunga dari foto, ikut disimpan juga potongan kecil fotonya. Selama kamu belum membuat kode kebun, semua itu tidak dikirim ke server kami.</p>
    <p>Kalau data situs di perambanmu dihapus, kebun yang belum punya kode ikut hilang.</p>
  </section>

  <section>
    <h2>Kalau kamu membuat kode kebun</h2>
    <p>Supaya kebunmu bisa dibuka di perangkat lain, server menyimpan nama panggilan, bunga, buket, dan tulisan kartumu, beserta waktu kebun itu dibuat dan terakhir diubah. Fotomu tidak ikut dikirim. Warna dan bentuk bunga yang dihasilkan dari foto ikut tersimpan.</p>
    <p>Di database kami, kodemu hanya tersimpan dalam bentuk acak yang tidak bisa dibaca balik, jadi kami tidak bisa memberitahumu kalau kodenya hilang. Siapa pun yang memegang kode itu bisa membuka dan mengubah kebunmu.</p>
    <p>Kodenya juga disimpan di peramban sebagai cookie selama satu tahun sejak terakhir dipakai, supaya kamu tidak perlu mengetiknya lagi. Cookie itu dihapus saat kamu keluar dari perangkat tersebut.</p>
  </section>

  <section>
    <h2>Kalau kamu menampilkan kebunmu</h2>
    <p>Kebunmu tidak muncul di Taman bersama sebelum kamu sendiri yang menampilkannya. Setelah itu, semua orang bisa melihat nama panggilanmu dan 12 bunga terbarumu, termasuk jenis, warna, dan bentuknya.</p>
    <p>Foto, buket, tulisan kartu, dan nama yang kamu berikan ke bunga tidak ditampilkan. Kamu bisa menyembunyikan kebunmu lagi kapan saja.</p>
  </section>

  <section>
    <h2>Kalau kamu meminta bunga dikenali</h2>
    <p>Foto yang kamu pilih diolah di perangkatmu. Fotonya baru dikirim setelah kamu menekan "Kenali bunga ini", melewati server kami ke <a href="https://my.plantnet.org/terms_of_use" target="_blank" rel="noreferrer">Pl@ntNet</a>, layanan pengenal tanaman. Lokasi dan data kamera di berkas aslinya tidak ikut terkirim.</p>
    <p>Kami tidak menyimpan foto itu. Menurut ketentuan Pl@ntNet, mereka juga hanya memegangnya selama proses pengenalan.</p>
  </section>

  <section>
    <h2>Kalau kamu melaporkan masalah</h2>
    <p>Tulisan di formulir "Lapor masalah" dikirim melewati server kami ke <a href="https://github.com/tutupharirabu/tandurasa/issues" target="_blank" rel="noreferrer">halaman GitHub Tandurasa</a>, dan bisa dibaca semua orang di sana. Nama panggilan, isi kebun, dan alamat IP-mu tidak ikut dikirim ke GitHub.</p>
    <p>Kalau kode kebun ikut tertulis, server berusaha mengenali dan menghapusnya sebelum laporan dikirim. Data pribadi lain tidak disaring, jadi jangan mencantumkannya. Laporan tetap ada di GitHub sampai kami menghapusnya.</p>
  </section>

  <section>
    <h2>Catatan teknis</h2>
    <p>Situs dan database ini berjalan di <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare</a>. Untuk mencari gangguan, Cloudflare mencatat permintaan yang masuk ke server, termasuk alamat IP, halaman atau layanan yang diminta, dan jenis peramban. Catatan ini terhapus sendiri paling lama setelah 7 hari dan tidak kami masukkan ke data kebunmu.</p>
    <p>Alamat IP juga dipakai sesaat untuk membatasi percobaan yang terlalu sering. Cloudflare memeriksa apakah pengunjung adalah bot, dan bisa memasang cookie keamanannya sendiri untuk itu.</p>
    <p>Jumlah kunjungan dan kecepatan halaman diukur dengan Cloudflare Web Analytics. Menurut Cloudflare, alat ini tidak memakai cookie dan tidak mengenali pengunjung satu per satu.</p>
  </section>

  <section>
    <h2>Menghapus datamu</h2>
    <ul>
      <li>Di Kebunku, tekan tombol tempat sampah untuk mengosongkan kebun.</li>
      <li>Di Buket, tekan "Mulai lagi" untuk menghapus buket dan tulisan kartunya.</li>
      <li>Di halaman depan, kosongkan nama panggilanmu, lalu masuk ke taman.</li>
    </ul>
    <p>Kalau perangkatmu tersambung ke kode kebun, isi di server ikut kosong. Yang tertinggal hanya catatan tanpa isi: kode yang sudah diacak dan tanggalnya. Cadangan database masih bisa memuat isi lamanya sampai 30 hari.</p>
    <p>Kebun yang punya kode tidak dihapus otomatis walau lama tidak dibuka.</p>
  </section>

  <section>
    <h2>Pertanyaan dan perubahan</h2>
    <p>Untuk bertanya, atau meminta datamu diperiksa, diperbaiki, atau dihapus, pakai tombol "Lapor masalah" di halaman depan. Tulisannya bisa dibaca semua orang, jadi jangan mencantumkan kode kebunmu.</p>
    <p>Kalau cara kami memakai data berubah, halaman ini dan tanggal di atasnya ikut diperbarui.</p>
  </section>
</div>
<div class="damping"><Ilustrasi adegan={adeganPeti} /></div>
</div>
