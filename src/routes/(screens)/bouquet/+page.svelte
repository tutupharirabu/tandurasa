<script>
  import { tick } from 'svelte';
  import { tr } from '#lib/i18n/language.svelte.js';
  import * as B from '#lib/flowers/bouquet.js';
  import adeganBuket from '#lib/illustrations/bouquet.js';
  import { kebun, rangkaian as R } from '#lib/state/garden.svelte.js';
  import { calm, narrow } from '#lib/ui/media.js';
  import { sebut } from '#lib/i18n/names.js';
  import { MAX } from '#lib/domain/storage.js';
  import Illustration from '#lib/components/Illustration.svelte';
  import Badge from '#lib/components/Badge.svelte';
  import Card from '#lib/components/Card.svelte';
  import LooseFlower from '#lib/components/LooseFlower.svelte';
  import Almanac from '#lib/components/Almanac.svelte';
  import Sprite from '#lib/components/Sprite.svelte';
  import Confirm from '#lib/components/Confirm.svelte';

  const ALAT = [
    ['kecil', ['Kecilkan', 'Shrink'], '<path d="M5 12h14"/>'], ['besar', ['Besarkan', 'Enlarge'], '<path d="M5 12h14M12 5v14"/>'], ['putar', ['Putar', 'Rotate'], '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>'],
    ['depan', ['Pindahkan ke lapisan depan', 'Bring to front'], null, ['Depan', 'Front']], ['belakang', ['Pindahkan ke lapisan belakang', 'Send to back'], null, ['Belakang', 'Back']], ['buang', ['Buang dari buket', 'Remove from bouquet'], '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>']
  ];
  const SWATCH = [['paper', ['Kertas', 'Paper'], B.PAPERS], ['tissue', ['Tisu', 'Tissue'], B.TISSUES]];

  let pentas = $state(), undo = $state(), redo = $state(), dalam = $state(), daftar = $state();
  let drag = $state.raw(null), grab = $state(false), terbuka = $state(false), memilih = $state(false), bertanya = $state(false), selesai = $state(false);
  const st = $derived(kebun.bouquet), F = $derived(kebun.flowers), n = $derived(st.items.length), pilihan = $derived(st.items[R.sel]);
  const half = $derived(narrow.current ? F.length : Math.ceil(F.length / 2));
  $effect(() => { if (!n) terbuka = false; });

  function kanvas(c) {
    const ctx = c.getContext('2d'); let raf = 0;
    // Bunga meluncur dari tempat terakhirnya ke tempat barunya. Bunga yang sama bisa dipakai berkali-kali, jadi dipasangkan berurutan.
    let kini = st.items;
    $effect(() => {
      const s = st, k = R.sel, sisa = [...kini], dari = s.items.map(i => { const j = sisa.findIndex(x => x.fid === i.fid); return j < 0 ? { ...i, s: i.s * .6 } : sisa.splice(j, 1)[0]; }), t0 = performance.now(), durasi = drag || calm.matches ? 0 : 320;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(function gambar() {
        const t = durasi ? Math.min(1, (performance.now() - t0) / durasi) : 1, e = 1 - (1 - t) ** 3, m = (a, b) => a + (b - a) * e;
        kini = t < 1 ? s.items.map((i, j) => ({ ...i, x: m(dari[j].x, i.x), y: m(dari[j].y, i.y), s: m(dari[j].s, i.s), r: m(dari[j].r, i.r) })) : s.items;
        B.draw(ctx, { ...s, items: kini }, k); if (t < 1) raf = requestAnimationFrame(gambar);
      });
    });
    // Di layar sentuh, menggeser area kosong tetap menggulung halaman; hanya bunga yang menahan gulungan.
    const tahan = e => { const p = e.touches.length === 1 && xy(e.touches[0]); if (p && B.hit(kebun.bouquet, p[0], p[1]) >= 0) e.preventDefault(); };
    c.addEventListener('touchstart', tahan, { passive: false });
    return () => { cancelAnimationFrame(raf); c.removeEventListener('touchstart', tahan); };
  }
  const xy = e => { const r = pentas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * B.W, (e.clientY - r.top) / r.height * B.H]; };
  const ganti = isi => R.ubah({ items: st.items.with(R.sel, { ...pilihan, ...isi, m: true }) });

  function aksi(a) {
    const i = pilihan; if (!i) return;
    if (a === 'buang') { R.buang(R.sel); pentas.focus(); return; }
    R.catat();
    if (a === 'kecil') ganti({ s: Math.max(.6, i.s - .12) });
    if (a === 'besar') ganti({ s: Math.min(1.7, i.s + .12) });
    if (a === 'putar') ganti({ r: i.r + Math.PI / 8 });
    if (a === 'depan' || a === 'belakang') { const sisa = st.items.toSpliced(R.sel, 1), depan = a === 'depan'; const p = { ...i, m: true }; R.ubah({ items: depan ? [...sisa, p] : [p, ...sisa] }); R.sel = depan ? sisa.length : 0; }
  }

  function tekan(e) {
    const p = xy(e), k = B.hit(st, p[0], p[1]); R.sel = k; if (k < 0) return;
    const i = st.items[k]; drag = { dx: i.x - p[0], dy: i.y - p[1], moved: false }; pentas.setPointerCapture(e.pointerId);
  }
  function geser(e) {
    const p = xy(e); if (!drag) { grab = B.hit(st, p[0], p[1]) >= 0; return; }
    const i = pilihan, x = p[0] + drag.dx, y = p[1] + drag.dy; if (!i || !drag.moved && Math.hypot(x - i.x, y - i.y) < 6) return;
    if (!drag.moved) { R.catat(); drag = { ...drag, moved: true }; }
    kebun.bouquet = { ...st, items: st.items.with(R.sel, B.clamp({ ...i, x, y, m: true })) }; // disimpan saat dilepas
  }
  function lepas() { if (!drag) return; if (drag.moved) kebun.simpan(); drag = null; }
  function tombol(e) {
    const i = pilihan, m = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (!i) return;
    if (m) { e.preventDefault(); R.catat(); const { x, y } = B.clamp({ x: i.x + m[0], y: i.y + m[1] }); ganti({ x, y }); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); aksi('buang'); } else if (e.key === 'Escape') R.sel = -1;
  }
  function jatuh(f, e) { const [x, y] = xy(e); if (x > 0 && x < B.W && y > 0 && y < B.H) R.tambah(f, { x, y }); }

  async function mundur() { R.urungkan(); await tick(); [undo, redo, pentas].find(b => b && !b.disabled)?.focus(); }
  async function maju() { R.ulangi(); await tick(); [redo, undo, pentas].find(b => b && !b.disabled)?.focus(); }
  // Mengacak siapa di mana. Hasilnya tetap tertata, termasuk yang tadinya diatur sendiri.
  function acak() { R.catat(); R.ubah({ items: B.tata(st.items.map(({ m, ...i }) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])) }); R.sel = -1; }
  async function buangDariDaftar(k) { R.buang(k); await tick(); (daftar?.querySelector('[data-bu]') ?? pentas).focus(); }
</script>

<svelte:head><title>{tr('Buket | Tandurasa', 'Bouquet | Tandurasa')}</title></svelte:head>

{#snippet sisi(list, mulai)}{#each list as f, i (f.id)}<LooseFlower {f} i={i + mulai} penuh={n >= MAX} ontambah={() => R.tambah(f)} onjatuh={e => jatuh(f, e)} />{/each}{/snippet}

{#if !F.length && !n}
  <div class="bergambar">
    <div class="kepala"><div><h1>{tr('Rangkai buket', 'Arrange a bouquet')}</h1></div></div>
    <Illustration adegan={adeganBuket} />
    <div class="kosong"><h2>{tr('Belum ada bunga untuk dirangkai', 'No flowers to arrange yet')}</h2><p>{tr('Buket memakai bunga yang tumbuh di kebunmu.', 'A bouquet uses flowers growing in your garden.')}</p><div class="aksi"><button type="button" class="btn terang" onclick={() => { memilih = true; }}>{tr('Tanam dari almanak', 'Plant from the almanac')}</button><a class="btn alt" href="/photo">{tr('Tanam dari foto', 'Plant from a photo')}</a></div></div>
  </div>
{:else}
  <!-- svelte-ignore a11y_no_static_element_interactions (hanya menutup daftar) -->
  <div class="rangkai" onkeydown={e => { if (e.key === 'Escape' && terbuka) { e.preventDefault(); terbuka = false; dalam.focus(); } }} onpointerdown={e => { if (terbuka && !daftar.contains(e.target) && !dalam.contains(e.target)) terbuka = false; }}>
    <div class="kepala alat">
      <div><h1>{tr('Rangkai buket', 'Arrange a bouquet')}</h1><p>{tr('Ketuk bunga untuk menambah. Seret di buket untuk menggeser, ketuk satu bunga untuk mengaturnya.', 'Tap a flower to add it. Drag inside the bouquet to move flowers, then tap one to adjust it.')}</p></div>
      <div>
        <div class="perkakas">
          <button type="button" class="btn alt ringkas" aria-label={tr('Urungkan', 'Undo')} bind:this={undo} disabled={!R.past.length} onclick={mundur}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a5.5 5.5 0 0 1 0 11h-3"/></svg><span>{tr('Urungkan', 'Undo')}</span></button>
          <button type="button" class="btn alt ringkas" aria-label={tr('Ulangi', 'Redo')} bind:this={redo} disabled={!R.next.length} onclick={maju}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 14l5-5-5-5M20 9H10a5.5 5.5 0 0 0 0 11h3"/></svg><span>{tr('Ulangi', 'Redo')}</span></button>
          <button type="button" class="btn alt ringkas" aria-label={tr('Acak susunan', 'Shuffle')} disabled={n < 2} onclick={acak}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l9 10h5M3 17h4l3-3.3M13 10.3 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/></svg><span>{tr('Acak susunan', 'Shuffle')}</span></button>
          <button type="button" class="btn alt ringkas" aria-label={tr('Mulai lagi', 'Start over')} disabled={!n} onclick={() => { bertanya = true; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg><span>{tr('Mulai lagi', 'Start over')}</span></button>
        </div>
        <button type="button" class="btn alt ringkas" aria-label={tr(`Dalam buket ${n}/${MAX}`, `In bouquet ${n}/${MAX}`)} bind:this={dalam} disabled={!n} aria-expanded={terbuka} onclick={() => { terbuka = !terbuka; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg><span>{tr('Dalam buket', 'In bouquet')}</span>{n}/{MAX}</button>
      </div>
    </div>
    {#if terbuka}
      <div class="daftar" bind:this={daftar}>
        <ol>{#each st.items as i, k (i)}<li><Sprite g={i.g} mode="head" w={96} /><span>{sebut(i.name)}{#if kebun.cari(i.fid)}<Badge f={kebun.cari(i.fid)} />{/if}</span><button type="button" class="kecil" aria-label={tr(`Pilih ${sebut(i.name)}`, `Select ${sebut(i.name)}`)} onclick={() => { R.sel = k; terbuka = false; pentas.focus(); }}>{tr('Pilih', 'Select')}</button><button type="button" class="kecil" data-bu aria-label={tr(`Buang ${sebut(i.name)}`, `Remove ${sebut(i.name)}`)} onclick={() => buangDariDaftar(k)}>{tr('Buang', 'Remove')}</button></li>{/each}</ol>
      </div>
    {/if}
    <div class="sisi kiri">
      {#if F.length}{@render sisi(F.slice(0, half), 0)}{:else}<div class="ajak"><p>{tr('Kebunmu kosong. Buket ini tetap bisa diatur, tapi butuh bunga baru untuk ditambah.', "Your garden is empty. You can still adjust this bouquet, but you'll need new flowers to add.")}</p><button type="button" class="btn terang" onclick={() => { memilih = true; }}>{tr('Tanam dari almanak', 'Plant from the almanac')}</button></div>{/if}
    </div>
    <div class="pentas">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions, a11y_no_interactive_element_to_noninteractive_role (bisa diatur penuh dengan papan ketik) -->
      <canvas width={B.W} height={B.H} tabindex="0" role="img" bind:this={pentas} style:cursor={drag?.moved ? 'grabbing' : grab ? 'grab' : ''}
        aria-label={n ? tr(`Buket berisi ${n} bunga${pilihan ? `. Terpilih: ${sebut(pilihan.name)}. Panah untuk menggeser, Delete untuk membuang.` : '.'}`, `${n} ${n === 1 ? 'flower' : 'flowers'} in the bouquet${pilihan ? `. Selected: ${sebut(pilihan.name)}. Arrow keys move it, Delete removes it.` : '.'}`) : tr('Bungkus buket masih kosong.', 'Your bouquet is empty.')}
        onpointerdown={tekan} onpointermove={geser} onpointerup={lepas} onpointercancel={lepas} onkeydown={tombol} {@attach kanvas}></canvas>
      <div class="setir" role="toolbar" aria-label={tr('Atur bunga terpilih', 'Adjust the selected flower')} hidden={!pilihan || drag?.moved}>
        {#each ALAT as [a, l, ikon, teks] (a)}
          <button type="button" class="kecil" title={tr(...l)} aria-label={teks ? undefined : tr(...l)} onclick={() => aksi(a)}>{#if ikon}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html ikon}</svg>{:else}{tr(...teks)}{/if}</button>
        {/each}
      </div>
    </div>
    <div class="sisi kanan">{@render sisi(F.slice(half), half)}</div>
    <div class="bawah">
      <div class="pilihwarna">{#each SWATCH as [k, l, L] (k)}
        <fieldset class="swatch"><legend>{tr(...l)}</legend>{#each L as [nama, w], i (w)}<button type="button" style:--w={w} aria-label={tr(`${l[0]} ${nama[0].toLowerCase()}`, `${l[1]}: ${nama[1].toLowerCase()}`)} title={tr(...nama)} aria-pressed={st[k] === i} onclick={() => { R.catat(); R.ubah({ [k]: i }); }}></button>{/each}</fieldset>
      {/each}</div>
      <button type="button" class="btn terang big" disabled={!n} onclick={() => { selesai = true; }}>{tr('Tulis kartu dan selesai', 'Write the card and finish')}</button>
    </div>
  </div>
{/if}

{#if memilih}<Almanac onclose={() => { memilih = false; }} />{/if}
{#if bertanya}<Confirm judul={tr('Mulai buket baru?', 'Start a new bouquet?')} teks={tr('Semua bunga dan tulisan kartunya dikosongkan. Tombol Urungkan bisa mengembalikannya.', 'This clears the flowers and the card message. Undo can bring them back.')} ya={tr('Mulai lagi', 'Start over')} onya={() => R.mulaiLagi()} onclose={() => { bertanya = false; }} />{/if}
{#if selesai}<Card onclose={() => { selesai = false; }} />{/if}
