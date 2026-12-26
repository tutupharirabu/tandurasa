<script>
  import { kebun } from '../kebun.svelte.js';
  import { beri } from '../toast.svelte.js';
</script>

<!-- Pita ini menetap sampai penyimpanan berhasil lagi. -->
<div class="gagal" role="alert" hidden={!kebun.saveBad}>
  <p>Perubahan belum tersimpan. Penyimpanan peramban penuh atau diblokir, jadi kebunmu bisa hilang saat halaman ditutup.</p>
  <button type="button" class="link" onclick={() => { if (kebun.simpan()) beri('Sekarang sudah tersimpan.'); }}>Coba simpan lagi</button>
</div>
