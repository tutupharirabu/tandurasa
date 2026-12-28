/* Kode kebun dan penggabungan kebun dari beberapa perangkat. Tanpa DOM dan tanpa jaringan, dipakai peramban dan server. */
import { dariKebun, emptyA, gabungAlmanak, samaAlmanak } from './almanak.js';

/* ---------- kode kebun: 12 karakter (60 bit) tanpa I, L, O, U supaya tidak salah baca ---------- */
const HURUF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const buatKode = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => HURUF[b & 31]).join('');
export const tulisKode = k => 'MEKAR-' + k.match(/.{4}/g).join('-');
/** Menerima kode dengan atau tanpa awalan, tanda hubung, dan huruf besar. @returns 12 karakter atau null */
export function bacaKode(s) {
  if (typeof s !== 'string') return null;
  let k = s.slice(0, 60).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (k.length === 17 && k.startsWith('MEKAR')) k = k.slice(5);
  k = k.replace(/O/g, '0').replace(/[IL]/g, '1'); return k.length === 12 && [...k].every(c => HURUF.includes(c)) ? k : null;
}

/* ---------- isi kebun: { flowers, bouquet, nama, almanak } ---------- */
// Foto kecil tidak pernah ikut dikirim.
const lepasFoto = ({ thumb, ...f }) => f;
export const tanpaFoto = ({ flowers, bouquet, nama, almanak }) => ({ flowers: flowers.map(lepasFoto), bouquet, nama, almanak: { ...almanak, isi: almanak.isi.map(lepasFoto) } });
/** Catatan isi terakhir yang sama di server dan perangkat ini, supaya penghapusan bisa dibedakan dari bunga baru. */
export const catatan = (id, s) => ({ id, ids: s.flowers.map(f => f.id), buket: JSON.stringify(s.bouquet), nama: s.nama });
export function beda(a, b) {
  const ids = new Set(b.flowers.map(f => f.id));
  return a.nama !== b.nama || a.flowers.length !== b.flowers.length || a.flowers.some(f => !ids.has(f.id)) || JSON.stringify(a.bouquet) !== JSON.stringify(b.bouquet) || !samaAlmanak(a.almanak, b.almanak ?? emptyA());
}
/**
 * Gabungan tiga arah. Bunga tidak pernah berubah setelah ditanam, jadi cukup dibandingkan id-nya.
 * Tanpa catatan (perangkat baru masuk): semua bunga digabung, buket dan nama di server didahulukan.
 * Almanak tidak butuh catatan, karena isinya hanya bertambah. Isi server dari sebelum ada almanak belum memilikinya.
 */
export function gabung(dasar, lokal, server) {
  const dulu = new Set(dasar?.ids), diServer = new Set(server.flowers.map(f => f.id)), diLokal = new Set(lokal.flowers.map(f => f.id));
  const pakaiLokal = (berubah, serverKosong) => dasar ? berubah : serverKosong;
  return {
    flowers: [...lokal.flowers.filter(f => diServer.has(f.id) || !dulu.has(f.id)), ...server.flowers.filter(f => !diLokal.has(f.id) && !dulu.has(f.id))],
    bouquet: pakaiLokal(JSON.stringify(lokal.bouquet) !== dasar?.buket, !server.bouquet.items.length) ? lokal.bouquet : server.bouquet,
    nama: pakaiLokal(lokal.nama !== dasar?.nama, !server.nama) ? lokal.nama : server.nama,
    almanak: gabungAlmanak(lokal.almanak, server.almanak ?? dariKebun(server.flowers))
  };
}
