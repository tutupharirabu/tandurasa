<script>
  import { tingkat } from '../simpanan.js';
  import { namaTingkat } from '../nama.js';
  let { f, awalan = '' } = $props();
</script>

<small class="lencana" data-tingkat={tingkat(f)}>{awalan}{namaTingkat(tingkat(f))}</small>
