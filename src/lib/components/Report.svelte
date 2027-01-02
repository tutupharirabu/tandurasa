<script module>
  let teks = $state(''); // bertahan kalau dialognya tertutup sebelum terkirim
</script>

<script>
  import { tick } from 'svelte';
  import { tr } from '../i18n/language.svelte.js';
  import { MAKS_LAPORAN } from '../domain/report.js';
  import Dialog from './Dialog.svelte';

  let { onclose } = $props();
  let sibuk = $state(false), salah = $state(''), url = $state(''), kotak = $state(), judul = $state();

  async function kirim(e) {
    e.preventDefault(); if (sibuk) return;
    if (!teks.trim()) { salah = tr('Tulis dulu masalahnya.', 'Describe the problem first.'); kotak.focus(); return; }
    sibuk = true; salah = '';
    try {
      const r = await fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ teks }) });
      if (r.ok) { url = (await r.json()).url; teks = ''; await tick(); judul.focus(); }
      else salah = r.status === 429 ? tr('Terlalu banyak laporan sekaligus. Tunggu satu menit, lalu coba lagi.', 'Too many reports at once. Wait a minute, then try again.') : GAGAL();
    } catch { salah = GAGAL(); }
    sibuk = false;
  }
  const GAGAL = () => tr('Laporanmu belum terkirim, tapi tulisannya masih ada di sini. Coba lagi nanti.', "Your report didn't go through, but what you wrote is still here. Try again later.");
</script>

<Dialog id="lapor" judul="l-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
    <div class="akun">
      {#if url}
        <h2 id="l-title" tabindex="-1" bind:this={judul}>{tr('Laporanmu terkirim', 'Your report was sent')}</h2>
        <p>{tr('Terima kasih sudah memberi tahu. Kalau ada jawaban, letaknya di halaman laporan itu, jadi simpan tautannya.', "Thanks for letting us know. If there's a reply, it'll be on that report's page, so keep the link.")}</p>
        <div class="aksi"><a class="btn" href={url} target="_blank" rel="noreferrer">{tr('Lihat laporan', 'View report')}</a><button type="button" class="btn alt" onclick={tutup}>{tr('Tutup', 'Close')}</button></div>
      {:else}
        <h2 id="l-title">{tr('Lapor masalah', 'Report a problem')}</h2>
        <p>{tr('Ceritakan apa yang terjadi, di halaman mana, dan kamu memakai HP atau laptop. Tidak perlu akun.', "Tell us what happened, which page you were on, and whether you're on a phone or a laptop. No account needed.")}</p>
        <form class="kolom" novalidate onsubmit={kirim}>
          <div><label class="label" for="masalah">{tr('Masalahnya', 'The problem')}</label><textarea class="teks" id="masalah" maxlength={MAKS_LAPORAN} aria-describedby="l-umum l-salah" bind:value={teks} bind:this={kotak} oninput={() => { salah = ''; }}></textarea></div>
          <p class="catat" id="l-umum">{tr('Laporanmu bisa dibaca semua orang di GitHub, jadi jangan cantumkan kode kebun atau data pribadi. Selengkapnya di', 'Your report will be public on GitHub for anyone to read, so leave out your garden code and any personal details. Details in')} <a href="/privacy" target="_blank">{tr('kebijakan privasi', 'the privacy policy')}</a>.</p>
          <div class="aksi"><button class="btn" aria-disabled={sibuk}>{sibuk ? tr('Mengirim…', 'Sending…') : tr('Kirim laporan', 'Send report')}</button></div>
        </form>
      {/if}
      <p class="salah" id="l-salah" role="alert">{salah}</p>
    </div>
  {/snippet}
</Dialog>
