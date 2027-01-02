<script>
  import { tick } from 'svelte';
  import { toast } from '../state/toast.svelte.js';

  let el = $state();
  // Popover supaya tampil di atas dialog modal. Dibuka ulang hanya kalau ada dialog yang menutupinya.
  function naikkan(t) {
    const n = toast.n;
    if (!t.matches(':popover-open')) t.showPopover();
    else if (n && document.querySelector('dialog[open]')) { t.hidePopover(); t.showPopover(); }
  }
  async function jalankan() {
    const fn = toast.fn; toast.on = false; fn(); await tick();
    const a = document.activeElement; if (!a || a === document.body || el.contains(a)) document.querySelector('#view')?.focus({ preventScroll: true });
  }
</script>

<div id="toast" popover="manual" role="status" aria-live="polite" class={{ on: toast.on }} bind:this={el} {@attach naikkan}>
  {#key toast.n}<span>{toast.msg}</span>{#if toast.fn}<button type="button" onclick={jalankan}>{toast.label}</button>{/if}{/key}
</div>
