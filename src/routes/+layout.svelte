<script>
  import '#lib/assets/style.css';
  import { onMount } from 'svelte';
  import { onNavigate } from '$app/navigation';
  import { navigating, page } from '$app/state';
  import { akun } from '#lib/state/account.svelte.js';
  import { bahasa, gantiBahasa, tr } from '#lib/i18n/language.svelte.js';
  import { pasangTekstur } from '#lib/ui/canvas.js';
  import { kebun } from '#lib/state/garden.svelte.js';
  import { luncur } from '#lib/ui/slide.js';
  import { beri } from '#lib/state/toast.svelte.js';
  import Curtain from '#lib/components/Curtain.svelte';
  import Toast from '#lib/components/Toast.svelte';

  let { children } = $props();
  $effect.pre(() => { document.body.dataset.view = page.url.pathname.slice(1) || 'depan'; });
  $effect.pre(() => { document.documentElement.lang = bahasa.kini; });
  pasangTekstur();
  onMount(() => { if (kebun.notice) beri(kebun.notice); return akun.mulai(); });

  const lewati = e => { e.preventDefault(); document.querySelector('#view, #masuk')?.focus(); };
  // Navigasi menandai tujuannya begitu diklik. Layar barunya menunggu satu bingkai, supaya pil sudah bergerak sebelum bunganya digambar.
  const tujuan = $derived((navigating.to?.url ?? page.url).pathname);
  onNavigate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r))));
  const kini = href => tujuan === href ? 'page' : undefined;
</script>

<a class="skip" href="#view" onclick={lewati}>{tr('Lewati ke isi', 'Skip to content')}</a>
<header class="top">
  <a class="brand" href="/"><img src="/logo.png" width="36" height="36" alt=""><span>Tandurasa</span></a>
  <nav class="nav" aria-label={tr('Utama', 'Main')} {@attach luncur(tujuan)}>
    <a href="/community" aria-current={kini('/community')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 19c4-4 7-4 10-1s6 2 10-2M7 15V8M17 14V6M4 7c1 2 5 2 6 0M14 5c1 2 5 2 6 0"/></svg><span>{tr('Taman', 'Community')}<i>{tr(' bersama', ' garden')}</i></span></a>
    <a href="/garden" aria-current={kini('/garden')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9M12 14c-5 0-7-3-7-7 5 0 7 3 7 7Zm0-3c0-4 2-7 7-7 0 4-2 7-7 7ZM4 21h16"/></svg><span>{tr('Kebunku', 'My garden')}</span></a>
    <a href="/crossbreed" aria-current={kini('/crossbreed')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4c0 8 14 8 14 16M19 4c0 8-14 8-14 16M8 7h8M8 17h8"/></svg><span>{tr('Silang', 'Cross')}<i>{tr('kan', 'breed')}</i></span></a>
    <a href="/bouquet" aria-current={kini('/bouquet')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10l6 11h4l6-11c-5 3-11 3-16 0ZM7 9a3 3 0 1 1 5-3 3 3 0 1 1 5 3"/></svg><span>{tr('Buket', 'Bouquet')}</span></a>
    <a href="/photo" class="cta" aria-current={kini('/photo')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/></svg><span>{tr('Foto', 'Snap')}<i>{tr(' bunga', ' a flower')}</i></span></a>
  </nav>
  <!-- Selalu menampilkan bahasa yang akan dipakai, dan dibacakan dalam bahasa itu. -->
  <button type="button" class="kecil bahasa" lang={tr('en', 'id')} title={tr('Read in English', 'Baca dalam bahasa Indonesia')} aria-label={tr('EN, read in English', 'ID, baca dalam bahasa Indonesia')} onclick={gantiBahasa}>{tr('EN', 'ID')}</button>
</header>
{@render children()}
<Curtain />
<Toast />
