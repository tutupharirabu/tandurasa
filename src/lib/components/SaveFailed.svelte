<script>
  import { tr } from '../i18n/language.svelte.js';
  import { kebun } from '../state/garden.svelte.js';
  import { beri } from '../state/toast.svelte.js';
</script>

<!-- Pita ini menetap sampai penyimpanan berhasil lagi. -->
<div class="gagal" role="alert" hidden={!kebun.saveBad}>
  <p>{tr('Perubahan belum tersimpan. Penyimpanan peramban penuh atau diblokir, jadi kebunmu bisa hilang saat halaman ditutup.', "Your changes aren't saved. Browser storage is full or blocked, so your garden could be lost when you close the page.")}</p>
  <button type="button" class="link" onclick={() => { if (kebun.simpan()) beri(tr('Sekarang sudah tersimpan.', "It's saved now.")); }}>{tr('Coba simpan lagi', 'Try saving again')}</button>
</div>
