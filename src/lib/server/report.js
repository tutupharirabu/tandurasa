/* Laporan pengunjung menjadi issue di repo Tandurasa. Tokennya hanya boleh menulis issue di satu repo itu. */
import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';

/** @returns alamat issue yang baru dibuat */
export async function kirimLaporan(laporan) {
  const r = await fetch('https://api.github.com/repos/tutupharirabu/tandurasa/issues', {
    method: 'POST', body: JSON.stringify(laporan), signal: AbortSignal.timeout(15000),
    headers: { authorization: 'Bearer ' + env.GITHUB_TOKEN, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'tandurasa' }
  }).catch(() => null);
  // Statusnya dicatat, tanpa isi laporan, supaya token yang kedaluwarsa kelihatan di log.
  if (!r?.ok) { console.error('GitHub menolak laporan:', r?.status ?? 'tidak menjawab'); error(502, 'laporan tidak terkirim'); }
  return (await r.json()).html_url;
}
