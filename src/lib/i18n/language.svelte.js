/* Bahasa layar: Indonesia atau Inggris. Kedua teks ditulis berdampingan di tempat pemakaiannya, jadi tidak ada berkas terjemahan yang bisa tertinggal. */
import { KEY, KEY_LAMA } from '../domain/storage.js';

const KUNCI = 'tandurasa.bahasa';
function awal() {
  try {
    const s = localStorage.getItem(KUNCI); if (s === 'id' || s === 'en') return s;
    // Yang sudah punya kebun sebelum ada pilihan bahasa tetap berbahasa Indonesia. Pilihan awalnya dicatat supaya tidak berubah setelah menanam.
    const b = localStorage.getItem(KEY) || localStorage.getItem(KEY_LAMA) || navigator.languages.some(l => /^(id|ms|jv|su)\b/.test(l)) ? 'id' : 'en';
    localStorage.setItem(KUNCI, b); return b;
  } catch { return 'id'; }
}
export const bahasa = $state({ kini: awal() });
export function gantiBahasa() {
  bahasa.kini = bahasa.kini === 'id' ? 'en' : 'id';
  try { localStorage.setItem(KUNCI, bahasa.kini); } catch { /* tetap berlaku sampai halaman ditutup */ }
}

/** Teks dalam bahasa yang sedang dipakai. Panggil saat menampilkan, bukan di konstanta modul, supaya ikut berganti. Pasangan [id, en] dari data dipakai dengan tr(...pasangan). */
export const tr = (id, en) => bahasa.kini === 'en' ? en : id;
export const angka = n => n.toLocaleString(tr('id-ID', 'en-US'));
