<script>
  import { tingkat } from '../simpanan.js';
  let { f, awalan = '' } = $props();
</script>

<small class="lencana" data-tingkat={tingkat(f)}>{awalan}{tingkat(f)}</small>
