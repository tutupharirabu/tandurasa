<script module>
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { tahan, tergambar } from '#lib/gambar.js';
  import { calm } from '#lib/media.js';

  const NAIK = 520, TUMBUH = 760, TURUN = 460, GESER = 'cubic-bezier(.77,0,.175,1)', TERTUTUP = 'none', BAWAH = 'translateY(calc(100% + 2rem))';
  const T = $state({ aktif: false, teks: '' });
  let panel;

  /** Pindah halaman di balik sepetak kebun: menutup layar, menunggu halaman barunya selesai digambar, baru membuka. */
  export async function lewatTirai(url, teks) {
    if (T.aktif) return; if (calm.matches) { goto(url); return; }
    T.teks = teks; T.aktif = true; await tick();
    try {
      await panel.animate({ transform: [BAWAH, TERTUTUP] }, { duration: NAIK, easing: GESER }).finished;
      const tumbuh = new Promise(r => setTimeout(r, TUMBUH - 180)); // bunganya mulai tumbuh sebelum petaknya berhenti
      await goto(url); await Promise.all([tergambar(), tumbuh]); tahan(TURUN);
      await panel.animate({ transform: [TERTUTUP, BAWAH] }, { duration: TURUN, easing: GESER }).finished;
    } finally { T.aktif = false; }
  }
</script>

<!-- Selalu terpasang supaya gambarnya sudah siap saat dibutuhkan. -->
<div class={['tirai', T.aktif && 'aktif']} bind:this={panel}>
  <div class="tunas"><img src="/tunas.webp" width="320" height="480" alt=""></div>
  <p role="status">{T.aktif ? T.teks : ''}</p>
</div>
