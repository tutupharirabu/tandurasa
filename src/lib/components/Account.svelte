<script>
  import { tick, untrack } from 'svelte';
  import { akun } from '../state/account.svelte.js';
  import { tr } from '../i18n/language.svelte.js';
  import { kebun } from '../state/garden.svelte.js';
  import { judulPetak } from '../i18n/names.js';
  import { BUNGA_UMUM, namaUmum } from '../domain/community.js';
  import { beri } from '../state/toast.svelte.js';
  import Dialog from './Dialog.svelte';

  // Tiga isi: kode yang sudah ada, membuat kode baru, atau memasukkan kode dari perangkat lain.
  let { masuk = false, onmasuk = undefined, onclose } = $props();
  let mengetik = $state(untrack(() => masuk)), keluar = $state(false), sibuk = $state(false), teks = $state(''), salah = $state(''), kotak = $state();

  async function kerjakan(fn) { if (sibuk) return false; sibuk = true; salah = ''; salah = await fn() ?? ''; sibuk = false; return !salah; }
  async function buka(e, tutup) {
    e.preventDefault(); if (!teks.trim()) { salah = tr('Masukkan kodemu dulu.', 'Enter your garden code first.'); kotak.focus(); return; }
    if (await kerjakan(() => akun.masuk(teks))) { tutup(); beri(tr('Kebunmu sudah tersambung di perangkat ini.', 'Your garden is connected on this device now.')); onmasuk?.(); } else kotak.focus();
  }
  async function salin() { try { await navigator.clipboard.writeText(akun.kode); beri(tr('Kode kebun disalin.', 'Garden code copied.')); } catch { salah = tr('Kode tidak bisa disalin otomatis. Tandai kodenya, lalu salin sendiri.', "Couldn't copy the code automatically. Select it, then copy it yourself."); } }
  async function gantiKe(v) { mengetik = v; salah = ''; if (v) { await tick(); kotak.focus(); } }
  // Tombol pembukanya (Ingat) hilang begitu kodenya jadi, jadi fokus dipindah ke almanak di belakangnya atau ke isi halaman.
  async function tertutup() { onclose(); await tick(); if (document.activeElement === document.body) document.querySelector('dialog[open] .tutup, #view')?.focus({ preventScroll: true }); }
</script>

<Dialog id="akun" judul="a-title" onclose={tertutup}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
    <div class="akun">
      {#if akun.kode && !mengetik && keluar}
        <h2 id="a-title">{tr('Keluar dari perangkat ini?', 'Sign out on this device?')}</h2>
        <p>{tr('Kebun di perangkat ini dikosongkan, tapi tetap tersimpan permanen. Untuk membukanya lagi, kamu butuh kode', "This device gets cleared, but your garden stays saved for good. To open it again, you'll need the code")} <strong>{akun.kode}</strong>.</p>
        <p>{tr('Foto asal bunga hanya ada di perangkat ini, jadi ikut terhapus.', "The original photos of your flowers live only on this device, so they get removed too.")}</p>
        <div class="aksi">
          <button type="button" class="btn" disabled={sibuk} onclick={async () => { if (await kerjakan(() => akun.keluar())) { tutup(); beri(tr('Kamu sudah keluar. Kebunmu aman dengan kodenya.', "You're signed out. Your garden is safe with its code.")); } }}>{tr('Keluar', 'Sign out')}</button>
          <button type="button" class="btn alt" onclick={() => { keluar = false; salah = ''; }}>{tr('Batal', 'Cancel')}</button>
        </div>
      {:else if akun.kode && !mengetik}
        <h2 id="a-title">{tr('Kode kebunmu', 'Your garden code')}</h2>
        <output class="kode">{akun.kode}</output>
        <p>{tr('Masukkan kode ini di perangkat lain untuk membuka kebun yang sama. Simpan baik-baik: siapa pun yang punya kodenya bisa membuka kebunmu, dan kode yang hilang tidak bisa dibuat ulang.', "Use this code on another device to open the same garden. Keep it safe: anyone with the code can open your garden, and a lost code can't be made again.")}</p>
        <div class="aksi"><button type="button" class="btn" onclick={salin}>{tr('Salin kode', 'Copy code')}</button><button type="button" class="link" onclick={() => { keluar = true; salah = ''; }}>{tr('Keluar dari perangkat ini', 'Sign out on this device')}</button></div>
        <section class="umum">
          <h3>{tr('Taman bersama', 'Community garden')}</h3>
          <p>{akun.sembunyi ? tr('Pengelola menyembunyikan kebunmu dari Taman bersama.', 'A moderator hid your garden from the Community garden.') : akun.tampil ? tr(`Kebunmu tampil untuk semua orang sebagai "${judulPetak(namaUmum(kebun.nama))}".`, `Your garden is visible to everyone as "${judulPetak(namaUmum(kebun.nama))}".`) : tr('Kebunmu belum tampil. Hanya yang punya kodenya yang bisa melihatnya.', "Your garden isn't shown yet. Only people with the code can see it.")}</p>
          <p class="catat">{tr('Yang ikut tampil hanya', 'The only things shown are')} {namaUmum(kebun.nama) ? tr(`nama "${namaUmum(kebun.nama)}"`, `the name "${namaUmum(kebun.nama)}"`) : tr('petak tanpa nama', 'an unnamed plot')}{tr(` dan ${BUNGA_UMUM} bunga terbarumu.`, ` and your ${BUNGA_UMUM} newest flowers.`)} {tr('Foto, buket, kartu, dan nama yang kamu berikan ke bunga tidak ditampilkan.', 'Photos, your bouquet, its card, and the names you gave your flowers stay hidden.')}</p>
          <!-- Tidak memakai disabled: tombol yang mati sesaat kehilangan fokus papan ketik. -->
          <button type="button" class="btn alt" aria-disabled={sibuk} onclick={() => kerjakan(() => akun.tampilkan(!akun.tampil))}>{akun.tampil ? tr('Sembunyikan kebunku', 'Hide my garden') : tr('Tampilkan kebunku', 'Show my garden')}</button>
        </section>
      {:else if mengetik}
        <h2 id="a-title">{tr('Buka kebun dengan kode', 'Open a garden with its code')}</h2>
        <p>{tr('Bunga yang sudah ada di perangkat ini digabung ke kebun itu.', 'Flowers already on this device get merged into that garden.')}</p>
        <form class="kolom" novalidate onsubmit={e => buka(e, tutup)}>
          <div><label class="label" for="kode">{tr('Kode kebun', 'Garden code')}</label><input class="teks" id="kode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" placeholder="MEKAR-XXXX-XXXX-XXXX" aria-describedby="a-salah" bind:value={teks} bind:this={kotak} oninput={() => { salah = ''; }}></div>
          <div class="aksi"><button class="btn" disabled={sibuk}>{sibuk ? tr('Membuka…', 'Opening…') : tr('Buka kebun', 'Open garden')}</button>{#if !akun.berakhir}<button type="button" class="link" onclick={() => gantiKe(false)}>{tr('Belum punya kode', "Don't have a code yet")}</button>{/if}</div>
        </form>
      {:else}
        <h2 id="a-title">{tr('Simpan kebun permanen', 'Save your garden for good')}</h2>
        <p>{tr('Sekarang kebunmu hanya ada di peramban ini. Dengan kode kebun, kamu bisa membukanya lagi di perangkat lain, tanpa email dan tanpa kata sandi. Setelah itu, kebunmu juga bisa kamu tampilkan di Taman bersama.', "Right now your garden only lives in this browser. With a garden code, you can open it again on another device, with no email and no password. After that, you can also show it in the Community garden.")}</p>
        <p class="catat">{tr('Yang dikirim ke server: nama panggilan, bunga, isi almanak, dan buket beserta tulisan kartunya. Fotomu tidak dikirim. Selengkapnya di', "What goes to the server: your nickname, flowers, almanac, and bouquet, including its card message. Your photos aren't sent. Details in")} <a href="/privacy" target="_blank">{tr('kebijakan privasi', 'the privacy policy')}</a>.</p>
        <div class="aksi"><button type="button" class="btn" disabled={sibuk} onclick={() => kerjakan(() => akun.buat())}>{sibuk ? tr('Menyimpan…', 'Saving…') : tr('Buat kode kebun', 'Create a garden code')}</button><button type="button" class="link" onclick={() => gantiKe(true)}>{tr('Sudah punya kode', 'I already have a code')}</button></div>
      {/if}
      <p class="salah" id="a-salah" role="alert">{salah}</p>
    </div>
  {/snippet}
</Dialog>
