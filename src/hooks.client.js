// Tautan versi lama memakai hash (#/kebun). Diubah sebelum router membaca alamat. Yang tanpa hash dialihkan `_redirects`.
const BARU = { taman: 'community', kebun: 'garden', foto: 'photo', silang: 'crossbreed', buket: 'bouquet' }, lama = BARU[location.hash.match(/^#\/(taman|kebun|foto|silang|buket)$/)?.[1]];
if (lama) history.replaceState(history.state, '', '/' + lama);

// SvelteKit menyembunyikan isi error dari layar. "no-webgl2" diteruskan karena punya pesan sendiri di (screens)/+layout.svelte.
export function handleError({ error }) {
  console.error(error);
  return { message: error?.message === 'no-webgl2' ? error.message : 'gagal' };
}
