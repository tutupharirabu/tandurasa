/* Memilih jawaban Pl@ntNet yang layak ditawarkan, dan mengurutkan jenis menurut warna kalau layanannya gagal. Tanpa jaringan, supaya bisa diuji di Node. */
import { hexLab } from '../flowers/genes.js';
import { JENIS, bentukMirip, kelangkaan } from '../flowers/species.js';
import UMUM from '../flowers/common.json' with { type: 'json' };
import { cleanJenis } from './storage.js';

// Skor Pl@ntNet rendah walau benar: foto contoh kembang sepatu hanya 0,40, sedangkan gambar yang bukan foto bunga 0,09.
const MINIMAL = .1, SISA = .03;

// GBIF bisa punya beberapa nomor untuk satu jenis, dan Pl@ntNet tidak selalu memakai yang sama dengan katalog.
const polos = nama => nama?.replace(/× ?/g, ''), diKatalog = (id, nama) => [...JENIS.values()].find(j => j.gbif === id || polos(j.scientific_name) === polos(nama));

/** @param hasil `results` dari Pl@ntNet, terurut dari skor tertinggi
 *  @returns paling banyak tiga calon: { slug } untuk jenis katalog, atau { nama, jenis } yang `catatan`-nya masih harus diisi */
export function pilihCalon(hasil) {
  if (!(hasil[0]?.score >= MINIMAL)) return [];
  return hasil.filter(h => h.score >= SISA).flatMap(({ species: s, gbif }) => {
    const id = Number(gbif?.id), k = diKatalog(id, s.scientificNameWithoutAuthor); if (k) return { slug: k.slug };
    const jenis = cleanJenis({ scientific_name: s.scientificNameWithoutAuthor, author: s.scientificNameAuthorship, family: s.family.scientificNameWithoutAuthor, gbif: id, catatan: 0 });
    // Nama umumnya diisi siapa saja, dan ada yang isinya satu paragraf. 32 sama dengan batas nama bunga.
    return jenis ? { nama: s.commonNames?.find(n => n && n.length <= 32) ?? jenis.scientific_name, jenis } : [];
  }).slice(0, 3);
}

// Spesies katalog yang langka hanya didapat dari persilangan atau dikenali dari fotonya, tidak dari warnanya saja.
const PILIHAN = [...[...JENIS.values()].filter(s => ['Umum', 'Jarang'].includes(kelangkaan(s))).map(s => ({ slug: s.slug, nama: s.common_name, latin: s.scientific_name, g: bentukMirip(s) })), ...UMUM.map(u => ({ ...u, latin: u.jenis.scientific_name, g: bentukMirip(u.jenis) }))];
/** Jenis yang umum dan jarang, dari yang warnanya paling mirip. Warna saja sering meleset: dari 44 foto katalog, jenis yang benar masuk tiga teratas hanya 7 kali.
 *  @returns [{ c: calon untuk disimpan, nama, latin, g }] */
export function jenisMirip(petal) {
  const p = hexLab(petal), jauh = g => { const q = hexLab(g.c[0]); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  return PILIHAN.map(({ slug, jenis, nama, latin, g }) => ({ c: slug ? { slug } : { nama, jenis }, nama, latin, g, d: jauh(g) })).sort((a, b) => a.d - b.d);
}
/** Calon saat Pl@ntNet gagal. Dibatasi tiga supaya satu foto tidak bisa dipakai membuka seluruh almanak. */
export const calonWarna = warna => jenisMirip(warna).slice(0, 3).map(s => s.c);
