<script module>
  import { Field } from '#lib/bunga/field.js';
  import { calm } from '#lib/media.js';

  // Dua potong tiap sapaan, karena di HP potongannya jadi baris sendiri. Yang pertama paling panjang, dan ukurannya dipakai semua.
  const SAPAAN = [['Tanam satu,', 'mekar bersama.'], ['Hello,', 'sunshine!'], ['Kangen?', 'Kirim bunga.'], ['Capek?', 'Duduk dulu sini.'], ['Mau kasih bunga', 'ke siapa?'], ['Eh, ada', 'bunga bagus!'], ['Akhirnya kamu', 'datang juga.'], ['Jangan lupa', 'minum air, ya.'], ['Udah lihat bunga', 'hari ini?'], ['You deserve', 'flowers.']];
  const acak = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

  // Hamparan mahal dibuat, jadi canvas dan konteks WebGL-nya dipakai lagi tiap kembali ke halaman depan.
  let kanvas, field = null, gagal = false, mulaiLagi = null;
  function hamparan(section) {
    mulaiLagi = () => {
      if (gagal) return;
      if (!field) {
        const c = kanvas = document.createElement('canvas'); c.id = 'field'; c.setAttribute('aria-hidden', 'true');
        try { field = new Field(c, calm.matches); } catch { gagal = true; return; }
        c.addEventListener('webglcontextlost', () => { field?.stop(); field = null; c.remove(); setTimeout(() => mulaiLagi?.(), 900); }, { once: true });
      }
      section.prepend(kanvas); field.start();
    };
    mulaiLagi();
    return () => { mulaiLagi = null; field?.stop(); };
  }
</script>

<script>
  import { onMount } from 'svelte';
  import { goto, preloadCode } from '$app/navigation';
  import { kebun } from '#lib/kebun.svelte.js';
  import Akun from '#lib/komponen/Akun.svelte';
  import Gagal from '#lib/komponen/Gagal.svelte';
  import Lapor from '#lib/komponen/Lapor.svelte';

  let kode = $state(false), lapor = $state(false), nama = $state(kebun.nama), hero;
  // Semua sapaan kebagian dulu sebelum ada yang terulang. Tanpa gerak, cukup satu sapaan acak tiap kunjungan.
  let kata = $state.raw(calm.matches ? acak(SAPAAN)[0] : SAPAAN[0]), pergi = $state(false), berganti = $state(false), sisa = [];
  function sapa() {
    if (calm.matches || document.hidden || hero.matches(':is(:hover,:focus-within)')) return; // jangan berganti selagi formulirnya dipakai
    pergi = true;
    setTimeout(() => { if (!sisa.length) sisa = acak(SAPAAN.filter(s => s !== kata)); kata = sisa.pop(); pergi = false; berganti = true; }, 260);
  }
  function masuk(e) {
    e.preventDefault(); const n = nama.trim(); if (n !== kebun.nama) { kebun.nama = n; kebun.simpan(); }
    goto('/taman');
  }
  onMount(() => { preloadCode('/taman'); const jam = setInterval(sapa, 6000); return () => clearInterval(jam); });
</script>

<svelte:head><title>Tandurasa</title></svelte:head>

<section class={['depan', { anim: !calm.matches }]} aria-labelledby="judul" {@attach hamparan}>
  <div class="hero" bind:this={hero}>
    <h1 id="judul" aria-label={SAPAAN[0].join(' ')}>
      <span class="ukuran" aria-hidden="true"><span>{SAPAAN[0][0]}</span> <span>{SAPAAN[0][1]}</span></span>
      {#key kata}<span class={['ucap', { pergi, berganti }]} aria-hidden="true"><span>{kata[0]}</span> <span>{kata[1]}</span></span>{/key}
    </h1>
    <p>{kebun.nama ? `Halo lagi, ${kebun.nama}. Kebunmu masih ada di sini.` : 'Foto bunga yang kamu temui, tanam di kebunmu, rangkai jadi buket.'}</p>
    <form class="sapa" onsubmit={masuk}>
      <input class="teks" maxlength="24" autocomplete="nickname" aria-label="Nama panggilan, boleh dikosongkan" placeholder="Nama panggilan (opsional)" bind:value={nama}>
      <button class="btn big" id="masuk">Masuk ke taman</button>
    </form>
    <button type="button" class="link punya" onclick={() => { kode = true; }}>Punya kode kebun?</button>
  </div>
  <div class="pojok"><a class="link punya" href="/privasi">Privasi</a><button type="button" class="link punya" onclick={() => { lapor = true; }}>Lapor masalah</button></div>
</section>
<Gagal />
{#if kode}<Akun masuk onmasuk={() => goto('/kebun')} onclose={() => { kode = false; }} />{/if}
{#if lapor}<Lapor onclose={() => { lapor = false; }} />{/if}
