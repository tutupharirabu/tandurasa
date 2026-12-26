/* Salinan umum sebuah kebun untuk Taman bersama. Tanpa DOM dan tanpa jaringan, dipakai peramban dan server.
   Hanya yang disebut di sini yang bisa dilihat orang lain: nama bunga buatan pengguna, nama induk, buket, dan kartu tidak ikut. */
import { PRESET } from './bunga/data.js';
import { BENTUK_LAIN } from './bunga/bentuk.js';
import { SPESIES } from './bunga/spesies.js';
import { jenisnya, species } from './simpanan.js';

export const BUNGA_UMUM = 12;

/* ---------- nama panggilan: diketik bebas, tapi dibaca semua orang ---------- */
// Yang di KASAR dicari di mana saja, yang di KASAR_UTUH hanya sebagai kata utuh karena bisa jadi bagian nama biasa (Asuka, Mentai).
const KASAR = /kontol|memek|entot|jembut|bangsat|bajingan|goblok|jancok|jancuk|anjing|pelacur|lonte|bokep|gacor|fuck|bitch|whore|hitler/;
const KASAR_UTUH = /^(asu|babi|tai|tolol|itil|perek|pepek|coli|judi|slot|sex|seks|porn|slut|nazi|penis|vagina|shit|dick|cunt|niga|niger|fagot|rape)$/;
const KONTAK = /@|:\/\/|www\.|\.(com|net|org|id|io|xyz|me|site|link)\b|(\d[\s.-]*){6}/i;
const ANGKA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's' };
/** @returns nama yang boleh dilihat semua orang, atau '' */
export function namaUmum(nama) {
  const n = nama.replace(/\p{C}/gu, '').trim(); if (KONTAK.test(n)) return '';
  const kata = n.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[013457$]/g, c => ANGKA[c]).replace(/([a-z])\1+/g, '$1').split(/[^a-z]+/);
  return KASAR.test(kata.join('')) || kata.some(k => KASAR_UTUH.test(k)) ? '' : n;
}
export const judulPetak = nama => nama ? 'Petak ' + nama : 'Petak tetangga';

/* ---------- genom: digambar di peramban orang lain ---------- */
// Jumlah titik di mesh ikut angka genom, jadi angka liar bisa membuat peramban pengunjung macet. Batasnya rentang bunga yang kita buat sendiri.
const RENTANG = { n: [1, 24], seed: [0, 1e9] };
for (const g of [...Object.values(PRESET), ...SPESIES.map(s => s.g), ...Object.values(BENTUK_LAIN)]) for (const [k, v] of Object.entries(g)) if (typeof v === 'number' && k !== 'n' && k !== 'seed') { const r = RENTANG[k] ??= [v, v]; r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); }
const jinak = g => Object.fromEntries(Object.entries(g).flatMap(([k, v]) => typeof v !== 'number' ? [[k, v]] : RENTANG[k] ? [[k, Math.max(RENTANG[k][0], Math.min(RENTANG[k][1], v))]] : []));

/** @param isi hasil cleanState() @returns yang disimpan server untuk umum */
export const petakUmum = ({ nama, flowers }) => ({
  nama: namaUmum(nama), bunga: flowers.slice(-BUNGA_UMUM).map(f => {
    if (species(f.slug) && f.origin !== 'foto') return { slug: f.slug };
    // Bunga dari foto membawa warnanya sendiri, jadi genomnya ikut walau jenisnya dikenal.
    const { author, ...jenis } = f.jenis ?? {};
    return { o: f.origin === 'silang' ? 'silang' : 'foto', g: jinak(f.g), ...(f.slug ? { slug: f.slug } : jenis.gbif !== undefined && namaUmum(jenis.scientific_name) && { jenis }) };
  })
});
/** Kebalikannya, di peramban pengunjung. Jenis yang belum dikenal versi ini dilewati. */
export function bacaPetak({ id, nama, bunga }) {
  const milik = { user: id, oleh: nama || 'tetanggamu' };
  return { id, name: judulPetak(nama), fl: bunga.flatMap(({ slug, jenis, o, g }, i) => {
    if (o) { const s = jenisnya({ slug, jenis }); return { id: id + i, ...milik, origin: o, slug: species(slug) ? slug : null, ...(jenis && { jenis }), name: s ? s.common_name ?? s.scientific_name : o === 'foto' ? 'Bunga dari foto' : 'Bunga silangan', g }; }
    const s = species(slug), p = PRESET[slug]; return s ? { id: id + i, ...milik, origin: p ? 'preset' : 'silang', slug, name: s.common_name, g: p ?? s.g } : [];
  }) };
}
