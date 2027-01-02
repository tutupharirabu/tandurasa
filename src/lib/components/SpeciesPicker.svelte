<script>
  import { tr } from '../i18n/language.svelte.js';
  import { jenisMirip } from '../domain/identify.js';
  import { sebut } from '../i18n/names.js';
  import Dialog from './Dialog.svelte';
  import Sprite from './Sprite.svelte';

  // onpilih menerima { slug } atau { nama, jenis }.
  let { petal, onpilih, onclose } = $props();
  let q = $state('');
  const semua = $derived(jenisMirip(petal)), cari = $derived(q.trim().toLowerCase()), cocok = $derived(semua.filter(s => (s.nama + ' ' + sebut(s.nama) + ' ' + s.latin).toLowerCase().includes(cari)));
</script>

<Dialog judul="j-title" {onclose}>
  {#snippet children(tutup)}
    <div class="pick">
      <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
      <h2 id="j-title">{tr('Ini bunga apa?', 'What flower is this?')}</h2>
      <p>{tr('Yang warnanya paling mirip ada di atas.', 'The closest color matches are at the top.')}</p>
      <input class="teks" type="search" aria-label={tr('Cari nama bunga', 'Search flower names')} placeholder={tr('Cari nama bunga', 'Search flower names')} autocomplete="off" bind:value={q}>
      <div class="grid">
        {#each cocok as s (s.latin)}
          <button type="button" title={s.latin} onclick={() => { tutup(); onpilih(s.c); }}><Sprite g={s.g} mode="head" w={220} />{sebut(s.nama)}</button>
        {/each}
      </div>
      <p role="status">{cocok.length ? '' : tr('Nama itu belum ada di daftar. Pilih yang bentuknya paling mirip.', "That name isn't in the list yet. Pick the one that looks closest.")}</p>
    </div>
  {/snippet}
</Dialog>
