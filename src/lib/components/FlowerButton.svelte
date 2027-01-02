<script>
  import { lukis, tumbuhkan } from '../ui/canvas.js';
  import { kebun } from '../state/garden.svelte.js';
  import { calm } from '../ui/media.js';
  import { sebut } from '../i18n/names.js';
  import Badge from './Badge.svelte';

  let { f, i, tumbuh = false, onclick } = $props();
  function gambar(c) {
    if (tumbuh && kebun.tunas === f.id) {
      kebun.tunas = null; c.parentNode.scrollIntoView({ block: 'center' });
      if (!calm.matches) return tumbuhkan(c, f.g);
    }
    lukis(f.g, 'plant')(c);
  }
</script>

<button type="button" class="bunga" style:--i={i} {onclick}><canvas width="320" height="480" aria-hidden="true" {@attach gambar}></canvas><b>{sebut(f.name)}</b><Badge {f} /></button>
