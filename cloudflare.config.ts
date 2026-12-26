import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'tandurasa',
    compatibilityDate: '2026-12-01',
    env: {
      // ID ini hanya ada di emulasi lokal. Sebelum deploy, ganti dengan ID dari `cf d1 create`, di sini dan di skrip "db" package.json.
      DB: bindings.d1({ name: 'tandurasa', id: '00000000-0000-4000-8000-000000000001' }),
      // Membatasi pembuatan dan tebakan kode. Hitungannya sementara di Cloudflare, tidak masuk database.
      BATAS: bindings.rateLimit({ namespace: '1001', simple: { limit: 10, period: 60 } })
    }
  }
});
