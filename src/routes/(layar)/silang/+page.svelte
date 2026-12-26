<script>
  import { tick } from 'svelte';
  import { kelangkaan, silang } from '#lib/bunga/spesies.js';
  import { satukan } from '#lib/fusi.js';
  import { kebun, persilangan as X } from '#lib/kebun.svelte.js';
  import { calm, phone } from '#lib/media.js';
  import { ORIGIN } from '#lib/simpanan.js';
  import Hidup from '#lib/komponen/Hidup.svelte';
  import Picker from '#lib/komponen/Picker.svelte';
  import Spesies from '#lib/komponen/Spesies.svelte';
  import Sprite from '#lib/komponen/Sprite.svelte';

  // Induk yang sudah dicabut dari kebun dilepas.
  for (const k of ['a', 'b']) if (!kebun.cari(X[k])) { X[k] = null; X.kid = null; }
  if (!X.a) X.slot = 'a';

  let memilih = $state(false), menyilang = $state(false), panggung = $state.raw(null), salah = $state('');
  let meja = $state(), hasil = $state(), rak = $state(), anak = $state(), lewati = $state();
  const a = $derived(kebun.cari(X.a)), b = $derived(kebun.cari(X.b));
  const gulir = () => calm.matches ? 'auto' : 'smooth';
  const batal = () => { menyilang = false; panggung = null; };

  async function ambil(id) {
    batal(); const o = X.slot === 'a' ? 'b' : 'a'; if (X[o] === id) X[o] = null; X[X.slot] = id; X.kid = null; X.slot = o; await tick();
    if (X.a && X.b && phone.current) hasil.scrollIntoView({ block: 'center', behavior: gulir() });
  }
  async function silangkan() {
    // Letak induk diukur sebelum hasilnya dipasang, karena tata letaknya ikut bergeser.
    const M = meja.getBoundingClientRect(), letak = [...meja.querySelectorAll('.induk canvas')].map(c => { const r = c.getBoundingClientRect(); return { x: r.left - M.left + r.width / 2, y: r.top - M.top + r.height / 2, w: r.width }; });
    const laju = X.kid ? 1.65 : 1; // mengulang tidak perlu menunggu selama yang pertama
    batal(); salah = ''; X.kid = silang(a, b, (Math.random() * 1e9) | 0); X.name = X.kid.sp.common_name;
    if (!calm.matches) { const { sp } = X.kid; menyilang = true; panggung = { induk: [a, b].map((f, i) => ({ g: f.g, ...letak[i] })), warna: sp.g.c.slice(0, 2), ramai: sp.catatan >= 1000 ? 18 : sp.catatan >= 100 ? 34 : 52, laju, mekar: tampilkan, habis: () => { panggung = null; } }; }
    await tick(); if (phone.current) hasil.querySelector('.namai .btn').scrollIntoView({ block: 'end', behavior: gulir() });
    if (menyilang) lewati.focus({ preventScroll: true }); else fokuskan();
  }
  const fokuskan = () => (phone.current ? hasil.querySelector('.hidup') : anak).focus({ preventScroll: true });
  async function tampilkan() { menyilang = false; await tick(); fokuskan(); }
  function selesai() { panggung = null; tampilkan(); }
  function tanam(e) {
    e.preventDefault(); const name = X.name.trim(); if (!name) { salah = 'Beri nama dulu supaya bisa ditanam.'; anak.focus(); return; }
    const f = { origin: 'silang', name, slug: X.kid.sp.slug, g: X.kid.sp.g, parents: [a.name, b.name] }; X.kid = X.a = X.b = null; X.slot = 'a'; kebun.tanam(f);
  }
</script>

<svelte:head><title>Silangkan | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>Silangkan dua bunga</h1><p>Sifat kedua induk dicocokkan dengan bunga asli yang mirip. Sesekali yang muncul spesies langka.</p><p class="catat">Simulasi: bunganya asli, tapi bukan keturunan kedua induknya.</p></div></div>

{#snippet induk(k, f, l)}
  <div><button type="button" class="induk" aria-pressed={X.slot === k} aria-label="Induk {l}: {f ? f.name + ', ketuk untuk mengganti' : 'belum dipilih'}" onclick={() => { X.slot = k; rak.querySelector('button').focus(); }}>{#if f}<Sprite g={f.g} mode="head" w={440} /><b>{f.name}</b>{:else}<span class="nihil">Pilih induk {l}</span>{/if}</button></div>
{/snippet}

{#if kebun.flowers.length < 2}
  <div class="kosong">
    <h2>{kebun.flowers.length ? 'Tinggal satu bunga lagi' : 'Butuh dua bunga di kebunmu'}</h2><p>Persilangan memakai bunga yang sudah kamu tanam.</p>
    <div class="aksi"><button type="button" class="btn terang" onclick={() => { memilih = true; }}>Tanam bunga preset</button><a class="btn alt" href="/foto">Tanam dari foto</a></div>
  </div>
{:else}
  <div class={['meja', menyilang && 'menyilang', panggung && !menyilang && 'mekar']} bind:this={meja}>
    {@render induk('a', a, 'pertama')}
    <div class="hasil" bind:this={hasil}>
      {#if menyilang}<div class="menunggu"><p role="status">Menyilangkan…</p><button type="button" class="link" bind:this={lewati} onclick={selesai}>Lewati</button></div>{/if}
      {#if X.kid && a && b}
        <p class={['langka', X.kid.sp.catatan < 1000 && 'penuh']}>Kelangkaan: {kelangkaan(X.kid.sp).toLowerCase()}</p>
        <Hidup g={X.kid.sp.g} label="Model 3D {X.kid.sp.scientific_name}" />
        <p class="ilmiah"><em>{X.kid.sp.scientific_name}</em> {X.kid.sp.author}</p>
        <form class="namai" novalidate onsubmit={tanam}>
          <label class="label" for="anak" style="width:100%;margin:0">Nama di kebunmu</label>
          <input class="teks" id="anak" maxlength="32" autocomplete="off" aria-describedby="ksalah" bind:value={X.name} bind:this={anak} oninput={() => { salah = ''; }}><button class="btn terang">Tanam di kebunku</button>
          <p class="salah" id="ksalah">{salah}</p>
        </form>
        <button type="button" class="link" onclick={silangkan}>Silangkan lagi</button>
      {:else if a && b}
        <button type="button" class="btn terang big" onclick={silangkan}>Silangkan</button>
      {:else}
        <p style="max-width:22ch">Pilih {a || b ? 'satu bunga lagi' : 'dua bunga'} dari daftar di bawah.</p>
      {/if}
    </div>
    {@render induk('b', b, 'kedua')}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (tombol Lewati melakukan hal yang sama) -->
    {#if panggung && a && b}<canvas class="panggung" aria-hidden="true" onclick={selesai} {@attach c => satukan(c, panggung)}></canvas>{/if}
  </div>
  {#if X.kid && a && b}
    <div style="padding:0 clamp(1rem,3vw,2.5rem)" style:visibility={menyilang ? 'hidden' : null}>
      <Spesies sp={X.kid.sp} />
      <table class="waris">
        <caption style="text-align:left;font:400 1.5rem var(--serif);padding-bottom:.4rem">Sifat yang dicari</caption>
        <thead><tr><th scope="col">Sifat</th><th scope="col">Hasil</th><th scope="col">Dari</th></tr></thead>
        <tbody>{#each X.kid.traits as t (t.k)}<tr><th scope="row">{t.k}</th><td>{t.v}</td><td>{{ A: a.name, B: b.name, AB: 'keduanya', M: 'mutasi' }[t.from]}</td></tr>{/each}</tbody>
      </table>
      <p class="catat bawahwaris">Dari delapan bunga asli yang paling mirip, dengan mendahulukan marga dan suku induknya, satu diundi. Makin langka bunganya, makin kecil peluangnya. Model 3D-nya pendekatan dari foto.</p>
    </div>
  {/if}
  <div class="pilih">
    <h2 style="font-size:1.5rem;margin-bottom:.7rem">Dari kebunmu</h2>
    <div class="rak" bind:this={rak}>{#each kebun.flowers as f (f.id)}<button type="button" aria-pressed={f.id === X.a || f.id === X.b} onclick={() => ambil(f.id)}><Sprite g={f.g} mode="head" w={180} /><span>{f.name}</span><small>{ORIGIN[f.origin]}</small></button>{/each}</div>
  </div>
{/if}

{#if memilih}<Picker onclose={() => { memilih = false; }} />{/if}
