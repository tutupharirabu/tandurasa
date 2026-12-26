<script>
  import { onDestroy, tick } from 'svelte';
  import { breed, blendName } from '#lib/bunga/genes.js';
  import { kebun, persilangan as X } from '#lib/kebun.svelte.js';
  import { calm, phone } from '#lib/media.js';
  import { ORIGIN } from '#lib/simpanan.js';
  import Hidup from '#lib/komponen/Hidup.svelte';
  import Picker from '#lib/komponen/Picker.svelte';
  import Sprite from '#lib/komponen/Sprite.svelte';

  // Induk yang sudah dicabut dari kebun dilepas.
  for (const k of ['a', 'b']) if (!kebun.cari(X[k])) { X[k] = null; X.kid = null; }
  if (!X.a) X.slot = 'a';

  let memilih = $state(false), menyilang = $state(false), salah = $state(''), tunda;
  let hasil = $state(), rak = $state(), anak = $state();
  const a = $derived(kebun.cari(X.a)), b = $derived(kebun.cari(X.b));
  const gulir = () => calm.matches ? 'auto' : 'smooth';
  const batal = () => { clearTimeout(tunda); menyilang = false; };
  onDestroy(() => clearTimeout(tunda));

  async function ambil(id) {
    batal(); const o = X.slot === 'a' ? 'b' : 'a'; if (X[o] === id) X[o] = null; X[X.slot] = id; X.kid = null; X.slot = o; await tick();
    if (X.a && X.b && phone.current) hasil.scrollIntoView({ block: 'center', behavior: gulir() });
  }
  async function silangkan() {
    batal(); X.kid = null; salah = ''; menyilang = true;
    tunda = setTimeout(async () => {
      menyilang = false; if (!a || !b) return; // induknya bisa dicabut dari perangkat lain
      X.kid = breed(a, b, (Math.random() * 1e9) | 0); X.name = blendName(a.name, b.name); await tick();
      if (!phone.current) { anak.focus({ preventScroll: true }); return; }
      hasil.querySelector('.hidup').focus({ preventScroll: true }); hasil.querySelector('.namai .btn').scrollIntoView({ block: 'end', behavior: gulir() });
    }, calm.matches ? 80 : 1300);
    await tick(); hasil.querySelector('[role=status]')?.focus({ preventScroll: true });
  }
  function tanam(e) {
    e.preventDefault(); const name = X.name.trim(); if (!name) { salah = 'Beri nama dulu supaya bisa ditanam.'; anak.focus(); return; }
    const f = { origin: 'silang', name, slug: null, g: X.kid.g, parents: [a.name, b.name] }; X.kid = X.a = X.b = null; X.slot = 'a'; kebun.tanam(f);
  }
</script>

<svelte:head><title>Silangkan | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>Silangkan dua bunga</h1><p>Anaknya mewarisi warna, bentuk, dan jumlah kelopak dari kedua induk. Sesekali muncul warna yang tak terduga.</p><p class="catat">Simulasi: ini aturan permainan, bukan genetika tanaman sungguhan.</p></div></div>

{#snippet induk(k, f, l)}
  <div><button type="button" class="induk" aria-pressed={X.slot === k} aria-label="Induk {l}: {f ? f.name + ', ketuk untuk mengganti' : 'belum dipilih'}" onclick={() => { X.slot = k; rak.querySelector('button').focus(); }}>{#if f}<Sprite g={f.g} mode="head" w={440} /><b>{f.name}</b>{:else}<span class="nihil">Pilih induk {l}</span>{/if}</button></div>
{/snippet}

{#if kebun.flowers.length < 2}
  <div class="kosong">
    <h2>{kebun.flowers.length ? 'Tinggal satu bunga lagi' : 'Butuh dua bunga di kebunmu'}</h2><p>Persilangan memakai bunga yang sudah kamu tanam.</p>
    <div class="aksi"><button type="button" class="btn terang" onclick={() => { memilih = true; }}>Tanam bunga preset</button><a class="btn alt" href="/foto">Tanam dari foto</a></div>
  </div>
{:else}
  <div class="meja">
    {@render induk('a', a, 'pertama')}
    <div class="hasil" bind:this={hasil}>
      {#if menyilang}
        <div class="serbuk" aria-hidden="true">{#each { length: 12 }, i}<i style:--i={i}></i>{/each}</div><p role="status" tabindex="-1">Menyilangkan…</p>
      {:else if X.kid && a && b}
        {#if X.kid.rare}<p class="langka">Warna langka muncul</p>{/if}
        <Hidup g={X.kid.g} label="Anak persilangan {a.name} dan {b.name}" />
        <form class="namai" novalidate onsubmit={tanam}>
          <label class="label" for="anak" style="width:100%;margin:0">Nama bunga baru</label>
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
  </div>
  {#if X.kid && a && b}
    <div style="padding:0 clamp(1rem,3vw,2.5rem)">
      <table class="waris">
        <caption style="text-align:left;font:400 1.5rem var(--serif);padding-bottom:.4rem">Sifat yang diwarisi</caption>
        <thead><tr><th scope="col">Sifat</th><th scope="col">Hasil</th><th scope="col">Dari</th></tr></thead>
        <tbody>{#each X.kid.traits as t (t.k)}<tr><th scope="row">{t.k}</th><td>{t.v}</td><td>{{ A: a.name, B: b.name, AB: 'keduanya', M: 'mutasi' }[t.from]}</td></tr>{/each}</tbody>
      </table>
      <p class="catat bawahwaris">Aturan permainan Tandurasa, bukan hasil persilangan nyata.</p>
    </div>
  {/if}
  <div class="pilih">
    <h2 style="font-size:1.5rem;margin-bottom:.7rem">Dari kebunmu</h2>
    <div class="rak" bind:this={rak}>{#each kebun.flowers as f (f.id)}<button type="button" aria-pressed={f.id === X.a || f.id === X.b} onclick={() => ambil(f.id)}><Sprite g={f.g} mode="head" w={180} /><span>{f.name}</span><small>{ORIGIN[f.origin]}</small></button>{/each}</div>
  </div>
{/if}

{#if memilih}<Picker onclose={() => { memilih = false; }} />{/if}
