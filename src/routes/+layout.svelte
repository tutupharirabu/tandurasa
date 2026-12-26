<script>
  import '#lib/style.css';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { HERO } from '#lib/bunga/data.js';
  import { sprite } from '#lib/bunga/flower3d.js';
  import { akun } from '#lib/akun.svelte.js';
  import { pasangTekstur } from '#lib/gambar.js';
  import { kebun } from '#lib/kebun.svelte.js';
  import { beri } from '#lib/toast.svelte.js';
  import Toast from '#lib/komponen/Toast.svelte';

  let { children } = $props();
  $effect.pre(() => { document.body.dataset.view = page.url.pathname.slice(1) || 'depan'; });
  pasangTekstur();
  onMount(() => { if (kebun.notice) beri(kebun.notice); return akun.mulai(); });

  const logo = c => { try { c.getContext('2d').drawImage(sprite(HERO, 'head', 72, 72), 0, 0); } catch { /* tanpa WebGL2 */ } };
  const lewati = e => { e.preventDefault(); document.querySelector('#view, #masuk')?.focus(); };
  const kini = href => page.url.pathname === href ? 'page' : undefined;
</script>

<a class="skip" href="#view" onclick={lewati}>Lewati ke isi</a>
<header class="top">
  <a class="brand" href="/"><canvas width="72" height="72" aria-hidden="true" {@attach logo}></canvas><span>Tandurasa</span></a>
  <nav class="nav" aria-label="Utama">
    <a href="/taman" aria-current={kini('/taman')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 19c4-4 7-4 10-1s6 2 10-2M7 15V8M17 14V6M4 7c1 2 5 2 6 0M14 5c1 2 5 2 6 0"/></svg><span>Taman<i>{' bersama'}</i></span></a>
    <a href="/kebun" aria-current={kini('/kebun')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9M12 14c-5 0-7-3-7-7 5 0 7 3 7 7Zm0-3c0-4 2-7 7-7 0 4-2 7-7 7ZM4 21h16"/></svg><span>Kebunku</span></a>
    <a href="/silang" aria-current={kini('/silang')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4c0 8 14 8 14 16M19 4c0 8-14 8-14 16M8 7h8M8 17h8"/></svg><span>Silang<i>kan</i></span></a>
    <a href="/buket" aria-current={kini('/buket')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10l6 11h4l6-11c-5 3-11 3-16 0ZM7 9a3 3 0 1 1 5-3 3 3 0 1 1 5 3"/></svg><span>Buket</span></a>
    <a href="/foto" class="cta" aria-current={kini('/foto')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/></svg><span>Foto<i>{' bunga'}</i></span></a>
  </nav>
</header>
{@render children()}
<Toast />
