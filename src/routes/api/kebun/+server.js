import { error, json } from '@sveltejs/kit';
import { bacaIsi, batasi, buat, cari, ganti, lepasSesi, pasangSesi, sesi } from '#lib/server/kebun.js';
import { tulisKode } from '#lib/sinkron.js';

const headers = { 'cache-control': 'private, no-store' }, belumMasuk = () => new Response(null, { status: 204, headers });

/** Kebun milik sesi ini, atau 204 kalau belum masuk. */
export async function GET(event) {
  const kode = sesi(event.cookies); if (!kode) return belumMasuk();
  const k = await cari(kode); if (!k) { lepasSesi(event); return belumMasuk(); }
  pasangSesi(event, kode); // masa berlakunya diperpanjang tiap kali dibuka
  return json({ ...k, kode: tulisKode(kode) }, { headers });
}

/** Membuat kebun permanen baru dari isi peramban. */
export async function POST(event) {
  await batasi(event); const { isi } = await bacaIsi(event.request), { kode, id } = await buat(isi);
  pasangSesi(event, kode); return json({ id, kode: tulisKode(kode) }, { status: 201, headers });
}

export async function PUT({ cookies, request }) {
  const kode = sesi(cookies); if (!kode) error(401, 'belum masuk');
  const { isi, versi } = await bacaIsi(request); if (!Number.isInteger(versi)) error(400, 'versi tidak ada');
  return new Response(null, { status: await ganti(kode, isi, versi) ? 204 : 409, headers });
}
