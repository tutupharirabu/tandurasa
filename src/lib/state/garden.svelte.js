/* Kebun, buket, dan penyimpanannya di peramban. Isinya selalu diganti utuh, tidak diubah di tempat,
   jadi riwayat buket cukup menyimpan rujukan ke isi yang lama. */
import { goto } from '$app/navigation';
import { page } from '$app/state';
import * as A from '../domain/almanac.js';
import { tr } from '../i18n/language.svelte.js';
import { clamp, tata } from '../flowers/bouquet.js';
import { sebut } from '../i18n/names.js';
import { KEY, KEY_LAMA, MAX, cleanState, emptyB, uid } from '../domain/storage.js';
import { beri, basi } from './toast.svelte.js';

class Kebun {
  flowers = $state.raw([]);
  bouquet = $state.raw(emptyB());
  nama = $state('');
  almanak = $state.raw(A.emptyA()); // jenis yang pernah didapat, tetap ada walau bunganya dicabut atau melebur
  sinkron = $state.raw(null); // catatan isi terakhir yang sama dengan server, null kalau belum pernah masuk
  sesudahSimpan = null; // diisi account.svelte.js
  saveBad = $state(false);
  // Bunga yang dicabut bisa dikembalikan satu per satu selama halaman masih terbuka.
  bin = $state.raw([]);
  notice = '';
  tunas = null; // id bunga yang baru ditanam, untuk animasi tumbuh

  constructor() {
    let raw; try { raw = localStorage.getItem(KEY) ?? localStorage.getItem(KEY_LAMA); } catch { this.saveBad = true; return; }
    if (!raw) return;
    const keepBroken = () => { try { localStorage.setItem(KEY + '.rusak', raw); } catch { /* salinan ini hanya cadangan */ } };
    try {
      const d = JSON.parse(raw); if (!d || !Array.isArray(d.flowers)) throw 0;
      const [o, lost] = cleanState(d); Object.assign(this, o);
      // Tanpa catatan sinkron, bunga yang rusak di sini diambil lagi dari server, bukan dianggap dicabut.
      if (lost) { this.sinkron = null; this.notice = tr(lost + ' bunga di simpananmu rusak dan dilewati. Sisanya aman.', lost + (lost === 1 ? ' flower' : ' flowers') + ' in your saved garden ' + (lost === 1 ? 'was' : 'were') + ' damaged and skipped. The rest is safe.'); keepBroken(); }
    } catch { this.notice = tr('Simpanan kebunmu tidak terbaca, jadi kebun mulai dari kosong.', "We couldn't read your saved garden, so you're starting with an empty one."); keepBroken(); }
  }
  cari(id) { return this.flowers.find(f => f.id === id); }
  // Catatan sinkron ditulis bersama isinya, supaya dua tab tidak pernah memasangkan catatan baru dengan isi lama.
  tulis() {
    const { flowers, bouquet, nama, sinkron, almanak } = this;
    try { localStorage.setItem(KEY, JSON.stringify({ flowers, bouquet, nama, sinkron, almanak })); this.saveBad = false; } catch { this.saveBad = true; }
    return !this.saveBad;
  }
  simpan() { const ok = this.tulis(); this.sesudahSimpan?.(); return ok; }
  tanam(f) {
    const n = { id: uid(), ...f }, lama = this.almanak.isi.length; this.flowers = [...this.flowers, n]; this.tunas = n.id; this.almanak = A.catat(this.almanak, n); const ok = this.simpan(), baru = this.almanak.isi.length > lama;
    // Tanpa gulir otomatis: halaman kebun sendiri yang menggulir ke bunga barunya.
    if (page.url.pathname !== '/garden') goto('/garden', { reset: false });
    beri(tr(sebut(n.name) + (!ok ? ' ditanam, tapi belum tersimpan.' : baru ? ' ditanam di kebunmu dan masuk almanak.' : ' ditanam di kebunmu.'), 'You planted ' + sebut(n.name) + (!ok ? ", but it isn't saved yet." : baru ? ' in your garden and added it to your almanac.' : ' in your garden.')));
  }
  /** Kedua induk habis dan hasilnya langsung tumbuh dalam satu simpanan, jadi memuat ulang halaman tidak memberi undian baru. @returns id bunga hasilnya */
  lebur(f, induk) {
    const n = { id: uid(), ...f }; this.flowers = [...this.flowers.filter(x => !induk.includes(x.id)), n]; this.tunas = n.id; this.almanak = A.catat(this.almanak, n); this.simpan(); return n.id;
  }
  namai(id, name) { const f = this.cari(id); return !f || f.name === name ? id : this.#ubah(f, { name }); }
  /** Mencatat jenis bunga foto lama yang dulu boleh ditanam tanpa jenis. */
  kenalkan(id, { slug = null, jenis }) { const f = this.cari(id); if (!f) return; this.#ubah(f, { slug, ...(jenis && { jenis }) }); beri(tr('Jenis ' + sebut(f.name) + ' sudah dicatat.', "We've recorded the species for " + sebut(f.name) + '.')); }
  // Antar perangkat bunga hanya dibandingkan lewat id, jadi yang isinya berubah mendapat id baru.
  #ubah(f, isi) {
    const n = { ...f, ...isi, id: uid() }; this.flowers = this.flowers.map(x => x === f ? n : x); if (this.tunas === f.id) this.tunas = n.id; this.almanak = A.catat(this.almanak, n); this.simpan(); return n.id;
  }
  cabut(id) {
    const i = this.flowers.findIndex(f => f.id === id); if (i < 0) return; const f = this.flowers[i];
    this.flowers = this.flowers.toSpliced(i, 1); this.bin = [...this.bin, [[i, f]]]; this.simpan();
    beri(tr(sebut(f.name) + ' dicabut.', 'Removed ' + sebut(f.name) + '.'), tr('Tanam lagi', 'Undo'), () => this.kembalikan());
  }
  kosongkan() {
    this.bin = [...this.bin, this.flowers.map((f, i) => [i, f])]; this.flowers = []; this.simpan();
    beri(tr('Kebun dikosongkan.', 'Your garden is now empty.'), tr('Tanam lagi', 'Undo'), () => this.kembalikan());
  }
  kembalikan() {
    const b = this.bin.at(-1); if (!b) return; this.bin = this.bin.slice(0, -1);
    const fl = [...this.flowers]; b.forEach(([i, f]) => fl.splice(i, 0, f)); this.flowers = fl; this.simpan();
    const nama = b.length > 1 ? '' : sebut(b[0][1].name);
    beri(tr(b.length > 1 ? b.length + ' bunga ditanam lagi.' : nama + ' ditanam lagi.', b.length > 1 ? 'You planted ' + b.length + ' flowers again.' : 'You planted ' + nama + ' again.'));
  }
}
export const kebun = new Kebun();

class Rangkaian {
  sel = $state(-1);
  past = $state.raw([]);
  next = $state.raw([]);

  // Teks kartu hanya ikut disimpan oleh "Mulai lagi", supaya mengurungkan geseran bunga tidak menghapus tulisan.
  #potret(kartu) { const { items, paper, tissue, card } = kebun.bouquet; return kartu ? { items, paper, tissue, card } : { items, paper, tissue }; }
  catat(kartu) { this.past = [...this.past, this.#potret(kartu)].slice(-60); this.next = []; basi('buket'); }
  ubah(isi) { kebun.bouquet = { ...kebun.bouquet, ...isi }; return kebun.simpan(); }
  urungkan() { if (!this.past.length) return; const p = this.past.at(-1); this.past = this.past.slice(0, -1); this.next = [...this.next, this.#potret(p.card)]; this.#pulihkan(p); }
  ulangi() { if (!this.next.length) return; const p = this.next.at(-1); this.next = this.next.slice(0, -1); this.past = [...this.past, this.#potret(p.card)]; this.#pulihkan(p); }
  #pulihkan(p) { basi('buket'); this.sel = -1; this.ubah(p); }

  tambah(f, at) {
    const I = kebun.bouquet.items; if (I.length >= MAX) { beri(tr('Buketnya sudah penuh, paling banyak ' + MAX + ' tangkai. Buang satu dulu untuk menambah.', 'Your bouquet is full. It holds up to ' + MAX + ' stems, so remove one to make room.')); return; }
    const b = { fid: f.id, name: f.name, o: f.origin, g: f.g, x: 500, y: 395, s: 1, r: 0 }; // yang dijatuhkan sendiri tetap di tempat jatuhnya
    this.catat(); this.ubah({ items: tata([...I, at ? clamp({ ...b, ...at, m: true }) : b]) }); this.sel = I.length;
  }
  buang(k) { this.catat(); this.ubah({ items: tata(kebun.bouquet.items.toSpliced(k, 1)) }); this.sel = -1; }
  mulaiLagi() {
    this.catat(true); this.ubah({ items: [], card: emptyB().card }); this.sel = -1;
    beri(tr('Buket dikosongkan.', 'Bouquet cleared.'), tr('Kembalikan', 'Undo'), () => this.urungkan(), 'buket');
  }
}
export const rangkaian = new Rangkaian();

class Persilangan {
  a = $state(null);
  b = $state(null);
  slot = $state('a');
  kid = $state.raw(null);
  name = $state('');

  // dipanggil dari kartu detail: bunga ini jadi induk pertama
  mulai(id) { this.a = id; if (this.b === id) this.b = null; this.slot = 'b'; this.kid = null; }
}
export const persilangan = new Persilangan();
