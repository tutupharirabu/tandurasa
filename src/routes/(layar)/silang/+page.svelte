<script>
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { kelangkaan, silang } from '#lib/bunga/spesies.js';
  import { satukan } from '#lib/fusi.js';
  import { kebun, persilangan as X } from '#lib/kebun.svelte.js';
  import { calm, phone } from '#lib/media.js';
  import { ORIGIN } from '#lib/simpanan.js';
  import Hidup from '#lib/komponen/Hidup.svelte';
  import Picker from '#lib/komponen/Picker.svelte';
  import Spesies from '#lib/komponen/Spesies.svelte';
  import Sprite from '#lib/komponen/Sprite.svelte';
  import { beri } from '#lib/toast.svelte.js';

  // Induk yang sudah dicabut dari kebun dilepas.
  for (const k of ['a', 'b']) if (!kebun.cari(X[k])) { X[k] = null; X.kid = null; }
  if (!X.a) X.slot = 'a';

  let memilih = $state(false), menyilang = $state(false), panggung = $state.raw(null), salah = $state('');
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
    batal(); salah = ''; const induk = [a, b], hasilnya = silang(a, b, (Math.random() * 1e9) | 0), { sp } = hasilnya; X.name = sp.common_name;
    const id = kebun.lebur({ origin: 'silang', name: X.name, slug: sp.slug, g: sp.g, parents: induk.map(f => f.name) }, [X.a, X.b]);
    X.kid = { ...hasilnya, id, induk }; X.a = X.b = null; X.slot = 'a';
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
    e.preventDefault(); const name = simpanNama(); if (!name) { salah = 'Beri nama dulu untuk bunga ini.'; anak.focus(); return; }
    goto('/kebun', { reset: false }); beri(name + ' tumbuh di kebunmu.');
  }
  async function lain() { batal(); X.kid = null; await tick(); rak.querySelector('button').focus(); }
</script>

<svelte:head><title>Silangkan | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>Silangkan dua bunga</h1><p>Sifat kedua induk dicocokkan dengan bunga asli yang mirip. Sesekali yang muncul spesies langka. Sekali disilangkan, kedua induknya habis.</p><p class="catat">Simulasi: bunganya asli, tapi bukan keturunan kedua induknya.</p></div></div>

{#snippet induk(k, f, l)}
  <div><button type="button" class="induk" aria-pressed={X.slot === k} aria-label="Induk {l}: {!f ? 'belum dipilih' : f.name + (X.kid ? ', sudah melebur' : ', ketuk untuk mengganti')}" onclick={() => { X.slot = k; rak.querySelector('button').focus(); }}>{#if f}<Sprite g={f.g} mode="head" w={440} /><b>{f.name}</b>{:else}<span class="nihil">Pilih induk {l}</span>{/if}</button></div>
{/snippet}

{#if kebun.flowers.length < 2 && !X.kid}
  <div class="kosong">
    <h2>{kebun.flowers.length ? 'Tinggal satu bunga lagi' : 'Butuh dua bunga di kebunmu'}</h2><p>Persilangan memakai bunga yang sudah kamu tanam.</p>
    <div class="aksi"><button type="button" class="btn terang" onclick={() => { memilih = true; }}>Tanam bunga preset</button><a class="btn alt" href="/foto">Tanam dari foto</a></div>
  </div>
{:else}
  <div class={['meja', X.kid && 'melebur', menyilang && 'menyilang', panggung && !menyilang && 'mekar']} bind:this={meja}>
    {@render induk('a', a, 'pertama')}
    <div class="hasil" bind:this={hasil}>
      {#if menyilang}<div class="menunggu"><p role="status">Menyilangkan…</p><button type="button" class="link" bind:this={lewati} onclick={selesai}>Lewati</button></div>{/if}
      {#if X.kid}
        <p class={['langka', X.kid.sp.catatan < 1000 && 'penuh']}>Kelangkaan: {kelangkaan(X.kid.sp).toLowerCase()}</p>
        <Hidup g={X.kid.sp.g} label="Model 3D {X.kid.sp.scientific_name}" />
        <p class="ilmiah"><em>{X.kid.sp.scientific_name}</em> {X.kid.sp.author}</p>
        <form class="namai" novalidate onsubmit={lihat}>
          <p class="catat">{a.name} dan {b.name} sudah melebur jadi bunga ini.</p>
          <label class="label" for="anak" style="width:100%;margin:0">Nama di kebunmu</label>
          <input class="teks" id="anak" maxlength="32" autocomplete="off" aria-describedby="ksalah" bind:value={X.name} bind:this={anak} oninput={() => { salah = ''; }} onchange={simpanNama}><button class="btn terang">Lihat di kebunku</button>
          <p class="salah" id="ksalah">{salah}</p>
        </form>
        {#if kebun.flowers.length > 1}<button type="button" class="link" onclick={lain}>Silangkan bunga lain</button>{/if}
      {:else if a && b}
        <p style="max-width:26ch" id="habis">{a.name} dan {b.name} langsung habis, apa pun hasilnya. Tidak bisa diulang.</p>
        <button type="button" class="btn terang big" aria-describedby="habis" onclick={silangkan}>Silangkan</button>
      {:else}
        <p style="max-width:22ch">Pilih {a || b ? 'satu bunga lagi' : 'dua bunga'} dari daftar di bawah.</p>
      {/if}
    </div>
    {@render induk('b', b, 'kedua')}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (tombol Lewati melakukan hal yang sama) -->
    {#if panggung}<canvas class="panggung" aria-hidden="true" onclick={selesai} {@attach c => satukan(c, panggung)}></canvas>{/if}
  </div>
  {#if X.kid}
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
    <div class="rak" bind:this={rak}>{#each rakan as f (f.id)}<button type="button" aria-pressed={f.id === X.a || f.id === X.b} onclick={() => ambil(f.id)}><Sprite g={f.g} mode="head" w={180} /><span>{f.name}</span><small>{ORIGIN[f.origin]}</small></button>{/each}</div>
  </div>
{/if}

{#if memilih}<Picker onclose={() => { memilih = false; }} />{/if}
