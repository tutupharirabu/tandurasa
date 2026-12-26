<script>
  import { USERS } from '../bunga/data.js';
  import { SHAPE_NAME, colorName, hexLab, mix } from '../bunga/genes.js';
  import { kelangkaan } from '../bunga/spesies.js';
  import { kebun, persilangan, rangkaian } from '../kebun.svelte.js';
  import { jenisnya, presetFlower } from '../simpanan.js';
  import Dialog from './Dialog.svelte';
  import Hidup from './Hidup.svelte';
  import PilihJenis from './PilihJenis.svelte';
  import Spesies from './Spesies.svelte';

  let { f, onclose } = $props(), memilih = $state(false);
  // f.user hanya ada di bunga milik orang lain: pengguna contoh, atau kebun sungguhan dari taman.js.
  const u = $derived(USERS.find(q => q.id === f.user)), oleh = $derived(u?.name ?? f.oleh), sp = $derived(jenisnya(f));
  const latar = $derived(hexLab(f.g.c[0])[0] > .87 ? '#9CCFC6' : mix(f.g.c[0], '#EAF4F2', .72));
  const rows = $derived([
    ...(sp && !sp.foto ? [['Suku', sp.family + (sp.family_common_name ? ' (' + sp.family_common_name + ')' : '')], ['Kelangkaan', kelangkaan(sp) + ', ' + sp.catatan.toLocaleString('id-ID') + ' catatan temuan di GBIF'], ...('x_sebaran' in sp ? [['Sebaran asal', sp.x_sebaran || 'tidak dicantumkan']] : [])] : []),
    // Bunga foto di petak pengguna contoh tidak punya foto asal, jadi asalnya tidak ditulis.
    ...(u && f.origin === 'foto' ? [] : [['Asal bunga', { preset: 'Koleksi Tandurasa', foto: sp ? 'Ditemukan lewat foto' : f.user || f.sample ? 'Dari foto' : 'Dari fotomu', silang: 'Persilangan' }[f.origin]]]),
    ...(f.parents ? [['Induk', f.parents.join(' dan ')]] : []),
    ['Ditanam oleh', oleh ?? (kebun.nama || 'Kamu')],
    ...(sp ? [] : [['Kelopak', f.g.n + ', ' + SHAPE_NAME(f.g)], ['Warna utama', colorName(f.g.c[0])]])
  ]);
</script>

<Dialog judul="d-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
    <div class="det">
      <div class="model" style:--b={latar}><Hidup g={f.g} label="Model 3D {f.name}" /><p class="petunjuk">Geser untuk memutar</p></div>
      <div class="info">
        <div>
          <h2 id="d-title">{f.name}</h2>
          <p class="ilmiah">
            {#if sp}<em>{sp.scientific_name}</em> {sp.author}
            {:else if f.origin === 'foto'}Jenisnya belum dikenali.
            {:else if f.origin === 'silang'}Hasil silangan kebun, tanpa nama ilmiah.
            {:else}Data jenisnya tidak ditemukan.{/if}
          </p>
        </div>
        {#if sp?.foto}<Spesies {sp} />{:else if sp?.x_fakta}<p>{sp.x_fakta}</p>{/if}
        <dl>{#each rows as [k, v] (k)}<dt>{k}</dt><dd>{v}</dd>{/each}</dl>
        {#if f.thumb}<img src={f.thumb} alt="Foto asal {f.name}">{/if}
        <div class="aksi">
          {#if !f.user}
            {#if f.origin === 'foto' && !sp}<button type="button" class="btn" onclick={() => { memilih = true; }}>Pilih jenisnya</button>{/if}
            <a class="btn" href="/buket" onclick={() => rangkaian.tambah(f)}>Pakai di buket</a>
            <a class="btn alt" href="/silang" onclick={() => persilangan.mulai(f.id)}>Silangkan</a>
            <button type="button" class="link" onclick={() => { tutup(); kebun.cabut(f.id); }}>Cabut</button>
          {:else if f.origin === 'preset'}
            <button type="button" class="btn" onclick={() => { tutup(); kebun.tanam(presetFlower(f.slug)); }}>Tanam di kebunku</button>
          {:else}
            <p class="catat">Bunga ini tumbuh di petak {oleh}. Buat bungamu sendiri <a href="/foto">dari foto</a> atau <a href="/silang">lewat persilangan</a>.</p>
          {/if}
        </div>
      </div>
    </div>
    {#if memilih}<PilihJenis petal={f.g.c[0]} onpilih={c => { tutup(); kebun.kenalkan(f.id, c); }} onclose={() => { memilih = false; }} />{/if}
  {/snippet}
</Dialog>
