<script>
  import { akun } from '#lib/akun.svelte.js';
  import { angka, tr } from '#lib/bahasa.svelte.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import { phone, sedang } from '#lib/media.js';
  import Akun from '#lib/komponen/Akun.svelte';
  import BungaTombol from '#lib/komponen/BungaTombol.svelte';
  import Detail from '#lib/komponen/Detail.svelte';
  import Almanak from '#lib/komponen/Almanak.svelte';
  import Tanya from '#lib/komponen/Tanya.svelte';

  let buka = $state.raw(null), memilih = $state(false), bertanya = $state(false), kode = $state(null); // kode: null | 'simpan' | 'masuk'
  const fl = $derived(kebun.flowers), k = $derived(phone.current ? 3 : sedang.current ? 4 : 6);
  // Selalu ada minimal satu lubang kosong, dan paling sedikit dua larik. Larik kosong lebih pendek, jadi kebun kosong dapat empat.
  const larik = $derived(Array.from({ length: Math.max(fl.length ? 2 : 4, Math.ceil((fl.length + 1) / k)) }, (_, r) => Array.from({ length: k }, (_, c) => r * k + c)));
  const tempat = $derived(akun.keadaan === 'kebesaran' ? tr('tapi terlalu banyak untuk disimpan permanen. Yang baru hanya ada di peramban ini.', "but that's too many to save for good. New ones are only in this browser.") : akun.keadaan === 'tertunda' ? tr('dan akan dikirim ke kebun permanenmu begitu tersambung.', "and they'll be added to your saved garden once you're back online.") : akun.kode ? tr('tersimpan permanen.', 'saved for good.') : tr('tersimpan di peramban ini saja.', 'saved in this browser only.'));
  const tercabut = $derived(kebun.bin.reduce((q, b) => q + b.length, 0));
  const tanah = r => r % 2 ? '#5A2E12' : '#4B2318';
</script>

<svelte:head><title>{tr('Kebunku', 'My garden')} | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>{tr('Kebunku', 'My garden')}</h1>
    <p>{kebun.nama ? tr(`Halo, ${kebun.nama}. `, `Hi, ${kebun.nama}. `) : ''}{fl.length ? tr(`${angka(fl.length)} bunga tumbuh di sini, `, `${angka(fl.length)} ${fl.length === 1 ? 'flower grows' : 'flowers grow'} here, `) + tempat : tr('Tanahnya masih kosong. Mulai dengan satu bunga dari almanak, atau foto bunga di dekatmu.', 'Nothing planted yet. Start with a flower from the almanac, or a photo of one near you.')}</p>
    {#if akun.berakhir}<p>{tr('Perangkat ini tidak lagi tersambung ke kebun permanenmu. Masukkan kodemu untuk menyambungkannya.', 'This device is no longer connected to your saved garden. Enter your garden code to reconnect.')}</p>{/if}
    <div class="simpanan">
      {#if akun.kode}<button type="button" class="link" onclick={() => { kode = 'simpan'; }}>{tr('Lihat kode kebun', 'Show garden code')}</button>
      {:else}{#if !akun.berakhir}<button type="button" class="link" onclick={() => { kode = 'simpan'; }}>{tr('Simpan permanen', 'Save for good')}</button>{/if}<button type="button" class="link" onclick={() => { kode = 'masuk'; }}>{tr('Punya kode kebun?', 'Have a garden code?')}</button>{/if}
    </div>
  </div>
  <!-- Selama kebunnya kosong tetap bertulisan di HP juga, karena ini langkah pertama pengguna baru. -->
  <div class="aksi">
    <button type="button" class={['btn', fl.length && 'ringkas']} aria-label={tr('Tanam dari almanak', 'Plant from the almanac')} onclick={() => { memilih = true; }}>{#if fl.length}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17.5V6a2 2 0 0 1 2-2h12v16H7.5a2.5 2.5 0 0 1 0-5H19M11 8.5a1.2 1.2 0 1 1 2 0a1.2 1.2 0 1 1 0 2a1.2 1.2 0 1 1-2 0a1.2 1.2 0 1 1 0-2Z"/></svg>{/if}<span>{tr('Tanam dari almanak', 'Plant from the almanac')}</span></button>
    <a class={['btn alt', fl.length && 'ringkas']} href="/foto" aria-label={tr('Tanam dari foto', 'Plant from a photo')}>{#if fl.length}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/></svg>{/if}<span>{tr('Tanam dari foto', 'Plant from a photo')}</span></a>
  </div>
</div>
<div class="lahan">
  {#each larik as baris, r (r)}
    <div class="larik" style:--k={k} style:--s={tanah(r)}>
      {#each baris as i (fl[i]?.id ?? i)}
        {#if fl[i]}
          <BungaTombol f={fl[i]} {i} tumbuh onclick={() => { buka = fl[i]; }} />
        {:else}
          <button type="button" class="lubang" tabindex={i === fl.length ? undefined : -1} aria-hidden={i === fl.length ? undefined : 'true'} onclick={() => { memilih = true; }}><span aria-hidden="true">+</span>{i === fl.length ? tr('Tanam di sini', 'Plant here') : '\u00a0'}</button>
        {/if}
      {/each}
    </div>
  {/each}
</div>
<div class="kaki" style:--s={tanah(larik.length - 1)}>
  {#if tercabut}<button type="button" class="link" onclick={() => kebun.kembalikan()}>{tr(`Tanam lagi yang baru dicabut (${angka(tercabut)})`, `Restore removed flowers (${angka(tercabut)})`)}</button>{/if}
</div>
{#if fl.length}<button type="button" class="layang" title={tr('Kosongkan kebun', 'Empty your garden')} aria-label={tr('Kosongkan kebun', 'Empty your garden')} onclick={() => { bertanya = true; }}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button>{/if}

{#if kode}<Akun masuk={kode === 'masuk'} onclose={() => { kode = null; }} />{/if}
{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
{#if memilih}<Almanak onclose={() => { memilih = false; }} />{/if}
{#if bertanya}<Tanya judul={tr('Kosongkan kebun?', 'Empty your garden?')} teks={tr(`${angka(fl.length)} bunga akan dicabut. Buketmu tidak berubah. Kamu masih bisa menanamnya lagi selama halaman ini terbuka.`, `${angka(fl.length)} ${fl.length === 1 ? "flower will be removed. Your bouquet won't change. You can still bring it back" : "flowers will be removed. Your bouquet won't change. You can still bring them back"} while this page stays open.`)} ya={tr('Kosongkan kebun', 'Empty your garden')} onya={() => kebun.kosongkan()} onclose={() => { bertanya = false; }} />{/if}
