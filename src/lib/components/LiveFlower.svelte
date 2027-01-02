<script>
  import { untrack } from 'svelte';
  import { tr } from '../i18n/language.svelte.js';
  import { hidupkan } from '../ui/canvas.js';

  // Bunga mekar ulang setiap kali `bentuk` berganti; perubahan lain langsung dipakai.
  let { g, label, gelap = false, bentuk = null } = $props();
  function pasang(c) {
    const m = hidupkan(c, untrack(() => g)); let lama = untrack(() => bentuk);
    $effect(() => { m.set(g, bentuk !== lama); lama = bentuk; });
    return m.stop;
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_interactive_element_to_noninteractive_role (gambar yang bisa diputar dengan tombol panah) -->
<canvas class={['hidup', { gelap }]} tabindex="0" role="img" aria-label={label + tr('. Geser atau pakai tombol panah untuk memutar.', '. Drag or use the arrow keys to rotate it.')} {@attach pasang}></canvas>
