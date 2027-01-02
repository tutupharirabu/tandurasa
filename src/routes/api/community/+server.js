import { error, json } from '@sveltejs/kit';
import { sesi, taman, tampilkan, tarik } from '#lib/server/garden.js';

// Tanpa cache, supaya kebun yang ditarik pemiliknya langsung hilang.
const headers = { 'cache-control': 'no-store' };

// shortcut: paling jauh 50 kebun, karena tiap bunga memegang kanvas sendiri dan HP kehabisan memori. Lepas batasnya kalau bunga di luar layar sudah bisa dibuang.
const TERJAUH = 40;
export async function GET({ url }) {
  const lewati = Number(url.searchParams.get('lewati') ?? 0); if (!Number.isInteger(lewati) || lewati < 0 || lewati > TERJAUH) error(400, 'halaman tidak ada');
  const { petak, lagi } = await taman(lewati); return json({ petak, lagi: lagi && lewati < TERJAUH }, { headers });
}

/** Menampilkan kebun milik sesi ini di Taman bersama. */
export async function PUT({ cookies }) {
  const kode = sesi(cookies); if (!kode) error(401, 'belum masuk');
  return new Response(null, { status: await tampilkan(kode) ? 204 : 409, headers });
}
export async function DELETE({ cookies }) {
  const kode = sesi(cookies); if (!kode) error(401, 'belum masuk');
  await tarik(kode); return new Response(null, { status: 204, headers });
}
