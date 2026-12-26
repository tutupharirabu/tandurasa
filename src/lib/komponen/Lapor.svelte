<script module>
  let teks = $state(''); // bertahan kalau dialognya tertutup sebelum terkirim
</script>

<script>
  import { tick } from 'svelte';
  import { MAKS_LAPORAN } from '../lapor.js';
  import Dialog from './Dialog.svelte';

  let { onclose } = $props();
  let sibuk = $state(false), salah = $state(''), url = $state(''), kotak = $state(), judul = $state();

  async function kirim(e) {
    e.preventDefault(); if (sibuk) return;
    if (!teks.trim()) { salah = 'Tulis dulu masalahnya.'; kotak.focus(); return; }
    sibuk = true; salah = '';
    try {
      const r = await fetch('/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ teks }) });
      if (r.ok) { url = (await r.json()).url; teks = ''; await tick(); judul.focus(); }
      else salah = r.status === 429 ? 'Terlalu banyak laporan sekaligus. Tunggu satu menit, lalu coba lagi.' : GAGAL;
    } catch { salah = GAGAL; }
    sibuk = false;
  }
  const GAGAL = 'Laporanmu belum terkirim, tapi tulisannya masih ada di sini. Coba lagi nanti.';
</script>

<Dialog id="lapor" judul="l-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
    <div class="akun">
      {#if url}
        <h2 id="l-title" tabindex="-1" bind:this={judul}>Laporanmu terkirim</h2>
        <p>Terima kasih sudah memberi tahu. Kalau ada jawaban, letaknya di halaman laporan itu, jadi simpan tautannya.</p>
        <div class="aksi"><a class="btn" href={url} target="_blank" rel="noreferrer">Lihat laporan</a><button type="button" class="btn alt" onclick={tutup}>Tutup</button></div>
      {:else}
        <h2 id="l-title">Lapor masalah</h2>
        <p>Ceritakan apa yang terjadi, di halaman mana, dan kamu memakai HP atau laptop. Tidak perlu akun.</p>
        <form class="kolom" novalidate onsubmit={kirim}>
          <div><label class="label" for="masalah">Masalahnya</label><textarea class="teks" id="masalah" maxlength={MAKS_LAPORAN} aria-describedby="l-umum l-salah" bind:value={teks} bind:this={kotak} oninput={() => { salah = ''; }}></textarea></div>
          <p class="catat" id="l-umum">Laporanmu bisa dibaca semua orang di GitHub, jadi jangan cantumkan kode kebun atau data pribadi. Selengkapnya di <a href="/privasi" target="_blank">kebijakan privasi</a>.</p>
          <div class="aksi"><button class="btn" aria-disabled={sibuk}>{sibuk ? 'Mengirim…' : 'Kirim laporan'}</button></div>
        </form>
      {/if}
      <p class="salah" id="l-salah" role="alert">{salah}</p>
    </div>
  {/snippet}
</Dialog>
