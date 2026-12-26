/* Kebun permanen lewat kode kebun. Peramban tetap sumber utama: tanpa kode atau tanpa jaringan, semuanya jalan seperti biasa. */
import { kebun, persilangan, rangkaian } from './kebun.svelte.js';
import { emptyB } from './simpanan.js';
import { beda, catatan, gabung, tanpaFoto } from './sinkron.js';
import { beri } from './toast.svelte.js';

const kirim = (url, method, isi) => fetch(url, { method, headers: { 'content-type': 'application/json' }, body: isi && JSON.stringify(isi) });

class Akun {
  kode = $state(null);          // null kalau perangkat ini belum masuk
  keadaan = $state('sama');     // 'sama' | 'mengirim' | 'tertunda' | 'kebesaran'
  berakhir = $state(false);     // pernah masuk di perangkat ini, tapi sesinya sudah habis
  tampil = $state(false);       // kebun ini terlihat di Taman bersama
  sembunyi = $state(false);     // disembunyikan pengelola
  #jalan = null; #ulang = false; #tunda = null;

  mulai() {
    kebun.sesudahSimpan = () => { if (this.kode) this.#jadwalkan(1500); };
    const lihat = () => { if (document.visibilityState === 'visible' ? this.kode : this.#tunda) this.sinkronkan(); }, daring = () => { if (this.kode || kebun.sinkron) this.sinkronkan(); };
    document.addEventListener('visibilitychange', lihat); addEventListener('online', daring); this.sinkronkan();
    return () => { kebun.sesudahSimpan = null; clearTimeout(this.#tunda); document.removeEventListener('visibilitychange', lihat); removeEventListener('online', daring); };
  }
  #jadwalkan(ms) { if (this.keadaan === 'sama') this.keadaan = 'mengirim'; clearTimeout(this.#tunda); this.#tunda = setTimeout(() => this.sinkronkan(), ms); }

  /** Satu putaran berjalan pada satu waktu. Yang datang di tengah jalan diulang sesudahnya. */
  sinkronkan() {
    clearTimeout(this.#tunda); this.#tunda = null;
    if (this.#jalan) { this.#ulang = true; return this.#jalan; }
    return this.#jalan = (async () => {
      try { do { this.#ulang = false; await this.#putaran(); } while (this.#ulang); } catch { this.#gagal(); } finally { this.#jalan = null; }
    })();
  }
  #gagal() { if (!this.kode && !kebun.sinkron) return; this.keadaan = 'tertunda'; clearTimeout(this.#tunda); this.#tunda = setTimeout(() => this.sinkronkan(), 30000); }

  async #putaran() {
    for (let coba = 0; coba < 5; coba++) {
      const r = await fetch('/api/kebun'); if (!r.ok) throw r.status;
      if (r.status === 204) { this.kode = null; this.berakhir = !!kebun.sinkron; return; }
      const s = await r.json(), dasar = kebun.sinkron?.id === s.id ? kebun.sinkron : null, hasil = gabung(dasar, kebun, s.isi);
      this.kode = s.kode; this.berakhir = false; this.tampil = s.tampil; this.sembunyi = s.sembunyi;
      if (beda(hasil, kebun)) {
        if (hasil.bouquet !== kebun.bouquet) {
          // Buket yang tergeser saat pertama masuk masih bisa diambil lewat Urungkan.
          if (!dasar && kebun.bouquet.items.length) { rangkaian.catat(true); beri('Buket dari kebun permanenmu dipakai. Buket sebelumnya bisa diambil lagi dengan Urungkan di layar Buket.'); }
          rangkaian.sel = -1;
        }
        Object.assign(kebun, hasil); kebun.tulis();
      }
      if (beda(hasil, s.isi)) {
        const p = await kirim('/api/kebun', 'PUT', { versi: s.versi, isi: tanpaFoto(hasil) });
        if (p.status === 409) continue; // perangkat lain lebih dulu: ambil lagi, gabung lagi
        if (p.status === 413) { this.keadaan = 'kebesaran'; return; }
        if (!p.ok) throw p.status;
      }
      kebun.sinkron = catatan(s.id, hasil); kebun.tulis(); if (!this.#tunda) this.keadaan = 'sama'; return;
    }
    throw 409;
  }

  /** @returns pesan salah, atau undefined kalau berhasil */
  async buat() {
    const isi = tanpaFoto(kebun);
    try {
      const r = await kirim('/api/kebun', 'POST', { isi }); if (!r.ok) return PESAN[r.status] ?? PESAN.lain;
      const s = await r.json(); this.kode = s.kode; this.berakhir = false; this.keadaan = 'sama'; kebun.sinkron = catatan(s.id, isi); kebun.tulis(); this.sinkronkan();
    } catch { return PESAN.lain; }
  }
  async masuk(kode) {
    try { const r = await kirim('/api/masuk', 'POST', { kode }); if (!r.ok) return PESAN[r.status] ?? PESAN.lain; } catch { return PESAN.lain; }
    await this.sinkronkan(); if (!this.kode) return PESAN.lain;
  }
  async tampilkan(ya) {
    try { const r = await kirim('/api/taman', ya ? 'PUT' : 'DELETE'); if (!r.ok) throw r.status; } catch { return ya ? 'Kebunmu belum bisa ditampilkan. Periksa sambungan internet, lalu coba lagi.' : 'Kebunmu masih tampil karena server tidak bisa dihubungi. Coba lagi nanti.'; }
    this.tampil = ya; await this.sinkronkan();
  }
  /** Perangkat ini dikosongkan, jadi semuanya harus sudah sampai di server dulu. */
  async keluar() {
    await this.sinkronkan(); if (this.keadaan !== 'sama') return 'Masih ada perubahan yang belum terkirim. Periksa sambungan internet, lalu coba lagi.';
    try { const r = await kirim('/api/masuk', 'DELETE'); if (!r.ok) return PESAN.lain; } catch { return PESAN.lain; }
    this.kode = null; this.berakhir = this.tampil = this.sembunyi = false; clearTimeout(this.#tunda); this.#tunda = null;
    Object.assign(kebun, { flowers: [], bouquet: emptyB(), nama: '', sinkron: null, bin: [] }); kebun.tulis();
    Object.assign(rangkaian, { sel: -1, past: [], next: [] }); Object.assign(persilangan, { a: null, b: null, slot: 'a', kid: null });
  }
}
const PESAN = {
  400: 'Kodenya belum lengkap. Isinya 12 huruf dan angka setelah MEKAR.', 404: 'Kode itu tidak ditemukan. Periksa lagi hurufnya.', 413: 'Kebunmu terlalu besar untuk disimpan permanen.',
  429: 'Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.', lain: 'Server tidak bisa dihubungi. Kebunmu tetap aman di peramban ini, coba lagi nanti.'
};
export const akun = new Akun();
