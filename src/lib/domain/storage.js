/* Bentuk data yang disimpan di peramban dan pemeriksaannya. Tidak menyentuh DOM, jadi bisa diuji di Node. */
import { dariKebun, kunci, rapikan } from './almanac.js';
import { PRESET, makeGenome } from '../flowers/data.js';
import { PAT_NAME } from '../flowers/genes.js';
import { JENIS, kelangkaan } from '../flowers/species.js';
import { W, H, PAPERS, TISSUES, clamp } from '../flowers/bouquet.js';

export const KEY = 'tandurasa.v1', KEY_LAMA = 'sekebun.v1', MAX = 24;
const ASAL = ['preset', 'foto', 'silang'];
export const emptyB = () => ({ items: [], paper: 0, tissue: 0, card: { to: '', from: '', msg: '' } });
export const species = slug => JENIS.get(slug);
/** Jenis sebuah bunga: dari katalog lewat `slug`, atau `jenis` hasil pengenalan foto untuk yang di luar katalog. */
export const jenisnya = f => species(f.slug) ?? f.jenis;
/** Label di bawah nama bunga. Bunga dari foto bisa saja belum dikenali, dan silangan lama tidak punya jenis. */
export const tingkat = f => { const s = jenisnya(f); return s ? kelangkaan(s) : f.origin === 'silang' ? 'Silangan' : 'Belum dikenali'; };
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
  if (!['throat', 'column', 'lip', 'disc', 'ring', 'spadix', 'corong'].includes(o.ctr)) o.ctr = 'throat';
  o.n = Math.round(num(o.n, 1, 40, 5)); o.layers = Math.round(num(o.layers, 1, 8, 1));
  return o;
}

// Dua kata nama ilmiah, boleh dengan varietas. Ketat karena nama ini tampil ke orang lain di Taman bersama.
const ILMIAH = /^(× ?)?[A-Z][a-zë-]{1,30} (× ?)?[a-zë-]{2,40}( (var|subsp|f)\. [a-zë-]{2,40})?$/, utuh = v => Number.isSafeInteger(v) && v >= 0;
/** @returns jenis di luar katalog yang datanya lengkap, atau null */
export const cleanJenis = j => j && ILMIAH.test(j.scientific_name) && /^[A-Z][a-z]{3,30}$/.test(j.family) && utuh(j.gbif) && utuh(j.catatan)
  ? { scientific_name: j.scientific_name, author: str(j.author, 80), genus: j.scientific_name.replace(/^× ?/, '').split(' ')[0], family: j.family, gbif: j.gbif, catatan: j.catatan } : null;

const cleanSinkron = s => s && typeof s.id === 'string' && Array.isArray(s.ids) && typeof s.buket === 'string' && typeof s.nama === 'string' ? { id: s.id, ids: s.ids.filter(i => typeof i === 'string'), buket: s.buket, nama: s.nama } : null;

/** @returns bunga tanpa id, atau null kalau genomnya tidak terbaca */
function cleanBunga(f) {
  const g = f && cleanGenome(f.g); if (!g) return null;
  const n = { origin: ASAL.includes(f.origin) ? f.origin : 'preset', name: str(f.name, 48).trim() || 'Tanpa nama', slug: species(f.slug) ? f.slug : null, g };
  if (Array.isArray(f.parents)) n.parents = f.parents.slice(0, 2).map(q => str(q, 48));
  if (/^data:image\//.test(f.thumb)) n.thumb = f.thumb;
  if (f.sample === true) n.sample = true;
  const j = n.origin === 'foto' && !n.slug && cleanJenis(f.jenis); if (j) n.jenis = j;
  return n;
}

/** `nama`, `sinkron` (catatan dari sync.js), dan `almanak` boleh tidak ada di simpanan lama. @returns [simpanan bersih, jumlah bunga yang dilewati] */
export function cleanState(d) {
  let lost = 0; const seen = new Set(), out = { flowers: [], bouquet: emptyB(), nama: str(d.nama, 24).trim(), sinkron: cleanSinkron(d.sinkron) }, b = d.bouquet && typeof d.bouquet === 'object' ? d.bouquet : {}, card = b.card && typeof b.card === 'object' ? b.card : {};
  d.flowers.forEach(f => {
    const n = cleanBunga(f); if (!n) { lost++; return; }
    const id = /^[\w-]{1,40}$/.test(f.id) && !seen.has(f.id) ? f.id : uid() + seen.size;
    seen.add(id); out.flowers.push({ id, ...n });
  });
  if (Array.isArray(d.almanak?.isi)) out.almanak = rapikan(d.almanak.isi.flatMap(e => {
    const n = !utuh(e?.at) ? null : e.origin === 'silang' ? { origin: 'silang', slug: species(e.slug) ? e.slug : null } : cleanBunga(e); if (!n) { lost++; return []; }
    return kunci(n) ? { ...n, at: e.at } : [];
  })); else out.almanak = dariKebun(out.flowers);
  (Array.isArray(b.items) ? b.items : []).slice(0, MAX).forEach(i => {
    const g = i && cleanGenome(i.g); if (!g) { lost++; return; }
    out.bouquet.items.push(clamp({ fid: str(i.fid, 40), name: str(i.name, 48).trim() || 'Tanpa nama', o: ASAL.includes(i.o) ? i.o : 'preset', g, x: num(i.x, 0, W, 500), y: num(i.y, 0, H, 400), s: num(i.s, .6, 1.7, 1), r: num(i.r, -1e3, 1e3, 0), ...(i.m === true && { m: true }) }));
  });
  if (PAPERS[b.paper]) out.bouquet.paper = +b.paper;
  if (TISSUES[b.tissue]) out.bouquet.tissue = +b.tissue;
  out.bouquet.card = { to: str(card.to, 24), from: str(card.from, 24), msg: str(card.msg, 140) };
  return [out, lost];
}
