<script>
  import { lukis } from '../ui/canvas.js';
  let { g, mode, w, h = w } = $props();
</script>

<canvas width={w} height={h} aria-hidden="true" {@attach lukis(g, mode)}></canvas>
