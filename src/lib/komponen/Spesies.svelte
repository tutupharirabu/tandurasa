<script>
  import { kelangkaan } from '../bunga/spesies.js';

  let { sp } = $props();
  const IUCN = { CR: 'Kritis', EN: 'Terancam punah', VU: 'Rentan', NT: 'Hampir terancam', LC: 'Risiko rendah' };
</script>

<div class="asli">
  <!-- Kredit ini syarat lisensi foto dan datanya. Tombol supaya bisa dibuka dengan ketukan dan keyboard, bukan hanya hover. -->
  <div class="foto">
    <button type="button" aria-describedby="kredit-{sp.slug}"><img src="/spesies/{sp.slug}.jpg" width="360" height="360" alt="Foto {sp.scientific_name}"></button>
    <p class="kredit" id="kredit-{sp.slug}">Foto: <a href={sp.foto.sumber} target="_blank" rel="noreferrer">{sp.foto.oleh}</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA</a>, diperkecil. Data: <a href="https://trefle.io/" target="_blank" rel="noreferrer">Trefle.io (CC BY 4.0)</a>.</p>
  </div>
  <dl>
    <dt>Suku</dt><dd>{sp.family} ({sp.family_common_name})</dd>
    <dt>Kelangkaan</dt><dd>{kelangkaan(sp)}, {sp.catatan.toLocaleString('id-ID')} catatan temuan di <a href="https://www.gbif.org/species/{sp.gbif}" target="_blank" rel="noreferrer">GBIF</a></dd>
    {#if sp.iucn}<dt>Status IUCN</dt><dd>{IUCN[sp.iucn] ?? sp.iucn}</dd>{/if}
  </dl>
</div>
