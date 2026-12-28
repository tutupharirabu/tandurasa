<script>
  import { bagian } from '../almanak.js';
  import { tr } from '../bahasa.svelte.js';
  import { TREFLE_SAMPLE } from '../bunga/data.js';
  import { kebun } from '../kebun.svelte.js';
  import { luncur } from '../luncur.js';
  import { namaTingkat, sebut } from '../nama.js';
  import { presetFlower, tingkat } from '../simpanan.js';
  import Akun from './Akun.svelte';
  import Dialog from './Dialog.svelte';
  import Ingat from './Ingat.svelte';
  import Lencana from './Lencana.svelte';
  import Sprite from './Sprite.svelte';

  // Di HP hanya ikonnya yang tampil. Ikon foto dan silang sama dengan yang di navigasi.
  const BAGIAN = [
    ['koleksi', ['Koleksi', 'Collection'], 'M9 9a3.5 3.5 0 1 1 6 0a3.5 3.5 0 1 1 0 6a3.5 3.5 0 1 1-6 0a3.5 3.5 0 1 1 0-6ZM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'],
    ['foto', ['Dari foto', 'From photos'], 'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z'],
    ['silang', ['Hasil silang', 'Crossbreeds'], 'M5 4c0 8 14 8 14 16M19 4c0 8-14 8-14 16M8 7h8M8 17h8']
  ];
  const KOLEKSI = TREFLE_SAMPLE.data.map(s => ({ k: s.slug, buka: true, f: presetFlower(s.slug) }));

  let { onclose } = $props();
  let pilih = $state('koleksi'), menyimpan = $state(false);
  const isi = $derived(pilih === 'koleksi' ? KOLEKSI : bagian(kebun.almanak, pilih));
  const terbuka = $derived(isi.filter(e => e.buka).length);
</script>

<Dialog id="almanak" judul="al-title" {onclose}>
  {#snippet children(tutup)}
    <div class="pick">
      <div class="atas">
        <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
        <h2 id="al-title">{tr('Almanak', 'Almanac')}</h2>
        <div class="saring" role="group" aria-label={tr('Bagian almanak', 'Almanac sections')} {@attach luncur(pilih)}>
          {#each BAGIAN as [k, label, ikon] (k)}<button type="button" class="chip ringkas" aria-label={tr(...label)} aria-pressed={pilih === k} onclick={e => { pilih = k; e.currentTarget.closest('dialog').scrollTop = 0; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ikon}/></svg><span>{tr(...label)}</span></button>{/each}
        </div>
      </div>
      <Ingat singkat onbuka={() => { menyimpan = true; }} />
      {#if pilih === 'koleksi'}
        <p>{tr('Ada 12 jenis. Ketuk satu untuk langsung menanamnya.', '12 species, ready whenever you are. Tap one to plant it.')}</p>
      {:else}
        <p><b>{terbuka}/{isi.length} {tr('terbuka.', 'opened.')}</b> {pilih === 'foto'
          ? tr('Foto lalu tanam bunganya untuk membuka siluetnya, entah jenisnya dikenali otomatis atau kamu pilih sendiri.', 'Snap a flower and plant it to bring its silhouette to life, whether we identify it or you pick the species.')
          : tr('Siluet terbuka begitu jenisnya lahir dari persilangan dua bunga.', 'Cross two flowers, and whatever species comes out shows up here in full color.')}</p>
        <!-- Ditutup sendiri, karena tautan ke layar yang sedang dibuka tidak melepas dialognya. -->
        <a class="link" href={'/' + pilih} onclick={tutup}>{pilih === 'foto' ? tr('Foto bunga', 'Snap a flower') : tr('Silangkan bunga', 'Crossbreed flowers')}</a>
      {/if}
      <div class="grid">
        {#each isi as { k, buka, f } (k)}
          {#if buka}
            <button type="button" onclick={() => { tutup(); kebun.tanam(f); }}><Sprite g={f.g} mode="head" w={220} /><span>{sebut(f.name)}</span> <Lencana {f} /></button>
          {:else}
            <!-- Bukan tombol: tidak bisa ditanam, tidak menambah perhentian Tab, dan nama jenisnya tidak disebut. -->
            <div class="terkunci" role="img" aria-label={tr('Siluet belum terbuka, ', 'Locked silhouette, ') + namaTingkat(tingkat(f))}><Sprite g={f.g} mode="head" w={220} /><Lencana {f} /></div>
          {/if}
        {/each}
      </div>
    </div>
  {/snippet}
</Dialog>
{#if menyimpan}<Akun onclose={() => { menyimpan = false; }} />{/if}
