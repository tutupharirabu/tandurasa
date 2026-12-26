export const toast = $state({ n: 0, on: false, msg: '', label: '', fn: null, tag: '' });

let tt;
export function beri(msg, label = '', fn = null, tag = '') {
  Object.assign(toast, { n: toast.n + 1, on: true, msg, label, fn, tag });
  clearTimeout(tt); tt = setTimeout(() => { toast.on = false; }, fn ? 7000 : 3800);
}
// Tawaran bertanda (misalnya "Kembalikan" di buket) hanya berlaku selama belum ada perubahan lagi.
export const basi = tag => { if (toast.tag === tag) toast.on = false; };
