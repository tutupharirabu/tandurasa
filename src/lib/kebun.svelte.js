/* Kebun, buket, dan penyimpanannya di peramban. Isinya selalu diganti utuh, tidak diubah di tempat,
   jadi riwayat buket cukup menyimpan rujukan ke isi yang lama. */
import { goto } from '$app/navigation';
import { page } from '$app/state';
import { spot, clamp } from './bunga/bouquet.js';
import { KEY, KEY_LAMA, MAX, cleanState, emptyB, uid } from './simpanan.js';
import { beri, basi } from './toast.svelte.js';

class Kebun {
  flowers = $state.raw([]);
  bouquet = $state.raw(emptyB());
  nama = $state('');
  sinkron = $state.raw(null); // catatan isi terakhir yang sama dengan server, null kalau belum pernah masuk
  sesudahSimpan = null; // diisi akun.svelte.js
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
      if (lost) { this.sinkron = null; this.notice = lost + ' bunga di simpananmu rusak dan dilewati. Sisanya aman.'; keepBroken(); }
    } catch { this.notice = 'Simpanan kebunmu tidak terbaca, jadi kebun mulai dari kosong.'; keepBroken(); }
  }
  cari(id) { return this.flowers.find(f => f.id === id); }
  // Catatan sinkron ditulis bersama isinya, supaya dua tab tidak pernah memasangkan catatan baru dengan isi lama.
  tulis() {
    const { flowers, bouquet, nama, sinkron } = this;
    try { localStorage.setItem(KEY, JSON.stringify({ flowers, bouquet, nama, sinkron })); this.saveBad = false; } catch { this.saveBad = true; }
    return !this.saveBad;
  }
  simpan() { const ok = this.tulis(); this.sesudahSimpan?.(); return ok; }
  tanam(f) {
    const n = { id: uid(), ...f }; this.flowers = [...this.flowers, n]; this.tunas = n.id; const ok = this.simpan();
    // Tanpa gulir otomatis: halaman kebun sendiri yang menggulir ke bunga barunya.
    if (page.url.pathname !== '/kebun') goto('/kebun', { reset: false });
    beri(n.name + (ok ? ' ditanam di kebunmu.' : ' ditanam, tapi belum tersimpan.'));
  }
  /** Kedua induk habis dan hasilnya langsung tumbuh dalam satu simpanan, jadi memuat ulang halaman tidak memberi undian baru. @returns id bunga hasilnya */
  lebur(f, induk) {
    const n = { id: uid(), ...f }; this.flowers = [...this.flowers.filter(x => !induk.includes(x.id)), n]; this.tunas = n.id; this.simpan(); return n.id;
  }
  // Antar perangkat bunga hanya dibandingkan lewat id, jadi yang berganti nama mendapat id baru.
  namai(id, name) {
    const f = this.cari(id); if (!f || f.name === name) return id;
    const n = { ...f, id: uid(), name }; this.flowers = this.flowers.map(x => x === f ? n : x); if (this.tunas === id) this.tunas = n.id; this.simpan(); return n.id;
  }
  cabut(id) {
    const i = this.flowers.findIndex(f => f.id === id); if (i < 0) return; const f = this.flowers[i];
    this.flowers = this.flowers.toSpliced(i, 1); this.bin = [...this.bin, [[i, f]]]; this.simpan();
    beri(f.name + ' dicabut.', 'Tanam lagi', () => this.kembalikan());
  }
  kosongkan() {
    this.bin = [...this.bin, this.flowers.map((f, i) => [i, f])]; this.flowers = []; this.simpan();
    beri('Kebun dikosongkan.', 'Tanam lagi', () => this.kembalikan());
  }
  kembalikan() {
    const b = this.bin.at(-1); if (!b) return; this.bin = this.bin.slice(0, -1);
    const fl = [...this.flowers]; b.forEach(([i, f]) => fl.splice(i, 0, f)); this.flowers = fl; this.simpan();
    beri(b.length > 1 ? b.length + ' bunga ditanam lagi.' : b[0][1].name + ' ditanam lagi.');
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
    const I = kebun.bouquet.items; if (I.length >= MAX) { beri('Buketnya sudah penuh, paling banyak ' + MAX + ' tangkai. Buang satu dulu untuk menambah.'); return; }
    let p = at; if (!p) { let bd = -1; for (let k = 0; k < MAX * 2; k++) { const q = spot(k), d = I.length ? Math.min(...I.map(i => Math.hypot(i.x - q.x, i.y - q.y))) : 1e3 - k; if (!p || d > bd + 24) { bd = d; p = q; } } }
    this.catat(); this.ubah({ items: [...I, clamp({ fid: f.id, name: f.name, o: f.origin, g: f.g, x: p.x, y: p.y, s: 1, r: (Math.random() - .5) * .5 })] }); this.sel = I.length;
  }
  buang(k) { this.catat(); this.ubah({ items: kebun.bouquet.items.toSpliced(k, 1) }); this.sel = -1; }
  mulaiLagi() {
    this.catat(true); this.ubah({ items: [], card: emptyB().card }); this.sel = -1;
    beri('Buket dikosongkan.', 'Kembalikan', () => this.urungkan(), 'buket');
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
