<script>
  import { tingkat } from '../domain/storage.js';
  import { namaTingkat } from '../i18n/names.js';
  let { f, awalan = '' } = $props();
</script>

<small class="lencana" data-tingkat={tingkat(f)}>{awalan}{namaTingkat(tingkat(f))}</small>
