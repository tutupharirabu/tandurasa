/* Penghubung mesin bunga 3D dengan elemen canvas: gambar diam, bunga tumbuh, dan model yang bisa diputar. */
import { render, sprite, rng } from '../flowers/flower3d.js';
import { tr } from '../i18n/language.svelte.js';
import { calm } from './media.js';
import { beri } from '../state/toast.svelte.js';

/* ---------- gambar diam, dicicil supaya tidak menahan bingkai ---------- */
// `depan` berisi yang sedang terlihat. Selama ditahan (halaman sedang berganti), hanya itu yang digambar, sedikit demi sedikit.
let queue = [], depan = [], draining = false, ditahan = 0;
export const tahan = ms => { ditahan = performance.now() + ms; };
const mata = new IntersectionObserver(e => { const c = new Set(e.filter(x => x.isIntersecting).map(x => x.target)); if (!c.size) return; depan.push(...queue.filter(q => c.has(q[0]))); queue = queue.filter(q => !c.has(q[0])); });
function drain() {
  const t = performance.now(), sibuk = t < ditahan;
  try {
    do {
      const q = depan.shift() ?? (sibuk ? null : queue.shift()); if (!q) break;
      const [c, g, mode] = q; mata.unobserve(c); if (!c.isConnected) continue;
      const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(sprite(g, mode, c.width, c.height), 0, 0);
    } while (performance.now() - t < (sibuk ? 5 : 14));
  } catch (e) { queue = []; depan = []; draining = false; throw e; }
  requestAnimationFrame(() => { if (queue.length || depan.length) drain(); else draining = false; });
}
// Gambar pertama dikerjakan langsung, jadi "no-webgl2" sampai ke <svelte:boundary>.
export const lukis = (g, mode) => c => { (draining ? queue : depan).push([c, g, mode]); mata.observe(c); if (!draining) { draining = true; drain(); } };
/** Selesai saat semua bunga yang terlihat sudah tergambar. */
export async function tergambar() {
  const bingkai = () => new Promise(r => requestAnimationFrame(r)), batas = performance.now() + 3000;
  await bingkai(); await bingkai(); while (depan.length && performance.now() < batas) await bingkai(); await bingkai();
}

export function tumbuhkan(c, g) {
  const t0 = performance.now(); let raf;
  (function go(now) {
    const t = Math.min(1, Math.max(0, (now - t0) / 1700)), e = 1 - Math.pow(1 - Math.min(1, t / .6), 3), o = Math.max(0, (t - .4) / .6);
    render(c, g, { mode: 'plant', live: t < 1, grow: Math.max(.02, e), open: 1 - Math.pow(1 - o, 3) }); if (t < 1) raf = requestAnimationFrame(go);
  })(t0);
  return () => cancelAnimationFrame(raf);
}

/* ---------- model 3D yang bisa diputar ---------- */
export function hidupkan(c, g) {
  const o = { g, yaw: 0, pitch: .42, v: 0, touched: false, open: calm.matches ? 1 : .15, down: null, t0: performance.now(), dirty: true };
  let raf, prev = o.t0, bad = 0, wait = 0;
  const size = () => { const d = Math.max(1.6, Math.min(devicePixelRatio || 1, 2)), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; o.dirty = true; } return w && h; };
  const tick = now => {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (now < wait || !size() || document.hidden) return;
    if (!o.down && !calm.matches) { if (!o.touched) o.yaw = Math.sin((now - o.t0) / 1900) * .6; else { o.yaw += o.v * dt; o.v *= Math.exp(-dt * 1.8); } o.dirty = true; }
    if (o.open < 1) { o.open = Math.min(1, o.open + dt / .9); o.dirty = true; }
    if (o.dirty) try { o.dirty = false; render(c, o.g, { mode: 'live', live: true, yaw: o.yaw, pitch: o.pitch, open: 1 - Math.pow(1 - o.open, 3), time: calm.matches ? 0 : (now - o.t0) / 1000, sway: calm.matches ? 0 : .05 }); bad = 0; }
    catch { o.dirty = true; wait = now + 700; if (++bad > 6) { cancelAnimationFrame(raf); beri(tr('Model 3D berhenti karena kartu grafis sedang sibuk. Muat ulang halaman untuk mencoba lagi.', 'The 3D model stopped because the graphics card is busy. Reload the page to try again.')); } }
  };
  c.onpointerdown = e => { o.touched = true; o.v = 0; o.down = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!o.down) return; const dx = e.clientX - o.down[0], dy = e.clientY - o.down[1]; o.yaw -= dx * .011; o.v = Math.max(-5, Math.min(5, -dx * .5)); o.pitch = Math.max(-.15, Math.min(1.35, o.pitch + dy * .008)); o.down = [e.clientX, e.clientY]; o.dirty = true; };
  c.onpointerup = c.onpointercancel = () => { o.down = null; };
  c.onkeydown = e => { const k = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (!k) return; e.preventDefault(); o.touched = true; o.yaw += k[0]; o.v = 0; o.pitch = Math.max(-.15, Math.min(1.35, o.pitch + k[1])); o.dirty = true; };
  raf = requestAnimationFrame(tick);
  return { set(g2, bloom) { o.g = g2; if (bloom && !calm.matches) o.open = .15; o.dirty = true; }, stop() { cancelAnimationFrame(raf); } };
}

/* ---------- tekstur krayon untuk tanah ---------- */
// Alamat blob, bukan data URL: browser mengurai ulang isi variabel CSS tiap kali gaya dihitung, dan data URL panjangnya ratusan ribu huruf.
const alamat = c => `url(${URL.createObjectURL(new Blob([Uint8Array.from(atob(c.toDataURL().split(',')[1]), h => h.charCodeAt(0))], { type: 'image/png' }))})`;
export function pasangTekstur() {
  const q = rng(9), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1800; c.height = 52; x.fillStyle = '#000'; x.beginPath(); x.moveTo(0, 52);
  for (let i = 0; i <= 300; i++) { const t = i / 300, y = 20 + Math.sin(t * 6.283 * 3) * 6 + Math.sin(t * 6.283 * 7 + 1) * 5 + (i % 300 ? (q() - .5) * 9 : 0); x.lineTo(t * 1800, y); } x.lineTo(1800, 52); x.fill();
  const s = document.documentElement.style; s.setProperty('--rough', alamat(c));
  c.width = 480; c.height = 220; x.lineCap = 'round'; for (let i = 0; i < 520; i++) { const a = q() * 480, b = q() * 220, l = 14 + q() * 44; x.strokeStyle = q() < .55 ? 'rgba(255,220,170,.10)' : 'rgba(0,0,0,.17)'; x.lineWidth = 1.5 + q() * 4; [-480, 0, 480].forEach(o => { x.beginPath(); x.moveTo(a + o, b); x.lineTo(a + o + l, b + (q() - .5) * 9); x.stroke(); }); } s.setProperty('--crayon', alamat(c));
}
