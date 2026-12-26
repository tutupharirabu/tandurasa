<script module>
  // Saringan bertahan selama halaman terbuka.
  const filt = $state({ o: 'Semua', q: '' });
  // Kebun orang lain: null selama belum pernah dimuat. Kunjungan berikutnya menampilkan yang lama dulu.
  let tetangga = $state.raw(null), lagi = $state(false), gagal = $state(false), kapan = -Infinity, lewati = 0;
  async function ambil(dari) { const r = await fetch('/api/taman?lewati=' + dari, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw r.status; return r.json(); }
  async function muat() {
    if (performance.now() - kapan < 60000) return;
    try { const d = await ambil(0); tetangga = d.petak.map(bacaPetak); lagi = d.lagi; lewati = d.petak.length; gagal = false; kapan = performance.now(); }
    catch { gagal = true; }
  }
</script>

<script>
  import { onMount, tick } from 'svelte';
  import { akun } from '#lib/akun.svelte.js';
  import { USERS, SHARED } from '#lib/bunga/data.js';
  import kaca from '#lib/ilustrasi/kaca.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import { luncur } from '#lib/luncur.js';
  import { jenisnya, tingkat } from '#lib/simpanan.js';
  import { bacaPetak } from '#lib/taman.js';
  import Akun from '#lib/komponen/Akun.svelte';
  import BungaTombol from '#lib/komponen/BungaTombol.svelte';
  import Detail from '#lib/komponen/Detail.svelte';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';

  const SARING = ['Semua', 'Umum', 'Jarang', 'Langka', 'Sangat langka'];
  const SOIL = ['#4B2318', '#3B2A4E', '#5A2E12', '#23453B', '#4A1B2C'], BAND = ['#CDBDF0', '#F6CF57', '#A9D3EE', '#F3A98C', '#8FD0BE'];
  // Pengguna contoh mengisi taman selama kebun sungguhan masih sedikit.
  const RAMAI = 4;
  let cari = $state(), buka = $state.raw(null), mengatur = $state(false), daftar = $state(), tombol = $state(), menambah = $state(false), macet = $state(false);
  onMount(muat);
  async function lanjut() {
    if (menambah) return; menambah = true; macet = false; const n = petak.length, lama = tetangga;
    try {
      const d = await ambil(lewati);
      // Kebun yang baru berubah pindah ke depan dan menggeser yang lain, jadi yang sudah tampil bisa terkirim lagi.
      if (lama === tetangga) { const ada = new Set(lama.map(p => p.id)); tetangga = [...lama, ...d.petak.filter(p => !ada.has(p.id)).map(bacaPetak)]; lagi = d.lagi; lewati += d.petak.length; }
    } catch { macet = true; }
    menambah = false; await tick(); if (!macet) (daftar?.children[n]?.querySelector('.bunga') ?? tombol ?? cari)?.focus({ preventScroll: true });
  }

  const q = $derived(filt.q.trim().toLowerCase());
  const cocok = f => (filt.o === 'Semua' || tingkat(f) === filt.o) && (!q || (f.name + ' ' + (jenisnya(f)?.scientific_name ?? '')).toLowerCase().includes(q));
  const memuat = $derived(!tetangga && !gagal), lain = $derived((tetangga ?? []).filter(p => p.id !== kebun.sinkron?.id));
  const petak = $derived([
    { id: 'aku', name: kebun.nama ? 'Petak ' + kebun.nama : 'Petakmu', aku: true, fl: kebun.flowers },
    ...lain,
    ...(memuat ? [] : USERS.slice(0, Math.max(0, RAMAI - lain.length))).map(u => ({ id: u.id, name: 'Petak ' + u.name, note: u.note[0].toUpperCase() + u.note.slice(1) + '.', fl: SHARED.filter(f => f.user === u.id) }))
  ].map((p, i) => ({ ...p, b: BAND[i % 5], s: SOIL[i % 5], fl: p.fl.filter(cocok) })).filter(p => p.fl.length));
</script>

<svelte:head><title>Taman bersama | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>Taman bersama</h1><p>Buka satu bunga untuk melihatnya dari segala sisi.</p></div>
  <div class="saring" role="group" aria-label="Saring bunga" {@attach luncur(filt.o)}>
    {#each SARING as k (k)}<button type="button" class="chip" aria-pressed={filt.o === k} onclick={() => { filt.o = k; }}>{k}</button>{/each}
    <div class="kotakcari"><input class="cari" type="search" aria-label="Cari nama bunga" placeholder="Cari nama bunga" bind:value={filt.q} bind:this={cari}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.3 15.3 20 20"/></svg></div>
  </div>
</div>
{#snippet tambah()}<button type="button" class="btn alt" aria-disabled={menambah} bind:this={tombol} onclick={lanjut}>{menambah ? 'Memuat…' : petak.length ? 'Tampilkan 10 kebun lagi' : 'Cari di 10 kebun berikutnya'}</button>{/snippet}
{#snippet tersendat()}{#if macet}<p role="status">Kebun berikutnya belum bisa dimuat. Periksa sambungan internet, lalu coba lagi.</p>{/if}{/snippet}

<div bind:this={daftar} class={{ bergambar: !petak.length && !memuat }} style:--sisa="31rem">
  {#each petak as p, i (p.id)}
    <section class="petak" style:--b={p.b} style:--s={p.s} aria-label={p.name}>
      <header><h2>{p.name}</h2>{#if p.note}<p>{p.note}</p>{/if}{#if p.aku}<p>{akun.kode && akun.tampil && !akun.sembunyi ? 'Tampil untuk semua orang.' : 'Hanya kamu yang melihat petak ini.'}</p><button type="button" class="link" onclick={() => { mengatur = true; }}>{akun.kode && akun.tampil ? 'Atur' : 'Tampilkan ke semua orang'}</button>{/if}</header>
      <div class="baris">{#each p.fl as f, k (f.id)}<BungaTombol {f} i={k + i} onclick={() => { buka = f; }} />{/each}</div>
    </section>
  {:else}{#if !memuat}
    <Ilustrasi adegan={kaca} />
    <div class="kosong">
      <h2>Tidak ada bunga yang cocok</h2>
      <p>{q ? `Tidak ada nama yang mengandung "${filt.q.trim()}" di saringan ini.` : 'Belum ada bunga dengan tingkat kelangkaan ini.'}</p>
      <div class="aksi"><button type="button" class="btn" onclick={() => { filt.o = 'Semua'; filt.q = ''; cari.focus(); }}>Tampilkan semua bunga</button>{#if lagi}{@render tambah()}{/if}</div>
      {@render tersendat()}
    </div>
  {/if}{/each}
</div>
{#if memuat}<p class="kabar" role="status">Memuat kebun orang lain…</p>
{:else if gagal && petak.length}<p class="kabar" role="status">Kebun orang lain belum bisa dimuat. <button type="button" class="link" onclick={muat}>Coba lagi</button></p>
{:else if lagi && petak.length}<div class="kabar lagi">{@render tambah()}{@render tersendat()}</div>{/if}

{#if mengatur}<Akun masuk={akun.berakhir} onclose={() => { mengatur = false; }} />{/if}
{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
