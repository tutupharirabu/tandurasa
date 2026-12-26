import { calm } from './media.js';

const kotak = el => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight];
const terakhir = new WeakMap();

/* Pil adalah ::before milik pilihan aktif. Saat pilihan berganti, pil yang baru berangkat dari tempat pil lama terlihat.
   Hanya transform yang digerakkan, supaya tetap mulus saat thread utama sibuk menggambar bunga.
   `kunci` membuat attachment jalan ulang tiap pilihan berganti. */
export const luncur = kunci => wadah => {
  const el = wadah.querySelector('[aria-current],[aria-pressed=true]'), lama = terakhir.get(wadah);
  if (el === lama?.el) return;
  if (!el || !lama?.el || calm.matches) { terakhir.set(wadah, { el }); return; }
  // Kalau pil lama masih meluncur, berangkat dari posisinya saat ini.
  const p = lama.gerak?.effect.getComputedTiming().progress ?? 1, dari = kotak(lama.el).map((v, i) => p < 1 ? lama.dari[i] + (v - lama.dari[i]) * p : v), [x, y, w, h] = kotak(el);
  const gerak = el.animate({ transform: [`translate(${dari[0] - x}px,${dari[1] - y}px) scale(${dari[2] / w},${dari[3] / h})`, 'none'] },
    { pseudoElement: '::before', duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
  terakhir.set(wadah, { el, dari, gerak });
};
