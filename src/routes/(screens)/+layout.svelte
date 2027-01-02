<script>
  import { afterNavigate } from '$app/navigation';
  import { tr } from '#lib/i18n/language.svelte.js';
  import layu from '#lib/illustrations/wilted.js';
  import SaveFailed from '#lib/components/SaveFailed.svelte';
  import Illustration from '#lib/components/Illustration.svelte';

  let { children } = $props();
  let view, ulang;
  afterNavigate(({ type }) => {
    ulang?.(); ulang = null; // layar yang gagal tidak menahan layar berikutnya
    if (type !== 'enter') view.focus({ preventScroll: true });
  });
</script>

<SaveFailed />
<main id="view" tabindex="-1" bind:this={view}>
  <svelte:boundary onerror={(_, reset) => { ulang = reset; }}>
    {@render children()}
    {#snippet failed(e)}
      <div class="bergambar">
        <Illustration adegan={layu} />
        {#if e?.message === 'no-webgl2'}
          <div class="kosong"><h2>{tr('Bunga 3D tidak bisa ditampilkan', "3D flowers can't be shown here")}</h2><p>{tr('Peramban ini tidak mendukung WebGL2, atau akselerasi grafis sedang mati. Coba Chrome, Edge, Firefox, atau Safari versi baru.', "This browser doesn't support WebGL2, or graphics acceleration is turned off. Try a newer version of Chrome, Edge, Firefox, or Safari.")}</p></div>
        {:else}
          <div class="kosong"><h2>{tr('Halaman ini gagal dibuka', "This page didn't load")}</h2><p>{tr('Kebunmu tetap tersimpan. Muat ulang halaman, atau pindah ke Taman bersama.', "Your garden is still saved. Reload the page or head to the Community garden.")}</p><div class="aksi"><button type="button" class="btn" onclick={() => location.reload()}>{tr('Muat ulang', 'Reload')}</button><a class="btn alt" href="/community">{tr('Ke Taman bersama', 'Go to the Community garden')}</a></div></div>
        {/if}
      </div>
    {/snippet}
  </svelte:boundary>
</main>
