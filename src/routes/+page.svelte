<script module>
  import { Field } from '#lib/bunga/field.js';
  import { calm } from '#lib/media.js';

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
  import { preloadCode } from '$app/navigation';
  import { kebun } from '#lib/kebun.svelte.js';
  import Akun from '#lib/komponen/Akun.svelte';
  import Gagal from '#lib/komponen/Gagal.svelte';
  import { lewatTirai } from '#lib/komponen/Tirai.svelte';

  let kode = $state(false), nama = $state(kebun.nama);
  function masuk(e) {
    e.preventDefault(); const n = nama.trim(); if (n !== kebun.nama) { kebun.nama = n; kebun.simpan(); }
    field?.stop(); // GPU-nya dipakai tirai
    lewatTirai('/taman', 'Menyiapkan taman…');
  }
  onMount(() => { preloadCode('/taman'); });
</script>

<svelte:head><title>Tandurasa</title></svelte:head>

<section class={['depan', { anim: !calm.matches }]} aria-labelledby="judul" {@attach hamparan}>
  <div class="hero">
    <h1 id="judul"><span>Tanam satu,</span> <span>mekar bersama.</span></h1>
    <p>{kebun.nama ? `Halo lagi, ${kebun.nama}. Kebunmu masih ada di sini.` : 'Foto bunga yang kamu temui, tanam di kebunmu, rangkai jadi buket.'}</p>
    <form class="sapa" onsubmit={masuk}>
      <input class="teks" maxlength="24" autocomplete="nickname" aria-label="Nama panggilan, boleh dikosongkan" placeholder="Nama panggilan (opsional)" bind:value={nama}>
      <button class="btn big" id="masuk">Masuk ke taman</button>
    </form>
    <button type="button" class="link punya" onclick={() => { kode = true; }}>Punya kode kebun?</button>
  </div>
</section>
<Gagal />
{#if kode}<Akun masuk onmasuk={() => lewatTirai('/kebun', 'Menyiapkan kebunmu…')} onclose={() => { kode = false; }} />{/if}
