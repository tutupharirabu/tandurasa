<script module>
  // Saringan bertahan selama halaman terbuka.
  const filt = $state({ o: 'Semua', q: '' });
</script>

<script>
  import { USERS, SHARED } from '#lib/bunga/data.js';
  import kaca from '#lib/ilustrasi/kaca.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import { luncur } from '#lib/luncur.js';
  import { species, tingkat } from '#lib/simpanan.js';
  import BungaTombol from '#lib/komponen/BungaTombol.svelte';
  import Detail from '#lib/komponen/Detail.svelte';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';

  const SARING = ['Semua', 'Umum', 'Jarang', 'Langka', 'Sangat langka'];
  const SOIL = ['#4B2318', '#3B2A4E', '#5A2E12', '#23453B', '#4A1B2C'], BAND = ['#CDBDF0', '#F6CF57', '#A9D3EE', '#F3A98C', '#8FD0BE'];
  let cari = $state(), buka = $state.raw(null);

  const q = $derived(filt.q.trim().toLowerCase());
  const cocok = f => (filt.o === 'Semua' || tingkat(f) === filt.o) && (!q || (f.name + ' ' + (species(f.slug)?.scientific_name ?? '')).toLowerCase().includes(q));
  const petak = $derived([
    { id: 'aku', name: kebun.nama ? 'Petak ' + kebun.nama : 'Petakmu', note: 'Semua yang kamu tanam di Kebunku.', fl: kebun.flowers },
    ...USERS.map(u => ({ id: u.id, name: 'Petak ' + u.name, note: u.note[0].toUpperCase() + u.note.slice(1) + '.', fake: true, fl: SHARED.filter(f => f.user === u.id) }))
  ].map((p, i) => ({ ...p, b: BAND[i], s: SOIL[i], fl: p.fl.filter(cocok) })).filter(p => p.fl.length));
</script>

<svelte:head><title>Taman bersama | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>Taman bersama</h1><p>Buka satu bunga untuk melihatnya dari segala sisi.</p></div>
  <div class="saring" role="group" aria-label="Saring bunga" {@attach luncur(filt.o)}>
    {#each SARING as k (k)}<button type="button" class="chip" aria-pressed={filt.o === k} onclick={() => { filt.o = k; }}>{k}</button>{/each}
    <input class="cari" type="search" aria-label="Cari nama bunga" placeholder="Cari nama bunga" bind:value={filt.q} bind:this={cari}>
  </div>
</div>
<div class={{ bergambar: !petak.length }} style:--sisa="31rem">
  {#each petak as p, i (p.id)}
    <section class="petak" style:--b={p.b} style:--s={p.s} aria-label={p.name}>
      <header><h2>{p.name}</h2><p>{p.note}</p>{#if p.fake}<p class="catat">Pengguna contoh</p>{/if}</header>
      <div class="baris">{#each p.fl as f, k (f.id)}<BungaTombol {f} i={k + i} onclick={() => { buka = f; }} />{/each}</div>
    </section>
  {:else}
    <Ilustrasi adegan={kaca} />
    <div class="kosong">
      <h2>Tidak ada bunga yang cocok</h2>
      <p>{q ? `Tidak ada nama yang mengandung "${filt.q.trim()}" di saringan ini.` : 'Belum ada bunga dengan tingkat kelangkaan ini.'}</p>
      <div class="aksi"><button type="button" class="btn" onclick={() => { filt.o = 'Semua'; filt.q = ''; cari.focus(); }}>Tampilkan semua bunga</button></div>
    </div>
  {/each}
</div>

{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
