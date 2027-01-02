import { error } from '@sveltejs/kit';
import { batasi, cari, lepasSesi, pasangSesi } from '#lib/server/garden.js';
import { bacaKode } from '#lib/domain/sync.js';

export async function POST(event) {
  await batasi(event); const d = await event.request.json().catch(() => null), kode = bacaKode(d?.kode); if (!kode) error(400, 'kode tidak lengkap');
  if (!await cari(kode)) error(404, 'kode tidak ditemukan');
  pasangSesi(event, kode); return new Response(null, { status: 204 });
}

export function DELETE(event) { lepasSesi(event); return new Response(null, { status: 204 }); }
