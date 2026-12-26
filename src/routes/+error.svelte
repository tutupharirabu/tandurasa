<script>
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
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

<svelte:head><title>{hilang ? 'Halaman tidak ditemukan' : 'Halaman gagal dibuka'} | Tandurasa</title></svelte:head>

<main id="view" tabindex="-1" bind:this={view}>
  {#if hilang}
    <div class="bergambar">
      <Ilustrasi adegan={lubang} />
      <div class="kepala"><div><h1>Tidak ada yang tumbuh di sini</h1><p>Alamat ini tidak ada di Tandurasa. Mungkin salah ketik, atau tautannya sudah berubah.</p><div class="aksi"><a class="btn" href="/taman">Ke Taman bersama</a><a class="btn alt" href="/kebun">Ke Kebunku</a></div></div></div>
    </div>
  {:else}
    <div class="bergambar">
      <Ilustrasi adegan={layu} />
      <div class="kosong"><h1>Halaman ini gagal dibuka</h1><p>Kebunmu tetap tersimpan. Muat ulang halaman, atau pindah ke Taman bersama.</p><div class="aksi"><button type="button" class="btn" onclick={() => location.reload()}>Muat ulang</button><a class="btn alt" href="/taman">Ke Taman bersama</a></div></div>
    </div>
  {/if}
</main>
