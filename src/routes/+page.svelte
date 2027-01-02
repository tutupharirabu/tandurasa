<script module>
  import { Field } from '#lib/flowers/field.js';
  import { calm } from '#lib/ui/media.js';

  // Dua potong tiap sapaan, karena di HP potongannya jadi baris sendiri. Yang pertama paling panjang, dan ukurannya dipakai semua.
  const SAPAAN = {
    id: [['Tanam satu,', 'mekar bersama.'], ['Hello,', 'sunshine!'], ['Kangen?', 'Kirim bunga.'], ['Capek?', 'Duduk dulu sini.'], ['Mau kasih bunga', 'ke siapa?'], ['Eh, ada', 'bunga bagus!'], ['Akhirnya kamu', 'datang juga.'], ['Jangan lupa', 'minum air, ya.'], ['Udah lihat bunga', 'hari ini?'], ['You deserve', 'flowers.']],
    en: [['Plant a flower,', 'grow together.'], ['Hello,', 'sunshine!'], ['Come sit', 'for a while.'], ['Look who', 'stopped by.'], ['Drink some', 'water, okay?'], ['Seen a flower', 'today?'], ['Flowers for', 'someone?'], ['Ooh, nice', 'flower.'], ['Missed you.', 'Come on in.'], ['You deserve', 'flowers.']]
  };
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
  import { bahasa, tr } from '#lib/i18n/language.svelte.js';
  import { kebun } from '#lib/state/garden.svelte.js';
  import Account from '#lib/components/Account.svelte';
  import SaveFailed from '#lib/components/SaveFailed.svelte';
  import Report from '#lib/components/Report.svelte';

  let kode = $state(false), lapor = $state(false), nama = $state(kebun.nama), hero;
  const daftar = $derived(SAPAAN[bahasa.kini]), pertama = $derived(daftar[0]);
  // Semua sapaan kebagian dulu sebelum ada yang terulang. Tanpa gerak, cukup satu sapaan acak tiap kunjungan.
  const awal = () => calm.matches ? acak(SAPAAN[bahasa.kini])[0] : SAPAAN[bahasa.kini][0];
  let kata = $state.raw(awal()), pergi = $state(false), berganti = $state(false), sisa = [], jeda;
  let bahasaLalu = bahasa.kini;
  $effect.pre(() => {
    if (bahasa.kini === bahasaLalu) return;
    bahasaLalu = bahasa.kini; clearTimeout(jeda); pergi = berganti = false; sisa = [];
    kata = awal();
  });
  function sapa() {
    if (calm.matches || document.hidden || hero.matches(':is(:hover,:focus-within)')) return; // jangan berganti selagi formulirnya dipakai
    pergi = true;
    jeda = setTimeout(() => { if (!sisa.length) sisa = acak(daftar.filter(s => s !== kata)); kata = sisa.pop(); pergi = false; berganti = true; }, 260);
  }
  function masuk(e) {
    e.preventDefault(); const n = nama.trim(); if (n !== kebun.nama) { kebun.nama = n; kebun.simpan(); }
    goto('/community');
  }
  onMount(() => { preloadCode('/community'); const jam = setInterval(sapa, 6000); return () => clearInterval(jam); });
</script>

<svelte:head><title>Tandurasa</title></svelte:head>

<section class={['depan', { anim: !calm.matches }]} aria-labelledby="judul" {@attach hamparan}>
  <div class="hero" bind:this={hero}>
    <h1 id="judul" aria-label={pertama.join(' ')}>
      <span class="ukuran" aria-hidden="true"><span>{pertama[0]}</span> <span>{pertama[1]}</span></span>
      {#key kata}<span class={['ucap', { pergi, berganti }]} aria-hidden="true"><span>{kata[0]}</span> <span>{kata[1]}</span></span>{/key}
    </h1>
    <p>{kebun.nama ? tr(`Halo lagi, ${kebun.nama}. Kebunmu masih ada di sini.`, `Welcome back, ${kebun.nama}. Your garden is still here.`) : tr('Foto bunga yang kamu temui, tanam di kebunmu, rangkai jadi buket.', 'Snap flowers you find, plant them, and make bouquets.')}</p>
    <form class="sapa" onsubmit={masuk}>
      <input class="teks" maxlength="24" autocomplete="nickname" aria-label={tr('Nama panggilan, boleh dikosongkan', 'Nickname, optional')} placeholder={tr('Nama panggilan (opsional)', 'Nickname (optional)')} bind:value={nama}>
      <button class="btn big" id="masuk">{tr('Masuk ke taman', 'Enter the garden')}</button>
    </form>
    <button type="button" class="link punya" onclick={() => { kode = true; }}>{tr('Punya kode kebun?', 'Have a garden code?')}</button>
  </div>
  <div class="pojok"><a class="link punya" href="/privacy">Privacy Policy</a><button type="button" class="link punya" onclick={() => { lapor = true; }}>{tr('Lapor masalah', 'Report a problem')}</button></div>
</section>
<SaveFailed />
{#if kode}<Account masuk onmasuk={() => goto('/garden')} onclose={() => { kode = false; }} />{/if}
{#if lapor}<Report onclose={() => { lapor = false; }} />{/if}
