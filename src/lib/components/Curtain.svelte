<script>
  import { tick } from 'svelte';
  import { beforeNavigate, onNavigate } from '$app/navigation';
  import { tahan, tergambar } from '#lib/ui/canvas.js';
  import { tr } from '#lib/i18n/language.svelte.js';
  import { calm } from '#lib/ui/media.js';

  /* Setiap perpindahan dari atau ke halaman depan (tautan, tombol Back dan Forward, pintasan) terjadi di balik sepetak kebun:
     layar ditutup, halaman barunya dipasang dan digambar, baru dibuka lagi. Antar layar dalam tetap langsung. */
  const NAIK = 520, TUMBUH = 760, TURUN = 460, TEKS = {
    '/': ['Kembali ke halaman depan…', 'Back to the home page…'], '/community': ['Menyiapkan taman…', 'Getting the garden ready…'], '/garden': ['Menyiapkan kebunmu…', 'Getting your garden ready…'],
    lain: ['Menyiapkan halaman…', 'Getting the page ready…']
  };
  let aktif = $state(false), teks = $state(''), panel, gerak, tertutup = null, ke = 0;

  // Satu animasi yang diputar maju dan mundur, jadi navigasi baru di tengah jalan membalik arah dari posisi terakhirnya.
  function putar(laju) {
    gerak ??= panel.animate({ transform: ['translateY(calc(100% + 2rem))', 'none'] }, { duration: NAIK, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'both' });
    gerak.playbackRate = laju; gerak.play(); return gerak.finished;
  }
  async function tutup() { aktif = true; await tick(); await putar(1); }
  async function buka(id, tumbuh) {
    await Promise.all([tertutup, tumbuh]); await tergambar(); if (id !== ke) return;
    tertutup = null; tahan(TURUN); await putar(-NAIK / TURUN); if (id === ke) aktif = false;
  }

  beforeNavigate(n => {
    const lintas = n.from && n.to && (n.from.url.pathname === '/') !== (n.to.url.pathname === '/');
    if (n.willUnload || !(lintas || tertutup)) return;
    // Usap kembali sudah dianimasikan perambannya sendiri.
    if (!tertutup && (calm.matches || n.event?.hasUAVisualTransition)) return;
    const id = ++ke, tumbuh = new Promise(r => setTimeout(r, NAIK + TUMBUH - 180)), lanjut = () => { if (id === ke) buka(id, tumbuh); };
    teks = tr(...(TEKS[n.to.url.pathname] ?? TEKS.lain)); tertutup ??= tutup(); n.complete.then(lanjut, lanjut);
  });
  onNavigate(() => tertutup ?? undefined);
</script>

<!-- Selalu terpasang supaya gambarnya sudah siap saat dibutuhkan. -->
<div class={['tirai', { aktif }]} bind:this={panel}>
  <div class="tunas"><img src="/sprout.webp" width="320" height="480" alt=""></div>
  <p role="status">{aktif ? teks : ''}</p>
</div>
