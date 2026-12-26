<script>
  import { jenisMirip } from '../kenali.js';
  import Dialog from './Dialog.svelte';
  import Sprite from './Sprite.svelte';

  // onpilih menerima { slug } atau { nama, jenis }.
  let { petal, onpilih, onclose } = $props();
  let q = $state('');
  const semua = $derived(jenisMirip(petal)), cari = $derived(q.trim().toLowerCase()), cocok = $derived(semua.filter(s => (s.nama + ' ' + s.latin).toLowerCase().includes(cari)));
</script>

<Dialog judul="j-title" {onclose}>
  {#snippet children(tutup)}
    <div class="pick">
      <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
      <h2 id="j-title">Ini bunga apa?</h2>
      <p>Yang warnanya paling mirip ada di atas.</p>
      <input class="teks" type="search" aria-label="Cari nama bunga" placeholder="Cari nama bunga" autocomplete="off" bind:value={q}>
      <div class="grid">
        {#each cocok as s (s.latin)}
          <button type="button" title={s.latin} onclick={() => { tutup(); onpilih(s.c); }}><Sprite g={s.g} mode="head" w={220} />{s.nama}</button>
        {/each}
      </div>
      <p role="status">{cocok.length ? '' : 'Nama itu belum ada di daftar. Pilih yang bentuknya paling mirip.'}</p>
    </div>
  {/snippet}
</Dialog>
