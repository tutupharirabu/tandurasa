<script>
  // children menerima fungsi tutup. Induk melepas komponen ini lewat onclose.
  let { id = undefined, judul, onclose, children } = $props();
  let d = $state();
  const tutup = () => d.close();
  function luar(e) {
    if (e.target !== d) return; const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tutup();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Escape sudah ditangani <dialog>) -->
<dialog {id} aria-labelledby={judul} bind:this={d} {@attach el => el.showModal()} onclick={luar} {onclose}>{@render children(tutup)}</dialog>
