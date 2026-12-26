<script>
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { tr } from '#lib/bahasa.svelte.js';
  import layu from '#lib/ilustrasi/layu.js';
  import lubang from '#lib/ilustrasi/lubang.js';
  import Ilustrasi from '#lib/komponen/Ilustrasi.svelte';

  let view;
  const hilang = $derived(page.status === 404);
  // sama seperti grup (layar): sesudah pindah halaman, fokus mendarat di isinya
  afterNavigate(({ type }) => { if (type !== 'enter') view.focus({ preventScroll: true }); });
  // Alamat yang salah tidak punya warna layar sendiri, dan "/depan" akan menyembunyikan navigasi.
  $effect(() => { page.url.pathname; document.body.dataset.view = 'galat'; });
</script>

<svelte:head><title>{hilang ? tr('Halaman tidak ditemukan', 'Page not found') : tr('Halaman gagal dibuka', "This page didn't load")} | Tandurasa</title></svelte:head>

<main id="view" tabindex="-1" bind:this={view}>
  {#if hilang}
    <div class="bergambar">
      <Ilustrasi adegan={lubang} />
      <div class="kepala"><div><h1>{tr('Tidak ada yang tumbuh di sini', 'Nothing grows here')}</h1><p>{tr('Alamat ini tidak ada di Tandurasa. Mungkin salah ketik, atau tautannya sudah berubah.', "This address doesn't exist on Tandurasa. It might be a typo, or the link has changed.")}</p><div class="aksi"><a class="btn" href="/taman">{tr('Ke Taman bersama', 'Go to the Community garden')}</a><a class="btn alt" href="/kebun">{tr('Ke Kebunku', 'Go to My garden')}</a></div></div></div>
    </div>
  {:else}
    <div class="bergambar">
      <Ilustrasi adegan={layu} />
      <div class="kosong"><h1>{tr('Halaman ini gagal dibuka', "This page didn't load")}</h1><p>{tr('Kebunmu tetap tersimpan. Muat ulang halaman, atau pindah ke Taman bersama.', "Your garden is still saved. Reload the page or head to the Community garden.")}</p><div class="aksi"><button type="button" class="btn" onclick={() => location.reload()}>{tr('Muat ulang', 'Reload')}</button><a class="btn alt" href="/taman">{tr('Ke Taman bersama', 'Go to the Community garden')}</a></div></div>
    </div>
  {/if}
</main>
