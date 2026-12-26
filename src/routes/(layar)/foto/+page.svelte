<script module>
  import { PRESET } from '#lib/bunga/data.js';
  import * as G from '#lib/bunga/genes.js';
  import { BENTUK_LAIN, PILIHAN } from '#lib/bunga/bentuk.js';
  import { bentukMirip } from '#lib/bunga/spesies.js';
  import { species } from '#lib/simpanan.js';

  const FORMS = [['hibiscus-rosa-sinensis', 'Lebar bergelombang'], ['cosmos-sulphureus', 'Kenikir'], ['catharanthus-roseus', 'Datar'], ['plumeria-rubra', 'Memuntir'], ['helianthus-annuus', 'Matahari'], ['dahlia-pinnata', 'Berlapis'], ['rosa-chinensis', 'Mawar'], ['tulipa-gesneriana', 'Cawan'], ['phalaenopsis-amabilis', 'Anggrek']].map(([s, l]) => [PRESET[s], l]).concat(PILIHAN.map(([k, l]) => [BENTUK_LAIN[k], l]));

  const ilmiah = c => (species(c.slug) ?? c.jenis).scientific_name, sebutan = c => c.nama ?? species(c.slug).common_name, kunci = c => c && (c.slug ?? c.jenis.gbif);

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
    im.onerror = () => { fin?.(); if (my !== job) return; P = null; err = 'Format foto ini tidak bisa dibaca. Coba JPG atau PNG.'; };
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
      const body = await new Promise(r => me.img.toBlob(r, 'image/jpeg', .9)), r = await fetch('/api/kenali', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body, signal: AbortSignal.timeout(65000) }); if (!r.ok) throw r.status;
      me.hasil = await r.json(); me.kenal = ''; if (me.hasil.yakin && !me.calon) me.pakai(me.hasil.calon[0]); // yang sudah dipilih sendiri tidak ditimpa
    } catch (e) { me.kenal = e === 429 ? 'Terlalu sering mencoba. Tunggu satu menit, lalu coba lagi.' : e === 503 ? 'Jatah pengenalan hari ini sudah habis. Pilih sendiri jenisnya dari daftar.' : 'Bunganya belum bisa dikenali karena layanannya tidak menjawab. Coba lagi, atau pilih sendiri jenisnya.'; return; }
    await tick(); if (P === me) jawaban?.focus({ preventScroll: true });
  }
  async function ganti() { job++; P = null; err = salah = ''; await tick(); pilih.focus(); }
  const setN = n => { P.n = Math.max(Math.min(3, P.dasar.n), Math.min(24, n)); };
  async function pakai(c) { P.pakai(c); salah = ''; await tick(); jawaban?.focus({ preventScroll: true }); }
  function tanam(e) {
    e.preventDefault();
    if (!P.calon) { if (P.pilihan.length) { salah = 'Pilih dulu jenisnya di atas.'; jawaban.querySelector('button').focus(); } else memilih = true; return; }
    const name = P.name.trim(); if (!name) { salah = 'Beri nama dulu supaya bisa ditanam.'; nama.focus(); return; }
    const f = { origin: 'foto', name, slug: P.calon.slug ?? null, g: P.genom(), thumb: P.thumb }; if (P.calon.jenis) f.jenis = P.calon.jenis; if (P.sample) f.sample = true; ditanam = true; kebun.tanam(f);
  }
</script>

<svelte:head><title>Tanam dari foto | Tandurasa</title></svelte:head>

<div class="kepala"><div><h1>Tanam dari foto</h1><p>Pilih foto satu bunga dari dekat. Fotonya tetap di perangkatmu, kecuali kamu minta dikenali.</p></div></div>
<div class={['dua', { tunggal: !P }]} style:--ar={P ? (P.img.width / P.img.height).toFixed(4) : undefined}>
  <div>
    <!-- svelte-ignore a11y_no_static_element_interactions (seret hanya pelengkap tombol Pilih foto) -->
    <div class={['taruh', { kosongan: !P, seret, foto: P?.sample }]}
      ondragover={e => { e.preventDefault(); seret = true; }} ondragleave={() => { seret = false; }} ondrop={e => { e.preventDefault(); seret = false; baca(e.dataTransfer.files[0]); }}>
      {#if P}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (padanan papan ketiknya tombol warna di bawah foto) -->
        <img src={P.url} alt="Foto bunga yang kamu pilih" aria-describedby={P.sample ? 'kredit-contoh' : undefined} onclick={ketuk}>
        {#if P.sample}<p class="kredit" id="kredit-contoh">Foto: kembang sepatu kuning, oleh gnuckx (CC0).</p>{/if}
        {#if P.pin}<span class="pin" style:left="{P.pin[0]}%" style:top="{P.pin[1]}%"></span>{/if}
        {#if !P.an}<p class="tunggu" role="status">Mengambil warna dari foto…</p>{/if}
      {:else}
        <div class="isi">
          <Ilustrasi adegan={adeganKamera} />
          <h2>{sentuh ? 'Ambil atau pilih foto' : 'Taruh foto di sini'}</h2>
          {#if err}<p class="salah" role="alert">{err}</p>{/if}
          <button type="button" class="btn" bind:this={pilih} onclick={() => berkas.click()}>Pilih foto</button>
          {#if sentuh}<button type="button" class="btn alt" onclick={() => kamera.click()}>Buka kamera</button>{/if}
          <button type="button" class="link" onclick={() => muat(FOTO_CONTOH, null, true)}>Pakai foto contoh</button>
        </div>
      {/if}
    </div>
    {#if P?.an}
      <div class="warna" role="group" aria-label="Warna kelopak dari foto">
        {#each P.auto.swatches as c, i (i)}<button type="button" style:--w={c} aria-label="Pakai warna {G.colorName(c)}" aria-pressed={P.sw === i} onclick={() => pakaiWarna(i)}></button>{/each}
        <button type="button" class="link" onclick={ganti} style="width:auto;border:0;background:none">Ganti foto</button>
      </div>
      <p>Warna kelopak salah? Ketuk kelopak di foto, atau pilih warna di atas.</p>
    {/if}
    <input type="file" accept="image/*" hidden bind:this={berkas} onchange={dariInput}>
    <input type="file" accept="image/*" capture="environment" hidden bind:this={kamera} onchange={dariInput}>
  </div>
  {#if P}<div class="kolom" id="panel" bind:this={panel}>
    {#if P.an}
      <!-- Kelopak terang butuh latar gelap supaya warnanya terbaca. -->
      <Hidup g={P.genom()} label="Pratinjau bunga 3D" gelap={G.hexLab(P.an.petal)[0] > .78} bentuk={P.dasar} />
      {#if P.hasil || P.calon}
        <div tabindex="-1" bind:this={jawaban} role="group" aria-labelledby="ljenis">
          {#if P.pilihan.length}
            <p class="label" id="ljenis">{!P.hasil?.calon.length ? 'Jenisnya' : P.hasil.yakin ? 'Sepertinya ini' : 'Mungkin salah satu dari ini'}</p>
            <div class="calon">
              {#each P.pilihan as c (kunci(c))}<button type="button" aria-pressed={kunci(P.calon) === kunci(c)} onclick={() => { P.pakai(c); salah = ''; }}><b>{sebutan(c)}</b>{#if sebutan(c) !== ilmiah(c)}<em>{ilmiah(c)}</em>{/if}<Lencana f={c} /></button>{/each}
              <button type="button" onclick={() => { memilih = true; }}><b>{P.pilihan.length > (P.hasil?.calon.length ?? 0) ? 'Ganti jenis' : 'Bukan ini'}</b><span>Pilih sendiri dari daftar</span></button>
            </div>
            {#if P.hasil?.calon.length}<p class="catat">Dikenali oleh <a href="https://plantnet.org/" target="_blank" rel="noreferrer">Pl@ntNet</a>, dan bisa saja keliru.</p>{/if}
          {:else}
            <p id="ljenis" style="margin-bottom:.6rem">Bunga ini belum bisa dikenali. Coba foto yang lebih dekat dan terang, atau pilih sendiri jenisnya.</p>
            <button type="button" class="btn alt" onclick={() => { memilih = true; }}>Pilih sendiri</button>
          {/if}
        </div>
      {/if}
      {#if !P.hasil}
        <div class="minta">
          <button type="button" class="btn alt" aria-disabled={P.kenal === 'cari'} aria-describedby="kirim" onclick={kenali}>{P.kenal === 'cari' ? 'Mengenali…' : 'Kenali bunga ini'}</button>
          {#if !P.calon}<button type="button" class="btn alt" onclick={() => { memilih = true; }}>Pilih sendiri</button>{/if}
          <p class="catat" id="kirim" role="status">{P.kenal === 'cari' ? 'Biasanya beberapa detik, kadang sampai setengah menit.' : 'Fotonya dikirim ke Pl@ntNet untuk dikenali, dan tidak disimpan.'}</p>
          <p class="salah" role="alert">{P.kenal === 'cari' ? '' : P.kenal}</p>
        </div>
      {/if}
      <form novalidate class="kolom" onsubmit={tanam}>
        <div>
          <label class="label" for="nama">Nama bunga</label>
          <div class="namafoto"><input class="teks" id="nama" maxlength="32" autocomplete="off" aria-describedby="nsalah" bind:value={P.name} bind:this={nama} oninput={() => { salah = ''; }}><button class="btn">Tanam di kebunku</button></div>
          <p class="salah" id="nsalah">{salah}</p>
        </div>
      </form>
      <h2 class="sesuai">Sesuaikan bentuk (opsional)</h2>
      <fieldset>
        <legend>Bentuk yang paling mirip</legend>
        <div class="bentuk">{#each P.milik ? [[P.milik, 'Bentuk jenis ini'], ...FORMS] : FORMS as [g, l] (g)}<button type="button" aria-label={l} title={l} aria-pressed={g === P.dasar} onclick={() => P.bentuk(g)}><Sprite {g} mode="head" w={132} /></button>{/each}</div>
      </fieldset>
      <div>
        <span class="label" id="lk">Jumlah kelopak</span>
        <div class="langkah" role="group" aria-labelledby="lk"><button type="button" aria-label="Kurangi kelopak" onclick={() => setN(P.n - 1)}>−</button><output>{P.n}</output><button type="button" aria-label="Tambah kelopak" onclick={() => setN(P.n + 1)}>+</button></div>
      </div>
    {/if}
  </div>{/if}
</div>

{#if memilih}<PilihJenis petal={P.an.petal} onpilih={pakai} onclose={() => { memilih = false; }} />{/if}
