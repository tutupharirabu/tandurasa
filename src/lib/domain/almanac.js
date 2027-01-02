/* Almanak: jenis bunga yang pernah didapat, dan siluet yang belum. Tanpa DOM dan tanpa jaringan, dipakai peramban dan server.
   Bentuknya { isi }: bunga dari foto (paling baru per jenis) dan slug hasil silang, masing-masing dengan waktunya di `at`. */
import { SPESIES, bentukMirip } from '../flowers/species.js';
import UMUM from '../flowers/common.json' with { type: 'json' };

export const emptyA = () => ({ isi: [] });

/** Foto dan silang punya tempat sendiri walau jenisnya sama. @returns null kalau bunganya tidak membuka apa pun */
export const kunci = f => f.origin === 'silang' && f.slug ? 'silang:' + f.slug
  : f.origin === 'foto' && !f.sample && (f.slug || f.jenis) ? 'foto:' + (f.slug ?? f.jenis.scientific_name.replace(/× ?/g, '')) : null;
const entri = ({ id, ...f }, at) => f.origin === 'silang' ? { origin: f.origin, slug: f.slug, at } : { ...f, at };

/** Satu entri per jenis, yang paling baru menang. Kalau waktunya sama, yang lebih dulu di daftar. */
export function rapikan(isi) {
  const m = new Map();
  for (const e of isi) { const k = kunci(e); if (k && !(m.get(k)?.at >= e.at)) m.set(k, e); }
  return { isi: [...m.values()] };
}
/** Untuk simpanan dari sebelum ada almanak: yang masih tumbuh di kebun langsung terbuka. */
export const dariKebun = flowers => rapikan(flowers.map(f => entri(f, 1)).reverse());
export const gabungAlmanak = (a, b) => rapikan([...a.isi, ...b.isi]);
export function samaAlmanak(a, b) {
  const at = new Map(b.isi.map(e => [kunci(e), e.at])); return a.isi.length === b.isi.length && a.isi.every(e => at.get(kunci(e)) === e.at);
}

export function catat(a, f) {
  const k = kunci(f), ada = a.isi.find(e => kunci(e) === k); if (!k || ada && (f.origin === 'silang' || ada.g === f.g)) return a; // g yang sama: ditanam dari almanak
  return { isi: [...a.isi.filter(e => e !== ada), entri(f, Date.now())] };
}

const SILUET = {
  foto: UMUM.map(({ nama, jenis }) => ({ origin: 'foto', name: nama, slug: null, jenis, g: bentukMirip(jenis) })),
  silang: SPESIES.map(s => ({ origin: 'silang', name: s.common_name, slug: s.slug, g: s.g }))
};
/** Isi satu bagian: yang terbuka dari yang terbaru, lalu yang masih siluet. @returns [{ k, buka, f }], `f` siap untuk kebun.tanam() kalau `buka` */
export function bagian({ isi }, origin) {
  const siluet = new Map(SILUET[origin].map(f => [kunci(f), f]));
  const punya = isi.filter(e => e.origin === origin).sort((p, q) => q.at - p.at).flatMap(({ at, ...e }) => { const k = kunci(e), f = origin === 'silang' ? siluet.get(k) : e; siluet.delete(k); return f ? { k, buka: true, f } : []; });
  return [...punya, ...[...siluet].map(([k, f]) => ({ k, buka: false, f }))];
}
