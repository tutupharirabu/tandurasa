<script>
  import { TREFLE_SAMPLE, PRESET } from '../bunga/data.js';
  import { kebun } from '../kebun.svelte.js';
  import { presetFlower } from '../simpanan.js';
  import Dialog from './Dialog.svelte';
  import Sprite from './Sprite.svelte';

  let { onclose } = $props();
</script>

<Dialog judul="p-title" {onclose}>
  {#snippet children(tutup)}
    <div class="pick">
      <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
      <h2 id="p-title">Pilih bunga preset</h2>
      <p>12 jenis dari data contoh. Ketuk satu untuk langsung menanamnya.</p>
      <div class="grid">
        {#each TREFLE_SAMPLE.data as s (s.slug)}
          <button type="button" onclick={() => { tutup(); kebun.tanam(presetFlower(s.slug)); }}><Sprite g={PRESET[s.slug]} mode="head" w={220} />{s.common_name}</button>
        {/each}
      </div>
    </div>
  {/snippet}
</Dialog>
