/* Kebun permanen lewat kode kebun. Peramban tetap sumber utama: tanpa kode atau tanpa jaringan, semuanya jalan seperti biasa. */
import { kebun, persilangan, rangkaian } from './garden.svelte.js';
import { emptyA } from '../domain/almanac.js';
import { emptyB } from '../domain/storage.js';
import { beda, catatan, gabung, tanpaFoto } from '../domain/sync.js';
import { beri } from './toast.svelte.js';
import { tr } from '../i18n/language.svelte.js';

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
      const r = await fetch('/api/garden'); if (!r.ok) throw r.status;
      if (r.status === 204) { this.kode = null; this.berakhir = !!kebun.sinkron; return; }
      const s = await r.json(), dasar = kebun.sinkron?.id === s.id ? kebun.sinkron : null, hasil = gabung(dasar, kebun, s.isi);
      this.kode = s.kode; this.berakhir = false; this.tampil = s.tampil; this.sembunyi = s.sembunyi;
      if (beda(hasil, kebun)) {
        if (hasil.bouquet !== kebun.bouquet) {
          // Buket yang tergeser saat pertama masuk masih bisa diambil lewat Urungkan.
          if (!dasar && kebun.bouquet.items.length) { rangkaian.catat(true); beri(tr('Buket dari kebun permanenmu dipakai. Buket sebelumnya bisa diambil lagi dengan Urungkan di layar Buket.', 'The bouquet from your saved garden is now in use. You can bring your earlier bouquet back with Undo on the Bouquet screen.')); }
          rangkaian.sel = -1;
        }
        Object.assign(kebun, hasil); kebun.tulis();
      }
      if (beda(hasil, s.isi)) {
        const p = await kirim('/api/garden', 'PUT', { versi: s.versi, isi: tanpaFoto(hasil) });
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
      const r = await kirim('/api/garden', 'POST', { isi }); if (!r.ok) return tr(...(PESAN[r.status] ?? PESAN.lain));
      const s = await r.json(); this.kode = s.kode; this.berakhir = false; this.keadaan = 'sama'; kebun.sinkron = catatan(s.id, isi); kebun.tulis(); this.sinkronkan();
    } catch { return tr(...PESAN.lain); }
  }
  async masuk(kode) {
    try { const r = await kirim('/api/session', 'POST', { kode }); if (!r.ok) return tr(...(PESAN[r.status] ?? PESAN.lain)); } catch { return tr(...PESAN.lain); }
    await this.sinkronkan(); if (!this.kode) return tr(...PESAN.lain);
  }
  async tampilkan(ya) {
    try { const r = await kirim('/api/community', ya ? 'PUT' : 'DELETE'); if (!r.ok) throw r.status; } catch { return ya ? tr('Kebunmu belum bisa ditampilkan. Periksa sambungan internet, lalu coba lagi.', "Your garden couldn't be shown yet. Check your internet connection, then try again.") : tr('Kebunmu masih tampil karena server tidak bisa dihubungi. Coba lagi nanti.', "Your garden is still shown because we can't reach the server. Try again later."); }
    this.tampil = ya; await this.sinkronkan();
  }
  /** Perangkat ini dikosongkan, jadi semuanya harus sudah sampai di server dulu. */
  async keluar() {
    await this.sinkronkan(); if (this.keadaan !== 'sama') return tr('Masih ada perubahan yang belum terkirim. Periksa sambungan internet, lalu coba lagi.', "Some changes haven't been sent yet. Check your internet connection, then try again.");
    try { const r = await kirim('/api/session', 'DELETE'); if (!r.ok) return tr(...PESAN.lain); } catch { return tr(...PESAN.lain); }
    this.kode = null; this.berakhir = this.tampil = this.sembunyi = false; clearTimeout(this.#tunda); this.#tunda = null;
    Object.assign(kebun, { flowers: [], bouquet: emptyB(), nama: '', sinkron: null, almanak: emptyA(), bin: [] }); kebun.tulis();
    Object.assign(rangkaian, { sel: -1, past: [], next: [] }); Object.assign(persilangan, { a: null, b: null, slot: 'a', kid: null });
  }
}
const PESAN = {
  400: ['Kodenya belum lengkap. Isinya 12 huruf dan angka setelah MEKAR.', "The code isn't complete yet. It has 12 letters and numbers after MEKAR."], 404: ['Kode itu tidak ditemukan. Periksa lagi hurufnya.', "That code wasn't found. Check the letters again."], 413: ['Kebunmu terlalu besar untuk disimpan permanen.', 'Your garden is too big to save for good.'],
  429: ['Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.', 'Too many tries. Wait a minute, then try again.'], lain: ['Server tidak bisa dihubungi. Kebunmu tetap aman di peramban ini, coba lagi nanti.', "The server can't be reached. Your garden is still safe in this browser, so try again later."]
};
export const akun = new Akun();
