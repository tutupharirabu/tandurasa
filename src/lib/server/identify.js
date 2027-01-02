/* Mengenali jenis bunga lewat Pl@ntNet, lalu menghitung kelangkaannya dari GBIF. Fotonya hanya lewat, tidak disimpan dan tidak dicatat. */
import { env } from 'cloudflare:workers';
import { error } from '@sveltejs/kit';
import { pilihCalon } from '../domain/identify.js';

// Pl@ntNet biasanya menjawab dalam 1 sampai 5 detik, tapi pernah 38 detik. Jumlah kedua batas harus di bawah 65 detik milik halaman foto.
const ambil = (url, batas, opsi) => fetch(url, { ...opsi, signal: AbortSignal.timeout(batas) }).catch(() => null);

/** @param bahasa 'id' atau 'en', untuk nama umumnya */
export async function kenali(foto, bahasa) {
  const isi = new FormData(); isi.append('images', new Blob([foto], { type: 'image/jpeg' }), 'bunga.jpg'); isi.append('organs', 'auto');
  const r = await ambil('https://my-api.plantnet.org/v2/identify/all?nb-results=6&lang=' + bahasa + '&api-key=' + env.PLANTNET_KEY, 50000, { method: 'POST', body: isi });
  if (r?.status === 404) return { calon: [] }; // bukan tanaman
  if (r?.status === 429) error(503, 'jatah pengenalan hari ini habis');
  if (!r?.ok) error(502, 'pengenal bunga tidak menjawab');
  const calon = pilihCalon((await r.json()).results);
  const lengkap = await Promise.all(calon.map(async c => {
    if (c.slug) return c;
    const g = await ambil('https://api.gbif.org/v1/occurrence/count?taxonKey=' + c.jenis.gbif, 10000); return g?.ok ? { ...c, jenis: { ...c.jenis, catatan: await g.json() } } : null;
  }));
  const ada = lengkap.filter(Boolean); if (calon.length && !ada.length) error(502, 'GBIF tidak menjawab');
  return { calon: ada };
}
