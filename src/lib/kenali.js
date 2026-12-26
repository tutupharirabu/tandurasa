/* Memilih jawaban Pl@ntNet yang layak ditawarkan, dan daftar jenis kalau pengguna memilih sendiri. Tanpa jaringan, supaya bisa diuji di Node. */
import { hexLab } from './bunga/genes.js';
import { JENIS, bentukMirip, kelangkaan } from './bunga/spesies.js';
import UMUM from './bunga/umum.json' with { type: 'json' };
import { cleanJenis } from './simpanan.js';

// Skor Pl@ntNet rendah walau benar: foto contoh kembang sepatu hanya 0,40, sedangkan gambar yang bukan foto bunga 0,09.
const MINIMAL = .1, SISA = .03, YAKIN = .3;

// GBIF bisa punya beberapa nomor untuk satu jenis, dan Pl@ntNet tidak selalu memakai yang sama dengan katalog.
const polos = nama => nama?.replace(/× ?/g, ''), diKatalog = (id, nama) => [...JENIS.values()].find(j => j.gbif === id || polos(j.scientific_name) === polos(nama));

/** @param hasil `results` dari Pl@ntNet, terurut dari skor tertinggi
 *  @returns { calon, yakin } paling banyak tiga: { slug } untuk jenis katalog, atau { nama, jenis } yang `catatan`-nya masih harus diisi */
export function pilihCalon(hasil) {
  if (!(hasil[0]?.score >= MINIMAL)) return { calon: [], yakin: false };
  const calon = hasil.filter(h => h.score >= SISA).flatMap(({ species: s, gbif }) => {
    const id = Number(gbif?.id), k = diKatalog(id, s.scientificNameWithoutAuthor); if (k) return { slug: k.slug };
    const jenis = cleanJenis({ scientific_name: s.scientificNameWithoutAuthor, author: s.scientificNameAuthorship, family: s.family.scientificNameWithoutAuthor, gbif: id, catatan: 0 });
    // Nama umumnya diisi siapa saja, dan ada yang isinya satu paragraf. 32 sama dengan batas nama bunga.
    return jenis ? { nama: s.commonNames?.find(n => n && n.length <= 32) ?? jenis.scientific_name, jenis } : [];
  }).slice(0, 3);
  return { calon, yakin: hasil[0].score >= YAKIN && hasil[0].score >= 3 * (hasil[1]?.score ?? 0) };
}

// Spesies katalog yang langka hanya didapat dari persilangan atau dikenali dari fotonya, tidak bisa dipilih begitu saja.
const PILIHAN = [...[...JENIS.values()].filter(s => ['Umum', 'Jarang'].includes(kelangkaan(s))).map(s => ({ slug: s.slug, nama: s.common_name, latin: s.scientific_name, g: bentukMirip(s) })), ...UMUM.map(u => ({ ...u, latin: u.jenis.scientific_name, g: bentukMirip(u.jenis) }))];
/** Semua jenis yang bisa dipilih sendiri, dari yang warnanya paling mirip. Berjalan tanpa jaringan. @returns [{ c: calon untuk disimpan, nama, latin, g }] */
export function jenisMirip(petal) {
  const p = hexLab(petal), jauh = g => { const q = hexLab(g.c[0]); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  return PILIHAN.map(({ slug, jenis, nama, latin, g }) => ({ c: slug ? { slug } : { nama, jenis }, nama, latin, g, d: jauh(g) })).sort((a, b) => a.d - b.d);
}
