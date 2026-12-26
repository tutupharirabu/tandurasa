<script>
  import { tr } from '../bahasa.svelte.js';
  import { TREFLE_SAMPLE, PRESET } from '../bunga/data.js';
  import { kebun } from '../kebun.svelte.js';
  import { sebut } from '../nama.js';
  import { presetFlower } from '../simpanan.js';
  import Dialog from './Dialog.svelte';
  import Sprite from './Sprite.svelte';

  let { onclose } = $props();
</script>

<Dialog judul="p-title" {onclose}>
  {#snippet children(tutup)}
    <div class="pick">
      <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
      <h2 id="p-title">{tr('Pilih bunga', 'Pick a flower')}</h2>
      <p>{tr('Ada 12 jenis. Ketuk satu untuk langsung menanamnya.', 'There are 12 species. Tap one to plant it right away.')}</p>
      <div class="grid">
        {#each TREFLE_SAMPLE.data as s (s.slug)}
          <button type="button" onclick={() => { tutup(); kebun.tanam(presetFlower(s.slug)); }}><Sprite g={PRESET[s.slug]} mode="head" w={220} />{sebut(s.common_name)}</button>
        {/each}
      </div>
    </div>
  {/snippet}
</Dialog>
