<!-- Setiap kalimat di sini harus cocok dengan kodenya. Kalau yang disimpan, dikirim, atau ditampilkan berubah, ubah juga halaman ini dan tanggalnya. -->
<script>
  import adeganPeti from '#lib/ilustrasi/peti.js';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';
  import { bahasa, tr } from '#lib/bahasa.svelte.js';
</script>

<svelte:head><title>{tr('Kebijakan privasi | Tandurasa', 'Privacy policy | Tandurasa')}</title></svelte:head>

<div class="kepala"><div><h1>{tr('Kebijakan privasi', 'Privacy policy')}</h1><p>{tr('Berlaku sejak 28 Desember 2026.', 'In effect since December 28, 2026.')}</p></div></div>
<div class="berdamping">
{#if bahasa.kini === 'en'}
<div class="prosa">
  <p>You can use Tandurasa without an account, an email, or a password. This site runs no ads, and your data is not sold. Tandurasa is run by <a href="https://zara.is-a.dev/" target="_blank" rel="noreferrer">Irfan Zharauri</a>.</p>

  <section>
    <h2>What's stored on your device</h2>
    <p>Your nickname, flowers, almanac, bouquet, card message, and language choice are stored in the browser you use. For flowers made from photos, a small crop of the photo is stored too. Until you create a garden code, none of it is sent to our servers.</p>
    <p>If site data in your browser is cleared, any garden without a code is lost as well.</p>
  </section>

  <section>
    <h2>If you create a garden code</h2>
    <p>So your garden can be opened on another device, the server stores your nickname, flowers, almanac, bouquet, and card message, along with when the garden was created and last changed. The almanac lists the species you've unlocked and when. Your photos are not sent. The colors and shapes of flowers produced from photos are stored as well.</p>
    <p>In our database, your code is stored only in a scrambled form that cannot be read back, so if you lose it, we can't tell you what it was. Anyone who has the code can open and change your garden.</p>
    <p>The code is also stored in your browser as a cookie for one year from when it was last used, so you don't need to type it again. That cookie is deleted when you sign out on that device.</p>
  </section>

  <section>
    <h2>If you show your garden</h2>
    <p>Your garden does not appear in the Community garden until you choose to show it. After that, anyone can see your nickname and your 12 newest flowers, including their species, colors, and shapes.</p>
    <p>Photos, your bouquet, card message, and the names you give your flowers are not shown. You can hide your garden again at any time.</p>
  </section>

  <section>
    <h2>If you ask for a flower to be identified</h2>
    <p>The photo you choose is processed on your device. It is sent only after you press "Identify this flower", passing through our server to <a href="https://my.plantnet.org/terms_of_use" target="_blank" rel="noreferrer">Pl@ntNet</a>, a plant identification service. Location and camera data in the original file are not sent.</p>
    <p>We do not store that photo. Under Pl@ntNet's terms, they keep it only while the identification is in progress.</p>
  </section>

  <section>
    <h2>If you report a problem</h2>
    <p>What you write in the "Report a problem" form is sent through our server to the <a href="https://github.com/tutupharirabu/tandurasa/issues" target="_blank" rel="noreferrer">Tandurasa GitHub page</a>, where anyone can read it. Your nickname, your garden contents, and your IP address are not sent to GitHub.</p>
    <p>If a garden code is included, the server tries to find and remove it before the report is sent. Other personal data is not filtered out, so don't include it. Reports stay on GitHub until we delete them.</p>
  </section>

  <section>
    <h2>Technical notes</h2>
    <p>This site and database run on <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare</a>. To troubleshoot problems, Cloudflare logs requests that reach the server, including IP addresses, the page or service requested, and browser type. These logs are deleted automatically after at most 7 days, and we do not add them to your garden data.</p>
    <p>Your IP address is also used briefly to limit attempts that come too often. Cloudflare checks whether a visitor is a bot and may set its own security cookie to do so.</p>
    <p>Visit counts and page speed are measured with Cloudflare Web Analytics. According to Cloudflare, this tool does not use cookies and does not identify individual visitors.</p>
  </section>

  <section>
    <h2>Deleting your data</h2>
    <ul>
      <li>In My garden, press the trash button to empty your garden.</li>
      <li>In Bouquet, press "Start over" (the trash icon on phones) to delete the bouquet and its card message.</li>
      <li>On the home page, clear your nickname, then enter the garden.</li>
    </ul>
    <p>If your device is connected to a garden code, that content is removed from the server too. Database backups may still hold it for up to 30 days.</p>
    <p>Your almanac is not removed by these steps. Without a garden code, it disappears when you clear this site's data in your browser. With a code, it stays on the server along with the scrambled code and its dates, and you can ask us to delete it.</p>
    <p>Gardens with a code are not deleted automatically, even if they are left unopened for a long time.</p>
  </section>

  <section>
    <h2>Questions and changes</h2>
    <p>To ask a question, or to ask that your data be reviewed, corrected, or deleted, use the "Report a problem" button on the home page. Anyone can read what you write, so don't include your garden code.</p>
    <p>If the way we use data changes, this page and the date above will be updated too.</p>
  </section>
</div>
{:else}
<div class="prosa">
  <p>Tandurasa bisa dipakai tanpa akun, tanpa email, dan tanpa kata sandi. Situs ini tidak memasang iklan, dan datamu tidak dijual. Tandurasa dikelola oleh <a href="https://zara.is-a.dev/" target="_blank" rel="noreferrer">Irfan Zharauri</a>.</p>

  <section>
    <h2>Yang tersimpan di perangkatmu</h2>
    <p>Nama panggilan, bunga, almanak, buket, tulisan kartu, dan pilihan bahasamu disimpan di peramban yang kamu pakai. Untuk bunga dari foto, ikut disimpan juga potongan kecil fotonya. Selama kamu belum membuat kode kebun, semua itu tidak dikirim ke server kami.</p>
    <p>Kalau data situs di perambanmu dihapus, kebun yang belum punya kode ikut hilang.</p>
  </section>

  <section>
    <h2>Kalau kamu membuat kode kebun</h2>
    <p>Supaya kebunmu bisa dibuka di perangkat lain, server menyimpan nama panggilan, bunga, almanak, buket, dan tulisan kartumu, beserta waktu kebun itu dibuat dan terakhir diubah. Almanak berisi jenis yang sudah kamu buka dan kapan terbukanya. Fotomu tidak ikut dikirim. Warna dan bentuk bunga yang dihasilkan dari foto ikut tersimpan.</p>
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
      <li>Di Buket, tekan "Mulai lagi" (di HP, ikon tempat sampah) untuk menghapus buket dan tulisan kartunya.</li>
      <li>Di halaman depan, kosongkan nama panggilanmu, lalu masuk ke taman.</li>
    </ul>
    <p>Kalau perangkatmu tersambung ke kode kebun, isi itu ikut terhapus dari server. Cadangan database masih bisa memuatnya sampai 30 hari.</p>
    <p>Almanak tidak ikut terhapus lewat langkah di atas. Tanpa kode kebun, almanak hilang saat kamu menghapus data situs ini di peramban. Dengan kode kebun, almanak tetap ada di server bersama kode yang sudah diacak dan tanggalnya, dan kamu bisa meminta kami menghapusnya.</p>
    <p>Kebun yang punya kode tidak dihapus otomatis walau lama tidak dibuka.</p>
  </section>

  <section>
    <h2>Pertanyaan dan perubahan</h2>
    <p>Untuk bertanya, atau meminta datamu diperiksa, diperbaiki, atau dihapus, pakai tombol "Lapor masalah" di halaman depan. Tulisannya bisa dibaca semua orang, jadi jangan mencantumkan kode kebunmu.</p>
    <p>Kalau cara kami memakai data berubah, halaman ini dan tanggal di atasnya ikut diperbarui.</p>
  </section>
</div>
{/if}
<div class="damping"><Ilustrasi adegan={adeganPeti} /></div>
</div>
