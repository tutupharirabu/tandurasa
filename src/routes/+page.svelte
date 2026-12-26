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
  import { onDestroy } from 'svelte';
  import { goto } from '$app/navigation';
  import Gagal from '#lib/komponen/Gagal.svelte';

  let menyelam = $state(false), dive;
  function masuk(e) {
    if (calm.matches || !field || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); field.diveTo = 1; menyelam = true; clearTimeout(dive); dive = setTimeout(() => goto('/taman'), 850);
  }
  onDestroy(() => clearTimeout(dive));
</script>

<svelte:head><title>Tandurasa</title></svelte:head>

<section class={['depan', { anim: !calm.matches, menyelam }]} aria-labelledby="judul" {@attach hamparan}>
  <div class="hero">
    <h1 id="judul"><span>Tanam satu,</span> <span>mekar bersama.</span></h1>
    <p>Foto bunga yang kamu temui, tanam di kebunmu, rangkai jadi buket.</p>
    <a class="btn big" id="masuk" href="/taman" onclick={masuk}>Masuk ke taman</a>
  </div>
  <p class="contoh">Prototipe. Data dan pengguna lain adalah contoh.</p>
</section>
<Gagal />
