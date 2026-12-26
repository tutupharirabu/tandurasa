import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'tandurasa',
    compatibilityDate: '2026-12-01',
    // Sama dengan pengaturan di dashboard. Kalau berbeda, `cf deploy` berhenti, dan `--force` akan menimpanya.
    domains: ['tandurasa.irfanzharauri.com'],
    workersDev: false,
    previewUrls: true,
    placement: { mode: 'smart' },
    observability: { logs: { enabled: true }, traces: { enabled: true }, issues: { enabled: false } },
    env: {
      // ID database produksi. `dev` dan `preview` memakai tiruan lokal dengan ID yang sama, lihat skrip "db" di package.json.
      DB: bindings.d1({ name: 'tandurasa', id: '91202ba1-3deb-45fe-a0da-9aa0e2cd3285' }),
      // Membatasi pembuatan dan tebakan kode. Hitungannya sementara di Cloudflare, tidak masuk database.
      BATAS: bindings.rateLimit({ namespace: '1001', simple: { limit: 10, period: 60 } }),
      // Jatah gratis Pl@ntNet 500 foto per hari untuk semua pengguna, jadi satu orang dibatasi 5 per menit.
      KENALI: bindings.rateLimit({ namespace: '1002', simple: { limit: 5, period: 60 } }),
      PLANTNET_KEY: bindings.secret(),
      // shortcut: hanya membatasi per orang. Tambahkan batas harian kalau issue-nya mulai dibanjiri.
      LAPOR: bindings.rateLimit({ namespace: '1003', simple: { limit: 2, period: 60 } }),
      GITHUB_TOKEN: bindings.secret()
    }
  }
});
