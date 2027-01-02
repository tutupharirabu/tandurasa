/* Penyimpanan kebun di D1. Yang disimpan hash kodenya, jadi isi database saja tidak cukup untuk membuka kebun. */
import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import { cleanState } from '../domain/storage.js';
import { bacaKode, buatKode, tanpaFoto } from '../domain/sync.js';
import { petakUmum } from '../domain/community.js';

const SESI = 'kebun', BESAR = 512 * 1024;

async function hash(kode) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tandurasa:' + kode));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}

export const sesi = cookies => bacaKode(cookies.get(SESI));
export const pasangSesi = ({ cookies, url }, kode) => cookies.set(SESI, kode, { path: '/', httpOnly: true, sameSite: 'lax', secure: url.protocol === 'https:', maxAge: 60 * 60 * 24 * 365 });
export const lepasSesi = ({ cookies, url }) => cookies.delete(SESI, { path: '/', secure: url.protocol === 'https:' });

export async function batasi(event, batas = env.BATAS) {
  const { success } = await batas.limit({ key: event.getClientAddress() });
  if (!success) error(429, 'terlalu sering');
}

/** Isi dari peramban diperiksa ulang. Yang rusak ditolak utuh, karena bunga yang dibuang diam-diam akan dianggap dicabut. */
export async function bacaIsi(request) {
  if (+request.headers.get('content-length') > BESAR) error(413, 'kebun terlalu besar');
  const teks = await request.text(); if (teks.length > BESAR) error(413, 'kebun terlalu besar');
  let d; try { d = JSON.parse(teks); } catch { error(400, 'bukan JSON'); }
  if (!Array.isArray(d?.isi?.flowers)) error(400, 'isi kebun tidak ada');
  const [isi, rusak] = cleanState(d.isi); if (rusak) error(422, 'isi kebun rusak');
  return { isi: JSON.stringify(tanpaFoto(isi)), petak: JSON.stringify(petakUmum(isi)), versi: d.versi };
}

export async function cari(kode) {
  const r = await env.DB.prepare('SELECT id, isi, versi, petak IS NOT NULL AS tampil, sembunyi FROM kebun WHERE kode_hash = ?').bind(await hash(kode)).first();
  return r && { id: r.id, versi: r.versi, isi: JSON.parse(r.isi), tampil: !!r.tampil, sembunyi: !!r.sembunyi };
}
export async function buat(isi) {
  const kode = buatKode(), id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO kebun (id, kode_hash, isi) VALUES (?, ?, ?)').bind(id, await hash(kode), isi).run();
  return { kode, id };
}
/** @returns false kalau perangkat lain sudah menyimpan lebih dulu */
export async function ganti(kode, { isi, petak, versi }) {
  const r = await env.DB.prepare('UPDATE kebun SET isi = ?, petak = CASE WHEN petak IS NULL THEN NULL ELSE ? END, versi = versi + 1, diubah = CURRENT_TIMESTAMP WHERE kode_hash = ? AND versi = ?').bind(isi, petak, await hash(kode), versi).run();
  return r.meta.changes === 1;
}

/* ---------- Taman bersama: hanya kebun yang ditampilkan pemiliknya ---------- */
/** @returns false kalau kebunnya sedang berubah atau tidak ada */
export async function tampilkan(kode) {
  const k = await cari(kode); if (!k) return false;
  const r = await env.DB.prepare('UPDATE kebun SET petak = ? WHERE kode_hash = ? AND versi = ?').bind(JSON.stringify(petakUmum(k.isi)), await hash(kode), k.versi).run();
  return r.meta.changes === 1;
}
export const tarik = async kode => env.DB.prepare('UPDATE kebun SET petak = NULL WHERE kode_hash = ?').bind(await hash(kode)).run();
const SEHALAMAN = 10;
export async function taman(lewati) {
  const { results } = await env.DB.prepare("SELECT id, petak FROM kebun WHERE petak IS NOT NULL AND sembunyi = 0 AND json_array_length(petak, '$.bunga') > 0 ORDER BY diubah DESC, id LIMIT ? OFFSET ?").bind(SEHALAMAN + 1, lewati).all();
  return { petak: results.slice(0, SEHALAMAN).map(r => ({ id: r.id, ...JSON.parse(r.petak) })), lagi: results.length > SEHALAMAN };
}
