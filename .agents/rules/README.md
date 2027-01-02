# Tandurasa: Agent Rules

Aturan yang mengikat semua agent di repo ini, melengkapi `AGENTS.md` dan `.agents/steering/**`. Kalau bertentangan, ikuti `engineering-rules.md` §Rule precedence.

| File | Kapan dibaca |
|---|---|
| `engineering-rules.md` | Setiap task |
| `design-rules.md` | Menyentuh UI, gerak, atau teks UI |
| `security-rules.md` | Menyentuh foto, simpanan browser, data luar, atau dependensi |

`description` dan `globs` di frontmatter membuat omp menampilkan aturan ini otomatis. Agent lain menemukannya lewat `AGENTS.md`.

## Skills routing

Pilih satu skill yang paling khusus. Tabel ini titik awal, bukan daftar larangan.

| Tugas | Skill |
|---|---|
| Penyebab bug belum jelas | `investigate-first` |
| Perbaikan bug terarah | `surgical-patch` |
| Fitur baru | `lean-build` |
| Refactor tanpa mengubah perilaku | `safe-refactor` |
| Mengubah bentuk data tersimpan | `migration` |
| Validasi akhir | `verify-and-stop` |
| Review kode | `code-review-expert` |
| Audit UI/UX | `emil-ui-review`, `better-interface` |
| Warna, kontras, token | `emil-color`, `better-colors` |
| Tipografi | `emil-typography`, `better-typography` |
| Gerak | `emil-animate`, `emil-animations` |
| Seret, putar, dan gestur | `emil-gestures`, `emil-interaction-details` |
| Tampilan di HP | `emil-mobile-native` |
| Form dan input | `emil-forms-and-inputs` |
| Teks UI | `better-writing` |
| Mencatat koreksi desain dari user | `emil-learn-taste` |
| Memperbarui `DESIGN.md` | `emil-design-system-docs` |
| Performa | `emil-performance`, `web-perf` |

## Agents routing

| Agent | Kapan dipakai |
|---|---|
| `scout` | Lokasi kode belum diketahui |
| `ui-ux-expert` | Desain, implementasi, dan review UI |
| `task` | Implementasi multi-langkah |
| `sonic` | Perubahan mekanis dengan hasil yang sudah pasti |
| `reviewer` | Review perubahan sebelum commit |
| `qa-verifier` | Uji di browser |

Saat mendelegasikan, beri setiap agent file yang tidak beririsan. `src/lib/assets/style.css` dan `src/lib/state/garden.svelte.js` dipakai semua layar, jadi hanya satu pemilik per putaran. Agent utama menjalankan pemeriksaan terakhir.
