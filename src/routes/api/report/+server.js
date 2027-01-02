import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import { susunLaporan } from '#lib/domain/report.js';
import { batasi } from '#lib/server/garden.js';
import { kirimLaporan } from '#lib/server/report.js';

/** Menerima { teks }. @returns { url } issue-nya */
export async function POST(event) {
  await batasi(event, env.LAPOR);
  if (+event.request.headers.get('content-length') > 16 * 1024) error(413, 'laporan terlalu panjang');
  const laporan = susunLaporan((await event.request.json().catch(() => null))?.teks); if (!laporan) error(400, 'laporan kosong atau terlalu panjang');
  return json({ url: await kirimLaporan(laporan) }, { headers: { 'cache-control': 'no-store' } });
}
