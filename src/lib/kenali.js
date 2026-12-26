/* Memilih jawaban Pl@ntNet yang layak ditawarkan. Tanpa jaringan, supaya bisa diuji di Node. */
import { JENIS } from './bunga/spesies.js';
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
