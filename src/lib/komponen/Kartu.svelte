<script>
  import { onDestroy, onMount } from 'svelte';
  import { poster } from '../bunga/bouquet.js';
  import { kebun, rangkaian } from '../kebun.svelte.js';
  import Dialog from './Dialog.svelte';

  let { onclose } = $props();
  let jadi = $state(), beres = $state(), pesan = $state(''), potong = $state(false), t;
  const kartu = $derived(kebun.bouquet.card);
  const gambar = () => { if (jadi) potong = poster(jadi, kebun.bouquet, kebun.bouquet.card); };
  onMount(() => { gambar(); Promise.all([document.fonts.load('34px "Young Serif"'), document.fonts.load('600 24px "Schibsted Grotesk"')]).then(gambar, () => {}); });
  onDestroy(() => clearTimeout(t));

  const tulis = k => e => {
    pesan = rangkaian.ubah({ card: { ...kartu, [k]: e.target.value } }) ? '' : 'Tulisan ini belum tersimpan di peramban. Simpan gambarnya sebelum menutup halaman.';
    clearTimeout(t); t = setTimeout(gambar, 160);
  };
  function simpan(e) {
    e.preventDefault(); clearTimeout(t); gambar();
    jadi.toBlob(b => {
      if (!b) { pesan = 'Gambar gagal dibuat. Coba simpan sekali lagi.'; return; }
      const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'buket-tandurasa.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000);
      pesan = 'Buketmu selesai. Gambarnya ada di folder unduhan: buket-tandurasa.png'; beres?.scrollIntoView({ block: 'nearest' });
    }, 'image/png');
  }
</script>

<Dialog judul="c-title" {onclose}>
  {#snippet children(tutup)}
    <button type="button" class="tutup" onclick={tutup} aria-label="Tutup">×</button>
    <div class="kartu">
      <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role (hasil gambar, bukan kontrol) -->
      <div class="lihat"><canvas bind:this={jadi} role="img" aria-label="Hasil buket dengan kartu"></canvas></div>
      <form onsubmit={simpan}>
        <h2 id="c-title">Kartu untuk buketmu</h2>
        <div><label class="label" for="to">Untuk</label><input class="teks" id="to" maxlength="24" autocomplete="off" value={kartu.to} oninput={tulis('to')}></div>
        <div>
          <label class="label" for="msg">Pesan</label><textarea class="teks" id="msg" maxlength="140" aria-describedby="sisa" value={kartu.msg} oninput={tulis('msg')}></textarea>
          <p class="catat" id="sisa">{potong ? 'Pesannya terlalu tinggi untuk kartu, jadi akhirnya terpotong. Kurangi barisnya.' : kartu.msg.length + ' dari 140 karakter. Kartu boleh dikosongkan.'}</p>
        </div>
        <div><label class="label" for="from">Dari</label><input class="teks" id="from" maxlength="24" autocomplete="off" value={kartu.from} oninput={tulis('from')}></div>
        <div class="aksi"><button class="btn big">Simpan gambar</button><button type="button" class="btn alt big" onclick={tutup}>Ubah rangkaian</button></div>
        <p id="beres" role="status" bind:this={beres}>{pesan}</p>
      </form>
    </div>
  {/snippet}
</Dialog>
