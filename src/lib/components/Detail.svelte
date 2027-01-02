<script>
  import { bahasa, tr, angka } from '../i18n/language.svelte.js';
  import { USERS } from '../flowers/data.js';
  import { SHAPE_NAME, colorName, hexLab, mix } from '../flowers/genes.js';
  import { kelangkaan } from '../flowers/species.js';
  import { kebun, persilangan, rangkaian } from '../state/garden.svelte.js';
  import { sebut, namaTingkat } from '../i18n/names.js';
  import { jenisnya, presetFlower } from '../domain/storage.js';
  import Dialog from './Dialog.svelte';
  import LiveFlower from './LiveFlower.svelte';
  import SpeciesPicker from './SpeciesPicker.svelte';
  import Species from './Species.svelte';

  let { f, onclose } = $props(), memilih = $state(false);
  // f.user hanya ada di bunga milik orang lain: pengguna contoh, atau kebun sungguhan dari community.js.
  const u = $derived(USERS.find(q => q.id === f.user)), oleh = $derived(u?.name ?? f.oleh), sp = $derived(jenisnya(f));
  const siapa = $derived(oleh === '' ? tr('tetanggamu', 'a neighbor') : oleh ?? (kebun.nama || tr('Kamu', 'You')));
  const latar = $derived(hexLab(f.g.c[0])[0] > .87 ? '#9CCFC6' : mix(f.g.c[0], '#EAF4F2', .72));
  const rows = $derived([
    ...(sp && !sp.foto ? [[tr('Suku', 'Family'), sp.family + (sp.family_common_name ? ' (' + tr(...sp.family_common_name) + ')' : '')], [tr('Kelangkaan', 'Rarity'), namaTingkat(kelangkaan(sp)) + ', ' + angka(sp.catatan) + ' ' + tr('catatan temuan di GBIF', 'recorded sighting' + (sp.catatan === 1 ? '' : 's') + ' on GBIF')], ...('x_sebaran' in sp ? [[tr('Sebaran asal', 'Native range'), sp.x_sebaran ? tr(...sp.x_sebaran) : tr('tidak dicantumkan', 'not listed')]] : [])] : []),
    // Bunga foto di petak pengguna contoh tidak punya foto asal, jadi asalnya tidak ditulis.
    ...(u && f.origin === 'foto' ? [] : [[tr('Asal bunga', 'Origin'), { preset: tr('Koleksi Tandurasa', 'Tandurasa collection'), foto: sp ? tr('Ditemukan lewat foto', 'Found through a photo') : f.user || f.sample ? tr('Dari foto', 'From a photo') : tr('Dari fotomu', 'From your photo'), silang: tr('Persilangan', 'Crossbreeding') }[f.origin]]]),
    ...(f.parents ? [[tr('Induk', 'Parents'), f.parents.map(sebut).join(tr(' dan ', ' and '))]] : []),
    [tr('Ditanam oleh', 'Planted by'), siapa],
    ...(sp ? [] : [[tr('Kelopak', 'Petals'), f.g.n + ', ' + tr(...SHAPE_NAME(f.g))], [tr('Warna utama', 'Main color'), tr(...colorName(f.g.c[0]))]])
  ]);
</script>

<Dialog judul="d-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
    <div class="det">
      <div class="model" style:--b={latar}><LiveFlower g={f.g} label={tr('Model 3D ', '3D model of ') + sebut(f.name)} /><p class="petunjuk">{tr('Geser untuk memutar', 'Drag to rotate')}</p></div>
      <div class="info">
        <div>
          <h2 id="d-title">{sebut(f.name)}</h2>
          <p class="ilmiah">
            {#if sp}<em>{sp.scientific_name}</em> {sp.author}
            {:else if f.origin === 'foto'}{tr('Jenisnya belum dikenali.', "We haven't identified this species yet.")}
            {:else if f.origin === 'silang'}{tr('Hasil silangan kebun, tanpa nama ilmiah.', 'A garden crossbreed, with no scientific name.')}
            {:else}{tr('Data jenisnya tidak ditemukan.', "We couldn't find data for this species.")}{/if}
          </p>
        </div>
        {#if sp?.foto}<Species {sp} />{:else if sp?.x_fakta}<p>{tr(...sp.x_fakta)}</p>{/if}
        <dl>{#each rows as [k, v] (k)}<dt>{k}</dt><dd>{v}</dd>{/each}</dl>
        {#if f.thumb}<img src={f.thumb} alt={tr('Foto asal ', 'Original photo of ') + sebut(f.name)}>{/if}
        <div class="aksi">
          {#if !f.user}
            {#if f.origin === 'foto' && !sp}<button type="button" class="btn" onclick={() => { memilih = true; }}>{tr('Pilih jenisnya', 'Pick its species')}</button>{/if}
            <a class="btn" href="/bouquet" onclick={() => rangkaian.tambah(f)}>{tr('Pakai di buket', 'Use in bouquet')}</a>
            <a class="btn alt" href="/crossbreed" onclick={() => persilangan.mulai(f.id)}>{tr('Silangkan', 'Crossbreed')}</a>
            <button type="button" class="link" onclick={() => { tutup(); kebun.cabut(f.id); }}>{tr('Cabut', 'Remove')}</button>
          {:else if f.origin === 'preset'}
            <button type="button" class="btn" onclick={() => { tutup(); kebun.tanam(presetFlower(f.slug)); }}>{tr('Tanam di kebunku', 'Plant it in my garden')}</button>
          {:else}
            {#if bahasa.kini === 'en'}
              <p class="catat">This flower grows in {siapa}'s plot. Grow your own <a href="/photo">from a photo</a> or <a href="/crossbreed">by crossbreeding</a>.</p>
            {:else}
              <p class="catat">Bunga ini tumbuh di petak {siapa}. Buat bungamu sendiri <a href="/photo">dari foto</a> atau <a href="/crossbreed">lewat persilangan</a>.</p>
            {/if}
          {/if}
        </div>
      </div>
    </div>
    {#if memilih}<SpeciesPicker petal={f.g.c[0]} onpilih={c => { tutup(); kebun.kenalkan(f.id, c); }} onclose={() => { memilih = false; }} />{/if}
  {/snippet}
</Dialog>
