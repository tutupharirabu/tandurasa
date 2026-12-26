// Tautan versi lama memakai hash (#/kebun). Diubah sebelum router membaca alamat.
const lama = location.hash.match(/^#\/(taman|kebun|foto|silang|buket)$/);
if (lama) history.replaceState(history.state, '', '/' + lama[1]);

// SvelteKit menyembunyikan isi error dari layar. "no-webgl2" diteruskan karena punya pesan sendiri di (layar)/+layout.svelte.
export function handleError({ error }) {
  console.error(error);
  return { message: error?.message === 'no-webgl2' ? error.message : 'gagal' };
}
