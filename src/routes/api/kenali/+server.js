import { env } from 'cloudflare:workers';
import { error, json } from '@sveltejs/kit';
import { batasi } from '#lib/server/kebun.js';
import { kenali } from '#lib/server/kenali.js';

const BESAR = 3 * 1024 * 1024;

/** Menerima satu JPEG buatan halaman foto. @returns { calon, yakin } dari kenali.js */
export async function POST(event) {
  await batasi(event, env.KENALI);
  if (+event.request.headers.get('content-length') > BESAR) error(413, 'foto terlalu besar');
  const foto = new Uint8Array(await event.request.arrayBuffer()); if (foto.length > BESAR) error(413, 'foto terlalu besar');
  if (foto[0] !== 0xFF || foto[1] !== 0xD8) error(415, 'bukan JPEG');
  return json(await kenali(foto, event.url.searchParams.get('bahasa') === 'en' ? 'en' : 'id'), { headers: { 'cache-control': 'no-store' } });
}
