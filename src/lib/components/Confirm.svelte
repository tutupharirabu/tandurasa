<script>
  import { tick } from 'svelte';
  import { tr } from '../i18n/language.svelte.js';
  import Dialog from './Dialog.svelte';

  let { judul, teks, ya, onya, onclose } = $props();
  async function setuju(tutup) {
    tutup(); onya(); await tick();
    // Tombol pembukanya bisa hilang atau mati setelah aksi, jadi fokus dipindah ke isi halaman.
    const a = document.activeElement; if (!a || a === document.body || a.disabled) document.querySelector('#view').focus({ preventScroll: true });
  }
</script>

<Dialog id="tanya" judul="t-title" {onclose}>
  {#snippet children(tutup)}
    <div class="tanya">
      <h2 id="t-title">{judul}</h2>
      <p>{teks}</p>
      <div class="aksi">
        <button type="button" class="btn" onclick={() => setuju(tutup)}>{ya}</button>
        <!-- svelte-ignore a11y_autofocus (pilihan aman difokuskan dulu) -->
        <button type="button" class="btn alt" onclick={tutup} autofocus>{tr('Batal', 'Cancel')}</button>
      </div>
    </div>
  {/snippet}
</Dialog>
