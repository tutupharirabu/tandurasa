<script module>
  // Saringan bertahan selama halaman terbuka.
  const filt = $state({ o: 'Semua', q: '' });
  // Kebun orang lain: null selama belum pernah dimuat. Kunjungan berikutnya menampilkan yang lama dulu.
  let tetangga = $state.raw(null), lagi = $state(false), gagal = $state(false), kapan = -Infinity, lewati = 0;
  async function ambil(dari) { const r = await fetch('/api/community?lewati=' + dari, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw r.status; return r.json(); }
  async function muat() {
    if (performance.now() - kapan < 60000) return;
    try { const d = await ambil(0); tetangga = d.petak.map(bacaPetak); lagi = d.lagi; lewati = d.petak.length; gagal = false; kapan = performance.now(); }
    catch { gagal = true; }
  }
</script>

<script>
  import { onMount, tick } from 'svelte';
  import { akun } from '#lib/state/account.svelte.js';
  import { USERS, SHARED } from '#lib/flowers/data.js';
  import { tr } from '#lib/i18n/language.svelte.js';
  import kaca from '#lib/illustrations/magnifier.js';
  import { kebun } from '#lib/state/garden.svelte.js';
  import { luncur } from '#lib/ui/slide.js';
  import { judulPetak, namaTingkat, sebut } from '#lib/i18n/names.js';
  import { jenisnya, tingkat } from '#lib/domain/storage.js';
  import { bacaPetak } from '#lib/domain/community.js';
  import Account from '#lib/components/Account.svelte';
  import FlowerButton from '#lib/components/FlowerButton.svelte';
  import Detail from '#lib/components/Detail.svelte';
  import Illustration from '#lib/components/Illustration.svelte';

  // Di HP tingkatnya tampil sebagai satu sampai empat bunga: makin langka, makin banyak.
  const KUNTUM = { Umum: [[12, 12]], Jarang: [[6.5, 12], [17.5, 12]], Langka: [[12, 6.8], [6.5, 17], [17.5, 17]], 'Sangat langka': [[6.5, 6.5], [17.5, 6.5], [6.5, 17.5], [17.5, 17.5]] };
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
  const cocok = f => (filt.o === 'Semua' || tingkat(f) === filt.o) && (!q || (f.name + ' ' + sebut(f.name) + ' ' + (jenisnya(f)?.scientific_name ?? '')).toLowerCase().includes(q));
  const memuat = $derived(!tetangga && !gagal), lain = $derived((tetangga ?? []).filter(p => p.id !== kebun.sinkron?.id));
  const petak = $derived([
    { id: 'aku', name: kebun.nama ? judulPetak(kebun.nama) : tr('Petakmu', 'Your plot'), aku: true, fl: kebun.flowers },
    ...lain.map(p => ({ ...p, name: judulPetak(p.nama) })),
    ...(memuat ? [] : USERS.slice(0, Math.max(0, RAMAI - lain.length))).map(u => ({ id: u.id, name: judulPetak(u.name), note: tr(...u.note).replace(/^./, c => c.toUpperCase()) + '.', fl: SHARED.filter(f => f.user === u.id) }))
  ].map((p, i) => ({ ...p, b: BAND[i % 5], s: SOIL[i % 5], fl: p.fl.filter(cocok) })).filter(p => p.fl.length));
</script>

<svelte:head><title>{tr('Taman bersama', 'Community garden')} | Tandurasa</title></svelte:head>

<div class="kepala">
  <div><h1>{tr('Taman bersama', 'Community garden')}</h1><p>{tr('Buka satu bunga untuk melihatnya dari segala sisi.', 'Open a flower to see it from every side.')}</p></div>
  <div class="saring" role="group" aria-label={tr('Saring bunga', 'Filter flowers')} {@attach luncur(filt.o)}>
    <button type="button" class="chip" aria-pressed={filt.o === 'Semua'} onclick={() => { filt.o = 'Semua'; }}>{tr('Semua', 'All')}</button>
    {#each Object.entries(KUNTUM) as [k, letak] (k)}<button type="button" class="chip ringkas" aria-label={namaTingkat(k)} aria-pressed={filt.o === k} onclick={() => { filt.o = k; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d={letak.map(([x, y]) => `M${x - 1.7} ${y - 1.7}a2 2 0 1 1 3.4 0a2 2 0 1 1 0 3.4a2 2 0 1 1-3.4 0a2 2 0 1 1 0-3.4Z`).join('')}/></svg><span>{namaTingkat(k)}</span></button>{/each}
    <div class="kotakcari"><input class="cari" type="search" aria-label={tr('Cari nama bunga', 'Find a flower by name')} placeholder={tr('Cari nama bunga', 'Find a flower')} bind:value={filt.q} bind:this={cari}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.3 15.3 20 20"/></svg></div>
  </div>
</div>
{#snippet tambah()}<button type="button" class="btn alt" aria-disabled={menambah} bind:this={tombol} onclick={lanjut}>{menambah ? tr('Memuat…', 'Loading…') : petak.length ? tr('Tampilkan 10 kebun lagi', 'Show 10 more gardens') : tr('Cari di 10 kebun berikutnya', 'Search the next 10 gardens')}</button>{/snippet}
{#snippet tersendat()}{#if macet}<p role="status">{tr('Kebun berikutnya belum bisa dimuat. Periksa sambungan internet, lalu coba lagi.', "The next gardens couldn't be loaded. Check your internet connection, then try again.")}</p>{/if}{/snippet}

<div bind:this={daftar} class={{ bergambar: !petak.length && !memuat }} style:--sisa="31rem">
  {#each petak as p, i (p.id)}
    <section class="petak" style:--b={p.b} style:--s={p.s} aria-label={p.name}>
      <header><h2>{p.name}</h2>{#if p.note}<p>{p.note}</p>{/if}{#if p.aku}<p>{akun.kode && akun.tampil && !akun.sembunyi ? tr('Tampil untuk semua orang.', 'Visible to everyone.') : tr('Hanya kamu yang melihat petak ini.', 'Only you can see this plot.')}</p><button type="button" class="link" onclick={() => { mengatur = true; }}>{akun.kode && akun.tampil ? tr('Atur', 'Manage') : tr('Tampilkan ke semua orang', 'Show to everyone')}</button>{/if}</header>
      <div class="baris">{#each p.fl as f, k (f.id)}<FlowerButton {f} i={k + i} onclick={() => { buka = f; }} />{/each}</div>
    </section>
  {:else}{#if !memuat}
    <Illustration adegan={kaca} />
    <div class="kosong">
      <h2>{tr('Tidak ada bunga yang cocok', 'No matching flowers')}</h2>
      <p>{q ? tr(`Tidak ada nama yang mengandung "${filt.q.trim()}" di saringan ini.`, `No name contains "${filt.q.trim()}" in this filter.`) : tr(`Belum ada bunga dengan tingkat kelangkaan "${namaTingkat(filt.o)}".`, `No flowers marked "${namaTingkat(filt.o)}" yet.`)}</p>
      <div class="aksi"><button type="button" class="btn" onclick={() => { filt.o = 'Semua'; filt.q = ''; cari.focus(); }}>{tr('Tampilkan semua bunga', 'Show all flowers')}</button>{#if lagi}{@render tambah()}{/if}</div>
      {@render tersendat()}
    </div>
  {/if}{/each}
</div>
{#if memuat}<p class="kabar" role="status">{tr('Memuat kebun orang lain…', "Loading other people's gardens…")}</p>
{:else if gagal && petak.length}<p class="kabar" role="status">{tr("Kebun orang lain belum bisa dimuat.", "Couldn't load other people's gardens yet.")} <button type="button" class="link" onclick={muat}>{tr('Coba lagi', 'Try again')}</button></p>
{:else if lagi && petak.length}<div class="kabar lagi">{@render tambah()}{@render tersendat()}</div>{/if}

{#if mengatur}<Account masuk={akun.berakhir} onclose={() => { mengatur = false; }} />{/if}
{#if buka}<Detail f={buka} onclose={() => { buka = null; }} />{/if}
