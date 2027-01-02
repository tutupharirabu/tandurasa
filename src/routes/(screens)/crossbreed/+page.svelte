<script>
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { kunci } from '#lib/domain/almanac.js';
  import { tr } from '#lib/i18n/language.svelte.js';
  import { silang } from '#lib/flowers/species.js';
  import { satukan } from '#lib/ui/fusion.js';
  import { kebun, persilangan as X } from '#lib/state/garden.svelte.js';
  import { calm, phone } from '#lib/ui/media.js';
  import { sebut } from '#lib/i18n/names.js';
  import * as pot from '#lib/illustrations/pot.js';
  import LiveFlower from '#lib/components/LiveFlower.svelte';
  import Illustration from '#lib/components/Illustration.svelte';
  import Badge from '#lib/components/Badge.svelte';
  import Almanac from '#lib/components/Almanac.svelte';
  import Species from '#lib/components/Species.svelte';
  import Sprite from '#lib/components/Sprite.svelte';
  import { beri } from '#lib/state/toast.svelte.js';

  // Induk yang sudah dicabut dari kebun dilepas.
  for (const k of ['a', 'b']) if (!kebun.cari(X[k])) { X[k] = null; X.kid = null; }
  if (!X.a) X.slot = 'a';

  let memilih = $state(false), menyilang = $state(false), panggung = $state.raw(null), salah = $state(false);
  let meja = $state(), hasil = $state(), rak = $state(), anak = $state(), lewati = $state();
  // Setelah menyilang, kedua induk sudah tidak ada di kebun dan hanya ditampilkan dari hasilnya.
  const a = $derived(X.kid?.induk[0] ?? kebun.cari(X.a)), b = $derived(X.kid?.induk[1] ?? kebun.cari(X.b));
  // Hasilnya sudah ada di kebun sejak awal animasi, jadi disembunyikan dari rak sampai mekar.
  const rakan = $derived(menyilang ? kebun.flowers.filter(f => f.id !== X.kid.id) : kebun.flowers);
  const gulir = () => calm.matches ? 'auto' : 'smooth';
  const batal = () => { menyilang = false; panggung = null; };

  async function ambil(id) {
    batal(); const o = X.slot === 'a' ? 'b' : 'a'; if (X[o] === id) X[o] = null; X[X.slot] = id; X.kid = null; X.slot = o; await tick();
    if (X.a && X.b && phone.current) hasil.scrollIntoView({ block: 'center', behavior: gulir() });
  }
  async function silangkan() {
    // Letak induk diukur sebelum hasilnya dipasang, karena tata letaknya ikut bergeser.
    const M = meja.getBoundingClientRect(), letak = [...meja.querySelectorAll('.induk canvas')].map(c => { const r = c.getBoundingClientRect(); return { x: r.left - M.left + r.width / 2, y: r.top - M.top + r.height / 2, w: r.width }; });
    batal(); salah = false; const induk = [a, b], hasilnya = silang(a, b, (Math.random() * 1e9) | 0), { sp } = hasilnya; X.name = sebut(sp.common_name);
    const anakan = { origin: 'silang', name: X.name, slug: sp.slug, g: sp.g, parents: induk.map(f => f.name) };
    const baru = !kebun.almanak.isi.some(e => kunci(e) === kunci(anakan)); // lebur() langsung mencatatnya, jadi dicek sebelumnya
    const id = kebun.lebur(anakan, [X.a, X.b]);
    X.kid = { ...hasilnya, id, induk, baru }; X.a = X.b = null; X.slot = 'a';
    if (!calm.matches) { menyilang = true; panggung = { induk: induk.map((f, i) => ({ g: f.g, ...letak[i] })), warna: sp.g.c.slice(0, 2), ramai: sp.catatan >= 1000 ? 18 : sp.catatan >= 100 ? 34 : 52, mekar: tampilkan, habis: () => { panggung = null; } }; }
    await tick(); if (phone.current) hasil.querySelector('.namai .btn').scrollIntoView({ block: 'end', behavior: gulir() });
    if (menyilang) lewati.focus({ preventScroll: true }); else fokuskan();
  }
  const fokuskan = () => (phone.current ? hasil.querySelector('.hidup') : anak).focus({ preventScroll: true });
  async function tampilkan() { menyilang = false; await tick(); fokuskan(); }
  function selesai() { panggung = null; tampilkan(); }
  // Nama disimpan begitu kolomnya ditinggalkan, termasuk saat pengguna langsung pindah layar.
  const simpanNama = () => { const name = X.name.trim(); if (name && X.kid) X.kid = { ...X.kid, id: kebun.namai(X.kid.id, name) }; return name; };
  function lihat(e) {
    e.preventDefault(); const name = simpanNama(); if (!name) { salah = true; anak.focus(); return; }
    goto('/garden', { reset: false }); beri(tr(sebut(name) + ' tumbuh di kebunmu.', sebut(name) + ' is growing in your garden.'));
  }
  async function lain() { batal(); X.kid = null; await tick(); rak.querySelector('button').focus(); }
</script>

<svelte:head><title>{tr('Silangkan', 'Crossbreed')} | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>{tr('Silangkan dua bunga', 'Crossbreed two flowers')}</h1><p>{tr('Sifat kedua induk dicocokkan dengan bunga asli yang mirip. Sesekali yang muncul spesies langka. Sekali disilangkan, kedua induknya habis.', 'The traits of both parents are matched against similar real species. Now and then a rare species turns up. Once crossed, both parents are used up.')}</p></div></div>

{#snippet induk(k, f, l)}
  <div><button type="button" class="induk" aria-pressed={X.slot === k} aria-label={tr(`Induk ${l}: `, `${l[0].toUpperCase() + l.slice(1)} parent: `) + (!f ? tr('belum dipilih', 'not chosen yet') : sebut(f.name) + (X.kid ? tr(', sudah melebur', ', already fused') : tr(', ketuk untuk mengganti', ', tap to change')))} onclick={() => { X.slot = k; rak.querySelector('button').focus(); }}>{#if f}<Sprite g={f.g} mode="head" w={440} /><b>{sebut(f.name)}</b>{:else}<span class="nihil">{tr(`Pilih induk ${l}`, `Choose the ${l} parent`)}</span>{/if}</button></div>
{/snippet}

{#if kebun.flowers.length < 2 && !X.kid}
  <div class="bergambar" style:--sisa="32rem">
    <Illustration adegan={kebun.flowers.length ? pot.satu : pot.kosong} />
    <div class="kosong">
      <h2>{kebun.flowers.length ? tr('Tinggal satu bunga lagi', 'One more flower needed') : tr('Butuh dua bunga di kebunmu', 'You need two flowers in your garden')}</h2><p>{tr('Persilangan memakai bunga yang sudah kamu tanam.', "Crossbreeding uses flowers you've already planted.")}</p>
      <div class="aksi"><button type="button" class="btn terang" onclick={() => { memilih = true; }}>{tr('Tanam dari almanak', 'Plant from the almanac')}</button><a class="btn alt" href="/photo">{tr('Tanam dari foto', 'Plant from a photo')}</a></div>
    </div>
  </div>
{:else}
  <div class={['meja', X.kid && 'melebur', menyilang && 'menyilang', panggung && !menyilang && 'mekar']} bind:this={meja}>
    {@render induk('a', a, tr('pertama', 'first'))}
    <div class="hasil" bind:this={hasil}>
      {#if menyilang}<div class="menunggu"><p role="status">{tr('Menyilangkan…', 'Crossbreeding…')}</p><button type="button" class="link" bind:this={lewati} onclick={selesai}>{tr('Lewati', 'Skip')}</button></div>{/if}
      {#if X.kid}
        <p><Badge f={X.kid.sp} awalan={tr('Kelangkaan: ', 'Rarity: ')} /></p>
        <LiveFlower g={X.kid.sp.g} label={tr('Model 3D ', '3D model of ') + X.kid.sp.scientific_name} />
        <p class="ilmiah"><em>{X.kid.sp.scientific_name}</em> {X.kid.sp.author}</p>
        <form class="namai" novalidate onsubmit={lihat}>
          <p class="catat">{sebut(a.name)} {tr('dan', 'and')} {sebut(b.name)} {tr('sudah melebur jadi bunga ini.', 'have fused into this flower.')}{#if X.kid.baru}{' ' + tr('Jenisnya sekarang terbuka di almanakmu.', "It's now open in your almanac.")}{/if}</p>
          <label class="label" for="anak" style="width:100%;margin:0">{tr('Nama di kebunmu', 'Name in your garden')}</label>
          <input class="teks" id="anak" maxlength="32" autocomplete="off" aria-describedby="ksalah" bind:value={X.name} bind:this={anak} oninput={() => { salah = false; }} onchange={simpanNama}><button class="btn terang">{tr('Lihat di kebunku', 'View in my garden')}</button>
          <p class="salah" id="ksalah">{salah ? tr('Beri nama dulu untuk bunga ini.', 'Give this flower a name first.') : ''}</p>
        </form>
        {#if kebun.flowers.length > 1}<button type="button" class="link" onclick={lain}>{tr('Silangkan bunga lain', 'Crossbreed other flowers')}</button>{/if}
      {:else if a && b}
        <p style="max-width:26ch" id="habis">{sebut(a.name)} {tr('dan', 'and')} {sebut(b.name)} {tr('langsung habis, apa pun hasilnya. Tidak bisa diulang.', "are used up right away, whatever the result. There's no second try.")}</p>
        <button type="button" class="btn terang big" aria-describedby="habis" onclick={silangkan}>{tr('Silangkan', 'Crossbreed')}</button>
      {:else}
        <p style="max-width:22ch">{tr(`Pilih ${a || b ? 'satu bunga lagi' : 'dua bunga'} dari daftar di bawah.`, `Pick ${a || b ? 'one more flower' : 'two flowers'} from the list below.`)}</p>
      {/if}
    </div>
    {@render induk('b', b, tr('kedua', 'second'))}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (tombol Lewati melakukan hal yang sama) -->
    {#if panggung}<canvas class="panggung" aria-hidden="true" onclick={selesai} {@attach c => satukan(c, panggung)}></canvas>{/if}
  </div>
  {#if X.kid}
    <div style="padding:0 clamp(1rem,3vw,2.5rem)" style:visibility={menyilang ? 'hidden' : null}>
      <Species sp={X.kid.sp} />
      <table class="waris">
        <caption style="text-align:left;font:400 1.5rem var(--serif);padding-bottom:1rem">{tr('Sifat yang dicari', 'Traits we matched')}</caption>
        <thead><tr><th scope="col">{tr('Sifat', 'Trait')}</th><th scope="col">{tr('Hasil', 'Result')}</th><th scope="col">{tr('Dari', 'From')}</th></tr></thead>
        <tbody>{#each X.kid.traits as t (t.k[0])}<tr><th scope="row">{tr(...t.k)}</th><td>{tr(...t.v)}</td><td>{{ A: sebut(a.name), B: sebut(b.name), AB: tr('keduanya', 'both'), M: tr('mutasi', 'mutation') }[t.from]}</td></tr>{/each}</tbody>
      </table>
    </div>
  {/if}
  <div class="pilih">
    <h2 style="font-size:1.5rem;margin-bottom:.7rem">{tr('Dari kebunmu', 'From your garden')}</h2>
    <div class="rak" bind:this={rak}>{#each rakan as f (f.id)}<button type="button" aria-pressed={f.id === X.a || f.id === X.b} onclick={() => ambil(f.id)}><Sprite g={f.g} mode="head" w={180} /><span>{sebut(f.name)}</span><Badge {f} /></button>{/each}</div>
  </div>
{/if}

{#if memilih}<Almanac onclose={() => { memilih = false; }} />{/if}
