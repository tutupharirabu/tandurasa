<script>
  import { akun } from '../state/account.svelte.js';
  import { tr } from '../i18n/language.svelte.js';
  import { kebun } from '../state/garden.svelte.js';

  // onbuka menerima 'simpan' atau 'masuk'. Induknya yang memasang Akun, supaya dialognya tidak ikut hilang begitu kodenya jadi.
  // singkat: tanpa "Punya kode kebun?", karena dialognya juga menawarkan itu.
  let { onbuka, singkat = false } = $props();
</script>

<!-- Catatan sinkron ikut dilihat, supaya yang sudah punya kode tidak diingatkan saat tanpa jaringan atau sesinya habis. -->
{#if !akun.kode && !kebun.sinkron}
  <div class="ingat">
    <p>{tr('Dengan kode kebun, bunga dan almanakmu bisa dibuka di HP atau peramban mana pun.', 'With a garden code, you can open your flowers and almanac on any phone or browser.')}</p>
    <div class="simpanan"><button type="button" class="link" onclick={() => onbuka('simpan')}>{tr('Simpan permanen', 'Save for good')}</button>{#if !singkat}<button type="button" class="link" onclick={() => onbuka('masuk')}>{tr('Punya kode kebun?', 'Have a garden code?')}</button>{/if}</div>
  </div>
{/if}
