<script>
  import { lukis, tumbuhkan } from '../gambar.js';
  import { kebun } from '../kebun.svelte.js';
  import { calm } from '../media.js';
  import { sebut } from '../nama.js';
  import Lencana from './Lencana.svelte';

  let { f, i, tumbuh = false, onclick } = $props();
  function gambar(c) {
    if (tumbuh && kebun.tunas === f.id) {
      kebun.tunas = null; c.parentNode.scrollIntoView({ block: 'center' });
      if (!calm.matches) return tumbuhkan(c, f.g);
    }
    lukis(f.g, 'plant')(c);
  }
</script>

<button type="button" class="bunga" style:--i={i} {onclick}><canvas width="320" height="480" aria-hidden="true" {@attach gambar}></canvas><b>{sebut(f.name)}</b><Lencana {f} /></button>
