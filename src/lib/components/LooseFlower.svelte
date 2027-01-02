<script>
  import { onDestroy } from 'svelte';
  import { tr } from '../i18n/language.svelte.js';
  import { sprite } from '../flowers/flower3d.js';
  import { sebut } from '../i18n/names.js';
  import Badge from './Badge.svelte';
  import Sprite from './Sprite.svelte';

  // Ketuk untuk menambah, atau seret (tetikus dan pena) ke atas buket.
  let { f, i, penuh, ontambah, onjatuh } = $props();
  let s = null, ghost = null, skip = false;
  onDestroy(() => ghost?.remove());

  function klik() { if (skip) { skip = false; return; } ontambah(); }
  function tekan(e) { skip = false; if (e.pointerType !== 'touch' && !e.button) { s = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); } }
  function geser(e) {
    if (!s) return;
    if (!ghost && Math.hypot(e.clientX - s[0], e.clientY - s[1]) > 8) { ghost = document.createElement('canvas'); ghost.width = ghost.height = 300; ghost.className = 'hantu'; ghost.getContext('2d').drawImage(sprite(f.g, 'head', 440, 440), 0, 0, 300, 300); document.body.append(ghost); }
    if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
  }
  function lepas(e) { s = null; if (!ghost) return; ghost.remove(); ghost = null; skip = true; setTimeout(() => { skip = false; }, 50); if (e.type === 'pointerup') onjatuh(e); }
</script>

<button type="button" class="lepas" style:--rot="{((i * 37) % 17) - 8}deg" aria-label={tr('Tambah ', 'Add ') + sebut(f.name) + tr(' ke buket', ' to the bouquet')} aria-disabled={penuh} onclick={klik} onpointerdown={tekan} onpointermove={geser} onpointerup={lepas} onpointercancel={lepas} ondragstart={e => e.preventDefault()}><Sprite g={f.g} mode="plant" w={260} h={390} /><span>{sebut(f.name)}</span><Badge {f} /></button>
