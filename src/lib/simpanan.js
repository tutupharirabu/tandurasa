/* Bentuk data yang disimpan di peramban dan pemeriksaannya. Tidak menyentuh DOM, jadi bisa diuji di Node. */
import { PRESET, makeGenome } from './bunga/data.js';
import { PAT_NAME } from './bunga/genes.js';
import { JENIS, kelangkaan } from './bunga/spesies.js';
import { W, H, PAPERS, TISSUES, clamp } from './bunga/bouquet.js';

export const KEY = 'tandurasa.v1', KEY_LAMA = 'sekebun.v1', MAX = 24;
const ASAL = ['preset', 'foto', 'silang'];
export const emptyB = () => ({ items: [], paper: 0, tissue: 0, card: { to: '', from: '', msg: '' } });
export const species = slug => JENIS.get(slug);
/** Label di bawah nama bunga. Bunga dari foto tidak diketahui jenisnya, dan silangan lama memang rekaan. */
export const tingkat = f => { const s = species(f.slug); return s ? kelangkaan(s) : f.origin === 'silang' ? 'Rekaan' : 'Belum dikenali'; };
export const uid = () => 'f' + Date.now().toString(36) + (Math.random() * 1e4 | 0).toString(36);
export const presetFlower = slug => ({ origin: 'preset', name: species(slug).common_name, slug, g: PRESET[slug] });

// Simpanan diperiksa satu per satu: yang bisa diperbaiki dipakai, yang tidak terbaca dilewati dan diberitahukan.
const HEX = /^#[0-9a-f]{6}$/i, hexes = (a, n) => Array.isArray(a) && a.length === n && a.every(c => typeof c === 'string' && HEX.test(c)), str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const num = (v, lo, hi, d) => typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;

function cleanGenome(g) {
  if (!g || typeof g !== 'object' || !hexes(g.c, 3)) return null;
  const base = makeGenome({}), o = {};
  Object.keys(g).forEach(k => { if (k in base ? typeof g[k] === typeof base[k] : typeof g[k] === 'number') o[k] = g[k]; });
  Object.keys(base).forEach(k => { if (typeof base[k] === 'number' ? !isFinite(o[k]) : o[k] === undefined) o[k] = base[k]; });
  if (!hexes(o.cc, 2)) o.cc = base.cc;
  if (!hexes(o.leaf, 2)) o.leaf = base.leaf;
  if (!(o.pat in PAT_NAME)) o.pat = 'plain';
  if (!['throat', 'column', 'lip', 'disc', 'ring'].includes(o.ctr)) o.ctr = 'throat';
  o.n = Math.round(num(o.n, 3, 40, 5)); o.layers = Math.round(num(o.layers, 1, 8, 1));
  return o;
}

const cleanSinkron = s => s && typeof s.id === 'string' && Array.isArray(s.ids) && typeof s.buket === 'string' && typeof s.nama === 'string' ? { id: s.id, ids: s.ids.filter(i => typeof i === 'string'), buket: s.buket, nama: s.nama } : null;

/** `nama` dan `sinkron` (catatan dari sinkron.js) boleh tidak ada di simpanan lama. @returns [simpanan bersih, jumlah bunga yang dilewati] */
export function cleanState(d) {
  let lost = 0; const seen = new Set(), out = { flowers: [], bouquet: emptyB(), nama: str(d.nama, 24).trim(), sinkron: cleanSinkron(d.sinkron) }, b = d.bouquet && typeof d.bouquet === 'object' ? d.bouquet : {}, card = b.card && typeof b.card === 'object' ? b.card : {};
  d.flowers.forEach(f => {
    const g = f && cleanGenome(f.g); if (!g) { lost++; return; }
    const n = { id: /^[\w-]{1,40}$/.test(f.id) && !seen.has(f.id) ? f.id : uid() + seen.size, origin: ASAL.includes(f.origin) ? f.origin : 'preset', name: str(f.name, 48).trim() || 'Tanpa nama', slug: species(f.slug) ? f.slug : null, g };
    if (Array.isArray(f.parents)) n.parents = f.parents.slice(0, 2).map(q => str(q, 48));
    if (/^data:image\//.test(f.thumb)) n.thumb = f.thumb;
    if (f.sample === true) n.sample = true;
    seen.add(n.id); out.flowers.push(n);
  });
  (Array.isArray(b.items) ? b.items : []).slice(0, MAX).forEach(i => {
    const g = i && cleanGenome(i.g); if (!g) { lost++; return; }
    out.bouquet.items.push(clamp({ fid: str(i.fid, 40), name: str(i.name, 48).trim() || 'Tanpa nama', o: ASAL.includes(i.o) ? i.o : 'preset', g, x: num(i.x, 0, W, 500), y: num(i.y, 0, H, 400), s: num(i.s, .6, 1.7, 1), r: num(i.r, -1e3, 1e3, 0), ...(i.m === true && { m: true }) }));
  });
  if (PAPERS[b.paper]) out.bouquet.paper = +b.paper;
  if (TISSUES[b.tissue]) out.bouquet.tissue = +b.tissue;
  out.bouquet.card = { to: str(card.to, 24), from: str(card.from, 24), msg: str(card.msg, 140) };
  return [out, lost];
}
