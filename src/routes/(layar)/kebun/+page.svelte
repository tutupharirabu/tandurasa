<script>
  import { kebun } from '#lib/kebun.svelte.js';
  import { phone, sedang } from '#lib/media.js';
  import BungaTombol from '#lib/komponen/BungaTombol.svelte';
  import Detail from '#lib/komponen/Detail.svelte';
  import Picker from '#lib/komponen/Picker.svelte';
  import Tanya from '#lib/komponen/Tanya.svelte';

  let buka = $state.raw(null), memilih = $state(false), bertanya = $state(false);
  const fl = $derived(kebun.flowers), k = $derived(phone.current ? 3 : sedang.current ? 4 : 6);
  // Selalu ada minimal satu lubang kosong, dan paling sedikit dua larik.
  const larik = $derived(Array.from({ length: Math.max(2, Math.ceil((fl.length + 1) / k)) }, (_, r) => Array.from({ length: k }, (_, c) => r * k + c)));
  const tercabut = $derived(kebun.bin.reduce((q, b) => q + b.length, 0));
</script>

<svelte:head><title>Kebunku | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>Kebunku</h1><p>{fl.length ? fl.length + ' bunga tumbuh di sini, tersimpan di peramban ini saja.' : 'Tanahnya masih kosong. Mulai dengan satu bunga preset, atau foto bunga di dekatmu.'}</p></div>
  <div class="aksi"><button type="button" class="btn" onclick={() => { memilih = true; }}>Tanam bunga preset</button><a class="btn alt" href="/foto">Tanam dari foto</a></div>
</div>
<div class="lahan">
  {#each larik as baris, r (r)}
    <div class="larik" style:--k={k} style:--s={r % 2 ? '#5A2E12' : '#4B2318'}>
      {#each baris as i (fl[i]?.id ?? i)}
        {#if fl[i]}
          <BungaTombol f={fl[i]} {i} tumbuh onclick={() => { buka = fl[i]; }} />
        {:else}
          <button type="button" class="lubang" tabindex={i === fl.length ? undefined : -1} aria-hidden={i === fl.length ? undefined : 'true'} onclick={() => { memilih = true; }}><span aria-hidden="true">+</span>{i === fl.length ? 'Tanam di sini' : '\u00a0'}</button>
        {/if}
      {/each}
    </div>
  {/each}
</div>
<div class="kaki">
  {#if tercabut}<button type="button" class="link" onclick={() => kebun.kembalikan()}>Tanam lagi yang baru dicabut ({tercabut})</button>{/if}
  {#if fl.length}<button type="button" class="link" onclick={() => { bertanya = true; }}>Kosongkan kebun</button>{/if}
</div>

{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
{#if memilih}<Picker onclose={() => { memilih = false; }} />{/if}
{#if bertanya}<Tanya judul="Kosongkan kebun?" teks="{fl.length} bunga akan dicabut. Buketmu tidak berubah. Kamu masih bisa menanamnya lagi selama halaman ini terbuka." ya="Kosongkan kebun" onya={() => kebun.kosongkan()} onclose={() => { bertanya = false; }} />{/if}
