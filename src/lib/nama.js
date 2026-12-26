/* Nama yang dibaca pengguna, dalam bahasa layar. Yang tersimpan tidak pernah diubah. */
import EN from './bunga/nama-en.json' with { type: 'json' };
import { tr } from './bahasa.svelte.js';

const KE_EN = new Map(Object.entries(EN)), KE_ID = new Map(Object.entries(EN).map(([id, en]) => [en, id]));
/** Nama bunga bawaan ikut bahasa layar, apa pun bahasanya saat ditanam. Nama buatan pengguna dan nama ilmiah tidak berubah. */
export const sebut = nama => tr(KE_ID.get(nama) ?? nama, KE_EN.get(nama) ?? nama);

const TINGKAT = { Umum: 'Common', Jarang: 'Uncommon', Langka: 'Rare', 'Sangat langka': 'Very rare', Silangan: 'Hybrid', 'Belum dikenali': 'Unidentified' };
/** @param k hasil tingkat() atau kelangkaan(), yang tetap berbahasa Indonesia karena dipakai sebagai kunci */
export const namaTingkat = k => tr(k, TINGKAT[k]);

export const judulPetak = nama => nama ? tr('Petak ' + nama, nama + "'s plot") : tr('Petak tetangga', "A neighbor's plot");
