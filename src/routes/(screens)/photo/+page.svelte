<script module>
  import { PRESET } from '#lib/flowers/data.js';
  import * as G from '#lib/flowers/genes.js';
  import { BENTUK_LAIN, PILIHAN } from '#lib/flowers/shapes.js';
  import { bentukMirip } from '#lib/flowers/species.js';
  import { sebut } from '#lib/i18n/names.js';
  import { species } from '#lib/domain/storage.js';

  const FORMS = [['hibiscus-rosa-sinensis', ['Lebar bergelombang', 'Broad, wavy']], ['cosmos-sulphureus', ['Kenikir', 'Cosmos']], ['catharanthus-roseus', ['Datar', 'Flat']], ['plumeria-rubra', ['Memuntir', 'Twisted']], ['helianthus-annuus', ['Matahari', 'Sunflower']], ['dahlia-pinnata', ['Berlapis', 'Layered']], ['rosa-chinensis', ['Mawar', 'Rose']], ['tulipa-gesneriana', ['Cawan', 'Cup']], ['phalaenopsis-amabilis', ['Anggrek', 'Orchid']]].map(([s, l]) => [PRESET[s], l]).concat(PILIHAN.map(([k, l]) => [BENTUK_LAIN[k], l]));

  const ilmiah = c => (species(c.slug) ?? c.jenis).scientific_name, sebutan = c => sebut(c.nama ?? species(c.slug).common_name);

  class Foto {
    dasar = $state.raw(FORMS[0][0]); // genom yang diwarnai
    milik = $state.raw(null);        // bentuk jenis yang ditawarkan, kalau tidak ada di FORMS
    n = $state(FORMS[0][0].n);
    name = $state('');
    an = $state.raw(null);   // hasil analisis yang dipakai
    auto = $state.raw(null); // hasil analisis awal, sumber pilihan warna
    pin = $state.raw(null);
    sw = $state(null);
    kenal = $state('');       // '' | 'cari' | pesan gagal
    hasil = $state.raw(null); // { calon } dari /api/identify, atau { calon, warna: true } dari warnanya saja
    ke = $state(0);           // calon yang sedang ditanyakan
    benar = $state(false);    // calon itu sudah dibenarkan, wajib sebelum ditanam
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
    get calon() { return this.hasil?.calon[this.ke]; }
    /** Menampilkan calon ke-i dalam bentuk 3D-nya. Setelah calon terakhir, tidak ada lagi yang ditanyakan. */
    tawarkan(i) {
      this.ke = i; this.benar = false; const c = this.calon; if (!c) return;
      const g = bentukMirip(species(c.slug) ?? c.jenis) ?? FORMS[0][0]; this.milik = FORMS.some(([q]) => q === g) ? null : g; this.bentuk(g);
    }
    benarkan() { this.benar = true; if (this.name === this.#nama) this.name = this.#nama = sebutan(this.calon).slice(0, 32); }
  }
  // Foto yang sedang dikerjakan bertahan saat pindah layar.
  let P = $state.raw(null), job = 0; // job: nomor muat foto, supaya hasil yang terlambat diabaikan
</script>

<script>
  import { onDestroy, tick } from 'svelte';
  import { bahasa, tr } from '#lib/i18n/language.svelte.js';
  import { FOTO_CONTOH } from '#lib/flowers/sample-photo.js';
  import { kebun } from '#lib/state/garden.svelte.js';
  import adeganKamera from '#lib/illustrations/camera.js';
  import { calonWarna } from '#lib/domain/identify.js';
  import { calm, phone } from '#lib/ui/media.js';
  import LiveFlower from '#lib/components/LiveFlower.svelte';
  import Illustration from '#lib/components/Illustration.svelte';
  import Badge from '#lib/components/Badge.svelte';
  import Sprite from '#lib/components/Sprite.svelte';

  const sentuh = matchMedia('(pointer:coarse)').matches;
  let err = $state(''), salah = $state(''), seret = $state(false);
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
      // Model di tepi atas layar, supaya pertanyaan dan tombolnya tidak tertutup dock. Diulang sesudah ada jawaban karena halamannya baru cukup panjang saat itu.
      const gulir = async () => { await tick(); if (P === me && phone.current) panel?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
      setTimeout(async () => {
        if (P !== me) return; me.auto = me.an = G.analyze(me.img); if (sample) { me.hasil = { calon: [{ slug: 'hibiscus-rosa-sinensis' }] }; me.tawarkan(0); gulir(); return; }
        const selesai = cocokkan(); await gulir(); await selesai; gulir();
      }, calm.matches ? 60 : 900);
    }; im.src = src;
  }
  function ketuk(e) {
    if (!P.an) return; const r = e.currentTarget.getBoundingClientRect(), iw = P.img.width, ih = P.img.height, s = Math.max(r.width / iw, r.height / ih), m = Math.min(iw, ih), x = (e.clientX - r.left - r.width / 2) / s, y = (e.clientY - r.top - r.height / 2) / s;
    P.pin = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; P.sw = null; P.an = G.analyze(P.img, G.pixelLab(P.img, x / m + .5, y / m + .5), true);
  }
  function pakaiWarna(i) { P.sw = i; P.pin = null; P.an = G.analyze(P.img, P.auto.labs[i]); }
  // Yang dikirim gambar ulangan dari canvas, jadi lokasi dan data kamera di berkas aslinya tidak ikut.
  async function cocokkan() {
    const me = P; if (me.kenal === 'cari') return; me.kenal = 'cari'; me.hasil = null;
    try {
      const body = await new Promise(r => me.img.toBlob(r, 'image/jpeg', .9)), r = await fetch('/api/identify?bahasa=' + bahasa.kini, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body, signal: AbortSignal.timeout(65000) }); if (!r.ok) throw r.status;
      me.hasil = await r.json();
    } catch (e) {
      if (e === 429) { me.kenal = tr('Terlalu sering mencoba. Tunggu satu menit, lalu coba lagi.', 'Too many tries. Wait a minute, then try again.'); return; }
      // Memakai warna awal, bukan yang diketuk, supaya satu foto tidak bisa memancing tebakan baru terus-menerus.
      me.hasil = { calon: calonWarna(me.auto.swatches[0]), warna: true };
    }
    me.kenal = ''; me.tawarkan(0);
  }
  async function cobaLagi() { const me = P; await cocokkan(); await tick(); if (P === me) jawaban?.focus({ preventScroll: true }); }
  // Selama masih ada calon, tombolnya tetap di tempat dan fokusnya tidak perlu dipindah.
  async function jawab(ya) { if (ya) P.benarkan(); else P.tawarkan(P.ke + 1); salah = ''; await tick(); if (P.benar || !P.calon) jawaban.focus({ preventScroll: true }); }
  // Mengubah jawaban untuk calon yang sama tidak membuang bentuk yang sudah disesuaikan.
  async function ulangi(i) { if (i === P.ke) P.benar = false; else P.tawarkan(i); await tick(); jawaban.focus({ preventScroll: true }); }
  async function ganti() { job++; P = null; err = salah = ''; await tick(); pilih.focus(); }
  const setN = n => { P.n = Math.max(Math.min(3, P.dasar.n), Math.min(24, n)); };
  function tanam(e) {
    e.preventDefault();
    const name = P.name.trim(); if (!name) { salah = tr('Beri nama dulu supaya bisa ditanam.', 'Name it first so it can be planted.'); nama.focus(); return; }
    const f = { origin: 'foto', name, slug: P.calon.slug ?? null, g: P.genom(), thumb: P.thumb }; if (P.calon.jenis) f.jenis = P.calon.jenis; if (P.sample) f.sample = true; ditanam = true; kebun.tanam(f);
  }
</script>

<svelte:head><title>{tr('Tanam dari foto | Tandurasa', 'Plant from a photo | Tandurasa')}</title></svelte:head>

<div class="kepala"><div><h1>{tr('Tanam dari foto', 'Plant from a photo')}</h1><p>{tr('Pilih foto satu bunga dari dekat, lalu Tandurasa mencarikan bunga yang paling mirip.', 'Choose a close-up photo of one flower, and Tandurasa finds its closest match.')}</p></div></div>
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
          <Illustration adegan={adeganKamera} />
          <h2>{sentuh ? tr('Ambil atau pilih foto', 'Take or pick a photo') : tr('Taruh foto di sini', 'Drop a photo here')}</h2>
          {#if err}<p class="salah" role="alert">{err}</p>{/if}
          <button type="button" class="btn" bind:this={pilih} onclick={() => berkas.click()}>{tr('Pilih foto', 'Choose a photo')}</button>
          {#if sentuh}<button type="button" class="btn alt" onclick={() => kamera.click()}>{tr('Buka kamera', 'Open camera')}</button>{/if}
          <button type="button" class="link" onclick={() => muat(FOTO_CONTOH, null, true)}>{tr('Pakai foto contoh', 'Use a sample photo')}</button>
          <p class="catat">{tr('Fotomu langsung dikirim ke Pl@ntNet untuk dicocokkan, dan tidak disimpan di server.', "Your photo goes straight to Pl@ntNet to be matched, and it isn't stored on our server.")}</p>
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
      {#if P.calon}
        <!-- Kelopak terang butuh latar gelap supaya warnanya terbaca. -->
        <LiveFlower g={P.genom()} label={tr('Pratinjau bunga 3D', '3D flower preview')} gelap={G.hexLab(P.an.petal)[0] > .78} bentuk={P.dasar} />
      {:else if P.kenal === 'cari'}
        <div class="hidup nanti" role="status"><p><b>{tr('Mencari bunga yang paling mirip…', 'Finding the closest match…')}</b></p><p class="catat">{tr('Biasanya beberapa detik, kadang sampai satu menit.', 'Usually takes a few seconds, sometimes up to a minute.')}</p></div>
      {/if}
      {#if P.kenal !== 'cari'}
        <div class="jawab" tabindex="-1" bind:this={jawaban} role="group" aria-labelledby="tebakan">
          {#if P.calon}
            <div role="status">
              <p class="label" id="tebakan">{P.benar ? tr('Bunga di fotomu', 'The flower in your photo') : tr('Apakah ini bunganya?', 'Is this your flower?')}</p>
              <h2>{sebutan(P.calon)}</h2>
              {#if sebutan(P.calon) !== ilmiah(P.calon)}<em>{ilmiah(P.calon)}</em>{/if}
              <Badge f={P.calon} />
            </div>
            {#if P.benar}
              <button type="button" class="link" onclick={() => ulangi(P.ke)}>{tr('Ubah jawaban', 'Change my answer')}</button>
            {:else}
              <div class="aksi">
                <button type="button" class="btn" onclick={() => jawab(true)}>{tr('Ya, benar', "Yes, that's it")}</button>
                <button type="button" class="btn alt" onclick={() => jawab(false)}>{tr('Bukan', 'No')}</button>
              </div>
            {/if}
            {#if !P.sample && !P.hasil.warna}<p class="catat">{tr('Dicocokkan oleh ', 'Matched by ')}<a href="https://plantnet.org/" target="_blank" rel="noreferrer">Pl@ntNet</a>{tr(', dan bisa saja keliru.', '. It can get things wrong.')}</p>{/if}
          {:else if P.kenal}
            <p class="salah" id="tebakan" role="alert">{P.kenal}</p>
          {:else}
            <p id="tebakan" role="status">{P.hasil?.calon.length ? tr('Tidak ada tebakan lain untuk foto ini. Coba foto yang lebih dekat dan terang.', "That's every match for this photo. Try one that's closer and brighter.") : tr('Belum ada bunga yang cocok dengan foto ini. Coba foto satu bunga dari dekat, di tempat yang terang.', "We couldn't match this photo to a flower. Try a close-up of a single flower in good light.")}</p>
            <div class="aksi">
              <button type="button" class="btn" onclick={ganti}>{tr('Ganti foto', 'Change photo')}</button>
              {#if P.hasil?.calon.length}<button type="button" class="btn alt" onclick={() => ulangi(0)}>{tr('Lihat lagi dari awal', 'See them again')}</button>{/if}
            </div>
          {/if}
          {#if P.hasil?.warna && !P.benar}<p class="catat">{tr('Pengenal bunganya sedang tidak bisa dihubungi, jadi tebakan ini hanya dari warnanya dan sering meleset.', "We can't reach the flower identifier right now, so these guesses go by color alone and often miss.")}</p>{/if}
          {#if P.kenal || P.hasil?.warna && !P.benar}<button type="button" class="link" onclick={cobaLagi}>{tr('Coba lagi', 'Try again')}</button>{/if}
        </div>
      {/if}
      {#if P.benar}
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
    {/if}
  </div>{/if}
</div>
