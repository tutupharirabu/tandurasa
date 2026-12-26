<script module>
  import { PRESET } from '#lib/bunga/data.js';
  import * as G from '#lib/bunga/genes.js';
  import { BENTUK_LAIN, PILIHAN } from '#lib/bunga/bentuk.js';
  import { bentukMirip } from '#lib/bunga/spesies.js';
  import { sebut } from '#lib/nama.js';
  import { species } from '#lib/simpanan.js';

  const FORMS = [['hibiscus-rosa-sinensis', ['Lebar bergelombang', 'Broad, wavy']], ['cosmos-sulphureus', ['Kenikir', 'Cosmos']], ['catharanthus-roseus', ['Datar', 'Flat']], ['plumeria-rubra', ['Memuntir', 'Twisted']], ['helianthus-annuus', ['Matahari', 'Sunflower']], ['dahlia-pinnata', ['Berlapis', 'Layered']], ['rosa-chinensis', ['Mawar', 'Rose']], ['tulipa-gesneriana', ['Cawan', 'Cup']], ['phalaenopsis-amabilis', ['Anggrek', 'Orchid']]].map(([s, l]) => [PRESET[s], l]).concat(PILIHAN.map(([k, l]) => [BENTUK_LAIN[k], l]));

  const ilmiah = c => (species(c.slug) ?? c.jenis).scientific_name, sebutan = c => sebut(c.nama ?? species(c.slug).common_name), kunci = c => c && (c.slug ?? c.jenis.gbif);

  class Foto {
    dasar = $state.raw(FORMS[0][0]); // genom yang diwarnai
    milik = $state.raw(null);        // bentuk jenis yang dikenali, kalau tidak ada di FORMS
    n = $state(FORMS[0][0].n);
    name = $state('');
    an = $state.raw(null);   // hasil analisis yang dipakai
    auto = $state.raw(null); // hasil analisis awal, sumber pilihan warna
    pin = $state.raw(null);
    sw = $state(null);
    kenal = $state('');       // '' | 'cari' | pesan gagal
    hasil = $state.raw(null); // { calon, yakin } dari /api/kenali
    calon = $state.raw(null); // jenis yang dipilih, wajib ada sebelum ditanam
    #nama = '';               // nama yang terisi otomatis, boleh diganti calon berikutnya
    constructor(img, url, thumb, sample) { Object.assign(this, { img, url, thumb, sample }); }
    genom() {
      const b = this.dasar, a = this.an, c2 = a.core;
      const g = { ...b, n: this.n, wid: Math.max(Math.min(.12, b.wid), Math.min(Math.max(.56, b.wid), b.wid * Math.pow(b.n / this.n, .75))), seed: 200 + a.seed };
      // Yang difoto satu rangkaian penuh atau satu seludang, jadi tengah foto bukan tengah kuntumnya: hanya warna kelopaknya yang bisa dipercaya.
      if (b.susun || b.n === 1) return { ...g, c: [a.petal, b.pat === 'edge' ? b.c[1] : G.shift(a.petal, .05, .8), b.pat === 'eye' ? b.c[2] : G.shift(a.petal, -.2, 1)] };
      return { ...g, c: [a.petal, a.tip, a.eye], pat: a.hasEye ? 'eye' : b.pat === 'spot' ? 'spot' : 'vein', eye: a.hasEye ? .3 : b.eye, cc: [c2, G.shift(c2, .16, 1.1)] };
    }
    bentuk(g) { this.dasar = g; this.n = Math.min(24, g.n); }
    /** Calon dari Pl@ntNet, ditambah yang dipilih sendiri dari daftar. */
    get pilihan() { const h = this.hasil?.calon ?? []; return this.calon && !h.some(c => kunci(c) === kunci(this.calon)) ? [...h, this.calon] : h; }
    pakai(c) {
      if (this.kenal !== 'cari') this.kenal = '';
      const g = bentukMirip(species(c.slug) ?? c.jenis); this.calon = c; this.milik = g && !FORMS.some(([q]) => q === g) ? g : null; if (g) this.bentuk(g);
      if (this.name === this.#nama) this.name = this.#nama = sebutan(c).slice(0, 32);
    }
  }
  // Foto yang sedang dikerjakan bertahan saat pindah layar.
  let P = $state.raw(null), job = 0; // job: nomor muat foto, supaya hasil yang terlambat diabaikan
</script>

<script>
  import { onDestroy, tick } from 'svelte';
  import { bahasa, tr } from '#lib/bahasa.svelte.js';
  import { FOTO_CONTOH } from '#lib/bunga/foto-contoh.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import adeganKamera from '#lib/ilustrasi/kamera.js';
  import { calm, phone } from '#lib/media.js';
  import Hidup from '#lib/komponen/Hidup.svelte';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';
  import Lencana from '#lib/komponen/Lencana.svelte';
  import PilihJenis from '#lib/komponen/PilihJenis.svelte';
  import Sprite from '#lib/komponen/Sprite.svelte';

  const sentuh = matchMedia('(pointer:coarse)').matches;
  let err = $state(''), salah = $state(''), seret = $state(false), memilih = $state(false);
  let berkas = $state(), kamera = $state(), pilih = $state(), nama = $state(), panel = $state(), jawaban = $state();
  let ditanam = false;
  onDestroy(() => { job++; if (P && (!P.an || ditanam)) P = null; });

  function baca(f) { if (!f) return; const u = URL.createObjectURL(f); muat(u, () => URL.revokeObjectURL(u)); }
  const dariInput = e => { baca(e.target.files[0]); e.target.value = ''; };
  function muat(src, fin, sample = false) {
    const im = new Image(), my = ++job;
    im.onerror = () => { fin?.(); if (my !== job) return; P = null; err = tr('Format foto ini tidak bisa dibaca. Coba JPG atau PNG.', "This photo format can't be read. Try a JPG or PNG."); };
    im.onload = () => {
      if (my !== job) { fin?.(); return; }
      const w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); fin?.();
      const s = Math.min(c.width, c.height), th = document.createElement('canvas'); th.width = th.height = 176; th.getContext('2d').drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 0, 0, 176, 176);
      const me = P = new Foto(c, c.toDataURL('image/jpeg', .85), th.toDataURL('image/jpeg', .72), sample); err = '';
      setTimeout(async () => {
        if (P !== me) return; me.auto = me.an = G.analyze(me.img); if (sample) me.pakai({ slug: 'hibiscus-rosa-sinensis' }); await tick();
        if (phone.current) panel?.querySelector('.hidup')?.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
      }, calm.matches ? 60 : 900);
    }; im.src = src;
  }
  function ketuk(e) {
    if (!P.an) return; const r = e.currentTarget.getBoundingClientRect(), iw = P.img.width, ih = P.img.height, s = Math.max(r.width / iw, r.height / ih), m = Math.min(iw, ih), x = (e.clientX - r.left - r.width / 2) / s, y = (e.clientY - r.top - r.height / 2) / s;
    P.pin = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; P.sw = null; P.an = G.analyze(P.img, G.pixelLab(P.img, x / m + .5, y / m + .5), true);
  }
  function pakaiWarna(i) { P.sw = i; P.pin = null; P.an = G.analyze(P.img, P.auto.labs[i]); }
  // Yang dikirim gambar ulangan dari canvas, jadi lokasi dan data kamera di berkas aslinya tidak ikut.
  async function kenali() {
    const me = P; if (me.kenal === 'cari') return; me.kenal = 'cari';
    try {
      const body = await new Promise(r => me.img.toBlob(r, 'image/jpeg', .9)), r = await fetch('/api/kenali?bahasa=' + bahasa.kini, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body, signal: AbortSignal.timeout(65000) }); if (!r.ok) throw r.status;
      me.hasil = await r.json(); me.kenal = ''; if (me.hasil.yakin && !me.calon) me.pakai(me.hasil.calon[0]); // yang sudah dipilih sendiri tidak ditimpa
    } catch (e) { me.kenal = e === 429 ? tr('Terlalu sering mencoba. Tunggu satu menit, lalu coba lagi.', 'Too many tries. Wait a minute, then try again.') : e === 503 ? tr('Jatah pengenalan hari ini sudah habis. Pilih sendiri jenisnya dari daftar.', "Today's identification limit is used up. Pick the species yourself from the list.") : tr('Bunganya belum bisa dikenali karena layanannya tidak menjawab. Coba lagi, atau pilih sendiri jenisnya.', "We couldn't identify this flower because the service didn't answer. Try again, or pick the species yourself."); return; }
    await tick(); if (P === me) jawaban?.focus({ preventScroll: true });
  }
  async function ganti() { job++; P = null; err = salah = ''; await tick(); pilih.focus(); }
  const setN = n => { P.n = Math.max(Math.min(3, P.dasar.n), Math.min(24, n)); };
  async function pakai(c) { P.pakai(c); salah = ''; await tick(); jawaban?.focus({ preventScroll: true }); }
  function tanam(e) {
    e.preventDefault();
    if (!P.calon) { if (P.pilihan.length) { salah = tr('Pilih dulu jenisnya di atas.', 'Pick the species above first.'); jawaban.querySelector('button').focus(); } else memilih = true; return; }
    const name = P.name.trim(); if (!name) { salah = tr('Beri nama dulu supaya bisa ditanam.', 'Name it first so it can be planted.'); nama.focus(); return; }
    const f = { origin: 'foto', name, slug: P.calon.slug ?? null, g: P.genom(), thumb: P.thumb }; if (P.calon.jenis) f.jenis = P.calon.jenis; if (P.sample) f.sample = true; ditanam = true; kebun.tanam(f);
  }
</script>

<svelte:head><title>{tr('Tanam dari foto | Tandurasa', 'Plant from a photo | Tandurasa')}</title></svelte:head>

<div class="kepala"><div><h1>{tr('Tanam dari foto', 'Plant from a photo')}</h1><p>{tr('Pilih foto satu bunga dari dekat. Fotonya tetap di perangkatmu, kecuali kamu minta dikenali.', 'Choose a close-up photo of one flower. It stays on your device unless you ask to identify it.')}</p></div></div>
<div class={['dua', { tunggal: !P }]} style:--ar={P ? (P.img.width / P.img.height).toFixed(4) : undefined}>
  <div>
    <!-- svelte-ignore a11y_no_static_element_interactions (seret hanya pelengkap tombol Pilih foto) -->
    <div class={['taruh', { kosongan: !P, seret, foto: P?.sample }]}
      ondragover={e => { e.preventDefault(); seret = true; }} ondragleave={() => { seret = false; }} ondrop={e => { e.preventDefault(); seret = false; baca(e.dataTransfer.files[0]); }}>
      {#if P}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (padanan papan ketiknya tombol warna di bawah foto) -->
        <img src={P.url} alt={tr('Foto bunga yang kamu pilih', 'The flower photo you chose')} aria-describedby={P.sample ? 'kredit-contoh' : undefined} onclick={ketuk}>
        {#if P.sample}<p class="kredit" id="kredit-contoh">{tr('Foto: kembang sepatu kuning, oleh gnuckx (CC0).', 'Photo: yellow hibiscus by gnuckx (CC0).')}</p>{/if}
        {#if P.pin}<span class="pin" style:left="{P.pin[0]}%" style:top="{P.pin[1]}%"></span>{/if}
        {#if !P.an}<p class="tunggu" role="status">{tr('Mengambil warna dari foto…', 'Reading colors from the photo…')}</p>{/if}
      {:else}
        <div class="isi">
          <Ilustrasi adegan={adeganKamera} />
          <h2>{sentuh ? tr('Ambil atau pilih foto', 'Take or pick a photo') : tr('Taruh foto di sini', 'Drop a photo here')}</h2>
          {#if err}<p class="salah" role="alert">{err}</p>{/if}
          <button type="button" class="btn" bind:this={pilih} onclick={() => berkas.click()}>{tr('Pilih foto', 'Choose a photo')}</button>
          {#if sentuh}<button type="button" class="btn alt" onclick={() => kamera.click()}>{tr('Buka kamera', 'Open camera')}</button>{/if}
          <button type="button" class="link" onclick={() => muat(FOTO_CONTOH, null, true)}>{tr('Pakai foto contoh', 'Use a sample photo')}</button>
        </div>
      {/if}
    </div>
    {#if P?.an}
      <div class="warna" role="group" aria-label={tr('Warna kelopak dari foto', 'Petal colors from the photo')}>
        {#each P.auto.swatches as c, i (i)}<button type="button" style:--w={c} aria-label={tr('Pakai warna ', 'Use ') + tr(...G.colorName(c))} aria-pressed={P.sw === i} onclick={() => pakaiWarna(i)}></button>{/each}
        <button type="button" class="link" onclick={ganti} style="width:auto;border:0;background:none">{tr('Ganti foto', 'Change photo')}</button>
      </div>
      <p>{tr('Warna kelopak salah? Ketuk kelopak di foto, atau pilih warna di atas.', 'Wrong petal colors? Tap a petal in the photo, or pick a color above.')}</p>
    {/if}
    <input type="file" accept="image/*" hidden bind:this={berkas} onchange={dariInput}>
    <input type="file" accept="image/*" capture="environment" hidden bind:this={kamera} onchange={dariInput}>
  </div>
  {#if P}<div class="kolom" id="panel" bind:this={panel}>
    {#if P.an}
      <!-- Kelopak terang butuh latar gelap supaya warnanya terbaca. -->
      <Hidup g={P.genom()} label={tr('Pratinjau bunga 3D', '3D flower preview')} gelap={G.hexLab(P.an.petal)[0] > .78} bentuk={P.dasar} />
      {#if P.hasil || P.calon}
        <div tabindex="-1" bind:this={jawaban} role="group" aria-labelledby="ljenis">
          {#if P.pilihan.length}
            <p class="label" id="ljenis">{!P.hasil?.calon.length ? tr('Jenisnya', 'Species') : P.hasil.yakin ? tr('Sepertinya ini', 'Looks like this one') : tr('Mungkin salah satu dari ini', 'Maybe one of these')}</p>
            <div class="calon">
              {#each P.pilihan as c (kunci(c))}<button type="button" aria-pressed={kunci(P.calon) === kunci(c)} onclick={() => { P.pakai(c); salah = ''; }}><b>{sebutan(c)}</b>{#if sebutan(c) !== ilmiah(c)}<em>{ilmiah(c)}</em>{/if}<Lencana f={c} /></button>{/each}
              <button type="button" onclick={() => { memilih = true; }}><b>{P.pilihan.length > (P.hasil?.calon.length ?? 0) ? tr('Ganti jenis', 'Change species') : tr('Bukan ini', 'Not this one')}</b><span>{tr('Pilih sendiri dari daftar', 'Pick one from the list')}</span></button>
            </div>
            {#if P.hasil?.calon.length}<p class="catat">{tr('Dikenali oleh ', 'Identified by ')}<a href="https://plantnet.org/" target="_blank" rel="noreferrer">Pl@ntNet</a>{tr(', dan bisa saja keliru.', '. It can get things wrong.')}</p>{/if}
          {:else}
            <p id="ljenis" style="margin-bottom:.6rem">{tr('Bunga ini belum bisa dikenali. Coba foto yang lebih dekat dan terang, atau pilih sendiri jenisnya.', "We couldn't identify this flower yet. Try a closer, brighter photo, or pick the species yourself.")}</p>
            <button type="button" class="btn alt" onclick={() => { memilih = true; }}>{tr('Pilih sendiri', 'Pick a species')}</button>
          {/if}
        </div>
      {/if}
      {#if !P.hasil}
        <div class="minta">
          <button type="button" class="btn alt" aria-disabled={P.kenal === 'cari'} aria-describedby="kirim" onclick={kenali}>{P.kenal === 'cari' ? tr('Mengenali…', 'Identifying…') : tr('Kenali bunga ini', 'Identify this flower')}</button>
          {#if !P.calon}<button type="button" class="btn alt" onclick={() => { memilih = true; }}>{tr('Pilih sendiri', 'Pick a species')}</button>{/if}
          <p class="catat" id="kirim" role="status">{P.kenal === 'cari' ? tr('Biasanya beberapa detik, kadang sampai setengah menit.', 'Usually takes a few seconds, sometimes up to half a minute.') : tr('Fotonya dikirim ke Pl@ntNet untuk dikenali, dan tidak disimpan.', "The photo is sent to Pl@ntNet only when you ask, and it isn't stored.")}</p>
          <p class="salah" role="alert">{P.kenal === 'cari' ? '' : P.kenal}</p>
        </div>
      {/if}
      <form novalidate class="kolom" onsubmit={tanam}>
        <div>
          <label class="label" for="nama">{tr('Nama bunga', 'Flower name')}</label>
          <div class="namafoto"><input class="teks" id="nama" maxlength="32" autocomplete="off" aria-describedby="nsalah" bind:value={P.name} bind:this={nama} oninput={() => { salah = ''; }}><button class="btn">{tr('Tanam di kebunku', 'Plant in my garden')}</button></div>
          <p class="salah" id="nsalah">{salah}</p>
        </div>
      </form>
      <h2 class="sesuai">{tr('Sesuaikan bentuk (opsional)', 'Adjust the shape (optional)')}</h2>
      <fieldset>
        <legend>{tr('Bentuk yang paling mirip', 'Closest shape')}</legend>
        <div class="bentuk">{#each P.milik ? [[P.milik, ['Bentuk jenis ini', "This species' shape"]], ...FORMS] : FORMS as [g, l] (g)}<button type="button" aria-label={tr(...l)} title={tr(...l)} aria-pressed={g === P.dasar} onclick={() => P.bentuk(g)}><Sprite {g} mode="head" w={132} /></button>{/each}</div>
      </fieldset>
      <div>
        <span class="label" id="lk">{tr('Jumlah kelopak', 'Number of petals')}</span>
        <div class="langkah" role="group" aria-labelledby="lk"><button type="button" aria-label={tr('Kurangi kelopak', 'Remove a petal')} onclick={() => setN(P.n - 1)}>−</button><output>{P.n}</output><button type="button" aria-label={tr('Tambah kelopak', 'Add a petal')} onclick={() => setN(P.n + 1)}>+</button></div>
      </div>
    {/if}
  </div>{/if}
</div>

{#if memilih}<PilihJenis petal={P.an.petal} onpilih={pakai} onclose={() => { memilih = false; }} />{/if}
