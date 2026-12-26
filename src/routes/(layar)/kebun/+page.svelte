<script>
  import { akun } from '#lib/akun.svelte.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import { phone, sedang } from '#lib/media.js';
  import Akun from '#lib/komponen/Akun.svelte';
  import BungaTombol from '#lib/komponen/BungaTombol.svelte';
  import Detail from '#lib/komponen/Detail.svelte';
  import Picker from '#lib/komponen/Picker.svelte';
  import Tanya from '#lib/komponen/Tanya.svelte';

  let buka = $state.raw(null), memilih = $state(false), bertanya = $state(false), kode = $state(null); // kode: null | 'simpan' | 'masuk'
  const fl = $derived(kebun.flowers), k = $derived(phone.current ? 3 : sedang.current ? 4 : 6);
  // Selalu ada minimal satu lubang kosong, dan paling sedikit dua larik. Larik kosong lebih pendek, jadi kebun kosong dapat empat.
  const larik = $derived(Array.from({ length: Math.max(fl.length ? 2 : 4, Math.ceil((fl.length + 1) / k)) }, (_, r) => Array.from({ length: k }, (_, c) => r * k + c)));
  const tempat = $derived(akun.keadaan === 'kebesaran' ? 'tapi terlalu banyak untuk disimpan permanen. Yang baru hanya ada di peramban ini.' : akun.keadaan === 'tertunda' ? 'dan akan dikirim ke kebun permanenmu begitu tersambung.' : akun.kode ? 'tersimpan permanen.' : 'tersimpan di peramban ini saja.');
  const tercabut = $derived(kebun.bin.reduce((q, b) => q + b.length, 0));
  const tanah = r => r % 2 ? '#5A2E12' : '#4B2318';
</script>

<svelte:head><title>Kebunku | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>Kebunku</h1>
    <p>{kebun.nama ? `Halo, ${kebun.nama}. ` : ''}{fl.length ? `${fl.length} bunga tumbuh di sini, ${tempat}` : 'Tanahnya masih kosong. Mulai dengan satu bunga dari koleksi, atau foto bunga di dekatmu.'}</p>
    {#if akun.berakhir}<p>Perangkat ini tidak lagi tersambung ke kebun permanenmu. Masukkan kodemu untuk menyambungkannya.</p>{/if}
    <div class="simpanan">
      {#if akun.kode}<button type="button" class="link" onclick={() => { kode = 'simpan'; }}>Lihat kode kebun</button>
      {:else}{#if !akun.berakhir}<button type="button" class="link" onclick={() => { kode = 'simpan'; }}>Simpan permanen</button>{/if}<button type="button" class="link" onclick={() => { kode = 'masuk'; }}>Punya kode kebun?</button>{/if}
    </div>
  </div>
  <div class="aksi"><button type="button" class="btn" onclick={() => { memilih = true; }}>Tanam dari koleksi</button><a class="btn alt" href="/foto">Tanam dari foto</a></div>
</div>
<div class="lahan">
  {#each larik as baris, r (r)}
    <div class="larik" style:--k={k} style:--s={tanah(r)}>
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
<div class="kaki" style:--s={tanah(larik.length - 1)}>
  {#if tercabut}<button type="button" class="link" onclick={() => kebun.kembalikan()}>Tanam lagi yang baru dicabut ({tercabut})</button>{/if}
</div>
{#if fl.length}<button type="button" class="layang" title="Kosongkan kebun" aria-label="Kosongkan kebun" onclick={() => { bertanya = true; }}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button>{/if}

{#if kode}<Akun masuk={kode === 'masuk'} onclose={() => { kode = null; }} />{/if}
{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
{#if memilih}<Picker onclose={() => { memilih = false; }} />{/if}
{#if bertanya}<Tanya judul="Kosongkan kebun?" teks="{fl.length} bunga akan dicabut. Buketmu tidak berubah. Kamu masih bisa menanamnya lagi selama halaman ini terbuka." ya="Kosongkan kebun" onya={() => kebun.kosongkan()} onclose={() => { bertanya = false; }} />{/if}
