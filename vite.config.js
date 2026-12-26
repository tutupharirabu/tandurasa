import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// Kebun tersimpan per alamat. Alamat ini sama dengan versi HTML lama, jadi kebun yang sudah ada tetap terbaca.
const alamat = { host: '127.0.0.1', port: 8765, strictPort: true };

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter() })],
  server: alamat,
  preview: alamat
});
