<script>
  import { kelangkaan } from '../bunga/spesies.js';

  let { sp } = $props();
  const IUCN = { CR: 'Kritis', EN: 'Terancam punah', VU: 'Rentan', NT: 'Hampir terancam', LC: 'Risiko rendah' };
</script>

<div class="asli">
  <img src="/spesies/{sp.slug}.jpg" width="360" height="360" alt="Foto {sp.scientific_name}">
  <dl>
    <dt>Suku</dt><dd>{sp.family} ({sp.family_common_name})</dd>
    <dt>Kelangkaan</dt><dd>{kelangkaan(sp)}, {sp.catatan.toLocaleString('id-ID')} catatan temuan di <a href="https://www.gbif.org/species/{sp.gbif}" target="_blank" rel="noreferrer">GBIF</a></dd>
    {#if sp.iucn}<dt>Status IUCN</dt><dd>{IUCN[sp.iucn] ?? sp.iucn}</dd>{/if}
  </dl>
  <p class="catat">Foto: <a href={sp.foto.sumber} target="_blank" rel="noreferrer">{sp.foto.oleh}</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA</a>, diperkecil. Data: <a href="https://trefle.io/" target="_blank" rel="noreferrer">Trefle.io (CC BY 4.0)</a>.</p>
</div>
