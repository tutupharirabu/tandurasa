<script>
  import { onDestroy, onMount } from 'svelte';
  import { tr } from '../i18n/language.svelte.js';
  import { poster } from '../flowers/bouquet.js';
  import { kebun, rangkaian } from '../state/garden.svelte.js';
  import { sebut } from '../i18n/names.js';
  import Dialog from './Dialog.svelte';

  let { onclose } = $props();
  let jadi = $state(), beres = $state(), pesan = $state(''), potong = $state(false), t;
  const kartu = $derived(kebun.bouquet.card);
  const gambar = () => { if (jadi) potong = poster(jadi, kebun.bouquet, kebun.bouquet.card, { untuk: tr('Untuk', 'To'), dari: tr('Dari', 'From'), lain: n => tr(n + ' lainnya', n + ' more'), nama: sebut }); };
  onMount(() => { gambar(); Promise.all([document.fonts.load('34px "Young Serif"'), document.fonts.load('600 24px "Schibsted Grotesk"')]).then(gambar, () => {}); });
  onDestroy(() => clearTimeout(t));

  const tulis = k => e => {
    pesan = rangkaian.ubah({ card: { ...kartu, [k]: e.target.value } }) ? '' : tr('Tulisan ini belum tersimpan di peramban. Simpan gambarnya sebelum menutup halaman.', "This text isn't saved in your browser yet. Save the image before you close this page.");
    clearTimeout(t); t = setTimeout(gambar, 160);
  };
  function simpan(e) {
    e.preventDefault(); clearTimeout(t); gambar();
    jadi.toBlob(b => {
      if (!b) { pesan = tr('Gambar gagal dibuat. Coba simpan sekali lagi.', "We couldn't make the image. Try saving once more."); return; }
      const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'buket-tandurasa.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000);
      pesan = tr('Buketmu selesai. Gambarnya ada di folder unduhan: buket-tandurasa.png', 'Your bouquet is ready. The image is in your Downloads folder: buket-tandurasa.png'); beres?.scrollIntoView({ block: 'nearest' });
    }, 'image/png');
  }
</script>

<Dialog judul="c-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label={tr('Tutup', 'Close')}>×</button>
    <div class="kartu">
      <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role (hasil gambar, bukan kontrol) -->
      <div class="lihat"><canvas bind:this={jadi} role="img" aria-label={tr('Hasil buket dengan kartu', 'Your bouquet with its card')}></canvas></div>
      <form onsubmit={simpan}>
        <h2 id="c-title">{tr('Kartu untuk buketmu', 'Card for your bouquet')}</h2>
        <div><label class="label" for="to">{tr('Untuk', 'To')}</label><input class="teks" id="to" maxlength="24" autocomplete="off" value={kartu.to} oninput={tulis('to')}></div>
        <div>
          <label class="label" for="msg">{tr('Pesan', 'Message')}</label><textarea class="teks" id="msg" maxlength="140" aria-describedby="sisa" value={kartu.msg} oninput={tulis('msg')}></textarea>
          <p class="catat" id="sisa">{potong ? tr('Pesannya terlalu tinggi untuk kartu, jadi akhirnya terpotong. Kurangi barisnya.', "The message is too tall for the card, so it got cut off at the end. Try using fewer lines.") : tr(kartu.msg.length + ' dari 140 karakter. Kartu boleh dikosongkan.', kartu.msg.length + ' of 140 characters. You can leave the card blank.')}</p>
        </div>
        <div><label class="label" for="from">{tr('Dari', 'From')}</label><input class="teks" id="from" maxlength="24" autocomplete="off" value={kartu.from} oninput={tulis('from')}></div>
        <div class="aksi"><button class="btn big">{tr('Simpan gambar', 'Save image')}</button><button type="button" class="btn alt big" onclick={tutup}>{tr('Ubah rangkaian', 'Edit bouquet')}</button></div>
        <p id="beres" role="status" bind:this={beres}>{pesan}</p>
      </form>
    </div>
  {/snippet}
</Dialog>
