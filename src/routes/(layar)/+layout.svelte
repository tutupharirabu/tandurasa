<script>
  import { afterNavigate } from '$app/navigation';
  import layu from '#lib/ilustrasi/layu.js';
  import Gagal from '#lib/komponen/Gagal.svelte';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';

  let { children } = $props();
  let view, ulang;
  afterNavigate(({ type }) => {
    ulang?.(); ulang = null; // layar yang gagal tidak menahan layar berikutnya
    if (type !== 'enter') view.focus({ preventScroll: true });
  });
</script>

<Gagal />
<main id="view" tabindex="-1" bind:this={view}>
  <svelte:boundary onerror={(_, reset) => { ulang = reset; }}>
    {@render children()}
    {#snippet failed(e)}
      <div class="bergambar">
        <Ilustrasi adegan={layu} />
        {#if e?.message === 'no-webgl2'}
          <div class="kosong"><h2>Bunga 3D tidak bisa ditampilkan</h2><p>Peramban ini tidak mendukung WebGL2, atau akselerasi grafis sedang mati. Coba Chrome, Edge, Firefox, atau Safari versi baru.</p></div>
        {:else}
          <div class="kosong"><h2>Halaman ini gagal dibuka</h2><p>Kebunmu tetap tersimpan. Muat ulang halaman, atau pindah ke Taman bersama.</p><div class="aksi"><button type="button" class="btn" onclick={() => location.reload()}>Muat ulang</button><a class="btn alt" href="/taman">Ke Taman bersama</a></div></div>
        {/if}
      </div>
    {/snippet}
  </svelte:boundary>
</main>
