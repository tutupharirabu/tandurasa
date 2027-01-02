<script>
  import { tr, angka } from '../i18n/language.svelte.js';
  import { kelangkaan } from '../flowers/species.js';
  import { namaTingkat } from '../i18n/names.js';

  let { sp } = $props();
  const IUCN = { CR: ['Kritis', 'Critically Endangered'], EN: ['Terancam punah', 'Endangered'], VU: ['Rentan', 'Vulnerable'], NT: ['Hampir terancam', 'Near Threatened'], LC: ['Risiko rendah', 'Least Concern'] };
</script>

<div class="asli">
  <!-- Kredit ini syarat lisensi foto dan datanya. Tombol supaya bisa dibuka dengan ketukan dan keyboard, bukan hanya hover. -->
  <div class="foto">
    <button type="button" aria-describedby="kredit-{sp.slug}"><img src="/species/{sp.slug}.jpg" width="360" height="360" alt={tr('Foto ', 'Photo of ') + sp.scientific_name}></button>
    <p class="kredit" id="kredit-{sp.slug}">{tr('Foto:', 'Photo:')} <a href={sp.foto.sumber} target="_blank" rel="noreferrer">{sp.foto.oleh}</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA</a>, {tr('diperkecil', 'resized')}. {tr('Data:', 'Data:')} <a href="https://trefle.io/" target="_blank" rel="noreferrer">Trefle.io (CC BY 4.0)</a>.</p>
  </div>
  <dl>
    <dt>{tr('Suku', 'Family')}</dt><dd>{sp.family}{sp.family_common_name && ' (' + tr(...sp.family_common_name) + ')'}</dd>
    <dt>{tr('Kelangkaan', 'Rarity')}</dt><dd>{namaTingkat(kelangkaan(sp))}, {angka(sp.catatan)} {tr('catatan temuan di', 'recorded sighting' + (sp.catatan === 1 ? '' : 's') + ' on')} <a href="https://www.gbif.org/species/{sp.gbif}" target="_blank" rel="noreferrer">GBIF</a></dd>
    {#if sp.iucn}<dt>{tr('Status IUCN', 'IUCN status')}</dt><dd>{IUCN[sp.iucn] ? tr(...IUCN[sp.iucn]) : sp.iucn}</dd>{/if}
  </dl>
</div>
