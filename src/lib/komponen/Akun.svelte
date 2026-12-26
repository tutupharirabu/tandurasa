<script>
  import { tick, untrack } from 'svelte';
  import { akun } from '../akun.svelte.js';
  import { kebun } from '../kebun.svelte.js';
  import { BUNGA_UMUM, judulPetak, namaUmum } from '../taman.js';
  import { beri } from '../toast.svelte.js';
  import Dialog from './Dialog.svelte';

  // Tiga isi: kode yang sudah ada, membuat kode baru, atau memasukkan kode dari perangkat lain.
  let { masuk = false, onmasuk = undefined, onclose } = $props();
  let mengetik = $state(untrack(() => masuk)), keluar = $state(false), sibuk = $state(false), teks = $state(''), salah = $state(''), kotak = $state();

  async function kerjakan(fn) { if (sibuk) return false; sibuk = true; salah = ''; salah = await fn() ?? ''; sibuk = false; return !salah; }
  async function buka(e, tutup) {
    e.preventDefault(); if (!teks.trim()) { salah = 'Masukkan kodemu dulu.'; kotak.focus(); return; }
    if (await kerjakan(() => akun.masuk(teks))) { tutup(); beri('Kebunmu sudah tersambung di perangkat ini.'); onmasuk?.(); } else kotak.focus();
  }
  async function salin() { try { await navigator.clipboard.writeText(akun.kode); beri('Kode kebun disalin.'); } catch { salah = 'Kode tidak bisa disalin otomatis. Tandai kodenya, lalu salin sendiri.'; } }
  async function gantiKe(v) { mengetik = v; salah = ''; if (v) { await tick(); kotak.focus(); } }
</script>

<Dialog id="akun" judul="a-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
    <div class="akun">
      {#if akun.kode && !mengetik && keluar}
        <h2 id="a-title">Keluar dari perangkat ini?</h2>
        <p>Kebun di perangkat ini dikosongkan, tapi tetap tersimpan permanen. Untuk membukanya lagi, kamu butuh kode <strong>{akun.kode}</strong>.</p>
        <p>Foto asal bunga hanya ada di perangkat ini, jadi ikut terhapus.</p>
        <div class="aksi">
          <button type="button" class="btn" disabled={sibuk} onclick={async () => { if (await kerjakan(() => akun.keluar())) { tutup(); beri('Kamu sudah keluar. Kebunmu aman dengan kodenya.'); } }}>Keluar</button>
          <button type="button" class="btn alt" onclick={() => { keluar = false; salah = ''; }}>Batal</button>
        </div>
      {:else if akun.kode && !mengetik}
        <h2 id="a-title">Kode kebunmu</h2>
        <output class="kode">{akun.kode}</output>
        <p>Masukkan kode ini di perangkat lain untuk membuka kebun yang sama. Simpan baik-baik: siapa pun yang punya kodenya bisa membuka kebunmu, dan kode yang hilang tidak bisa dibuat ulang.</p>
        <div class="aksi"><button type="button" class="btn" onclick={salin}>Salin kode</button><button type="button" class="link" onclick={() => { keluar = true; salah = ''; }}>Keluar dari perangkat ini</button></div>
        <section class="umum">
          <h3>Taman bersama</h3>
          <p>{akun.sembunyi ? 'Pengelola menyembunyikan kebunmu dari Taman bersama.' : akun.tampil ? `Kebunmu tampil untuk semua orang sebagai "${judulPetak(namaUmum(kebun.nama))}".` : 'Kebunmu belum tampil. Hanya yang punya kodenya yang bisa melihatnya.'}</p>
          <p class="catat">Yang ikut tampil hanya {namaUmum(kebun.nama) ? `nama "${namaUmum(kebun.nama)}"` : 'petak tanpa nama'} dan {BUNGA_UMUM} bunga terbarumu. Foto, buket, kartu, dan nama yang kamu berikan ke bunga tidak ditampilkan.</p>
          <!-- Tidak memakai disabled: tombol yang mati sesaat kehilangan fokus papan ketik. -->
          <button type="button" class="btn alt" aria-disabled={sibuk} onclick={() => kerjakan(() => akun.tampilkan(!akun.tampil))}>{akun.tampil ? 'Sembunyikan kebunku' : 'Tampilkan kebunku'}</button>
        </section>
      {:else if mengetik}
        <h2 id="a-title">Buka kebun dengan kode</h2>
        <p>Bunga yang sudah ada di perangkat ini digabung ke kebun itu.</p>
        <form class="kolom" novalidate onsubmit={e => buka(e, tutup)}>
          <div><label class="label" for="kode">Kode kebun</label><input class="teks" id="kode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" placeholder="MEKAR-XXXX-XXXX-XXXX" aria-describedby="a-salah" bind:value={teks} bind:this={kotak} oninput={() => { salah = ''; }}></div>
          <div class="aksi"><button class="btn" disabled={sibuk}>{sibuk ? 'Membuka…' : 'Buka kebun'}</button>{#if !akun.berakhir}<button type="button" class="link" onclick={() => gantiKe(false)}>Belum punya kode</button>{/if}</div>
        </form>
      {:else}
        <h2 id="a-title">Simpan kebun permanen</h2>
        <p>Sekarang kebunmu hanya ada di peramban ini. Dengan kode kebun, kamu bisa membukanya lagi di perangkat lain, tanpa email dan tanpa kata sandi. Setelah itu, kebunmu juga bisa kamu tampilkan di Taman bersama.</p>
        <p class="catat">Yang dikirim ke server: nama panggilan, bunga, dan buket beserta tulisan kartunya. Fotomu tidak dikirim. Selengkapnya di <a href="/privasi" target="_blank">kebijakan privasi</a>.</p>
        <div class="aksi"><button type="button" class="btn" disabled={sibuk} onclick={() => kerjakan(() => akun.buat())}>{sibuk ? 'Menyimpan…' : 'Buat kode kebun'}</button><button type="button" class="link" onclick={() => gantiKe(true)}>Sudah punya kode</button></div>
      {/if}
      <p class="salah" id="a-salah" role="alert">{salah}</p>
    </div>
  {/snippet}
</Dialog>
