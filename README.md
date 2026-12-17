# SorghumCare (BimaSorgum)

Aplikasi resep sorgum berbasis React, Vite, Tailwind, Supabase, dan AI BIMA.
Panduan: [setup lokal](docs/SETUP-LOKAL.md) · [setup atau upgrade database](supabase/README-setup.md).

## Menjalankan secara lokal

Gunakan Node.js 24 LTS. Salin `.env.example` menjadi `.env`, lalu isi variabel yang
diperlukan. Jangan commit `.env`.

```sh
npm ci
npm run dev       # http://localhost:3000
npm run lint      # pemeriksaan tipe
npm run qa        # QA offline
npm run build     # hasil ke dist/
npm start         # server produksi Node, untuk uji lokal
```

`npm run preview` hanya untuk pratinjau lokal hasil build. Jangan membuka
server dev atau preview ke internet.

## Konfigurasi

| Variabel | Fungsi |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | URL dan key publishable/anon Supabase dari project yang sama. Set di runtime Node juga untuk verifikasi sesi. |
| `BIMA_PROVIDER` | Memilih penyedia AI. Ikuti opsi dan placeholder di `.env.example`. |
| `BIMA_OPENAI_BASE`, `BIMA_OPENAI_KEY`, `BIMA_MODEL` | Konfigurasi penyedia OpenAI-compatible. |
| `BIMA_BACKEND_ORIGIN`, `BIMA_API_KEY` | Konfigurasi jika menggunakan backend RAG BIMA. |
| `VITE_BIMA_API_URL` | Biarkan kosong untuk memakai endpoint AI di domain aplikasi sendiri. Hosting statis saja tidak menyediakan endpoint tersebut. |

Semua variabel `VITE_*` dapat terlihat di browser. Jangan gunakan prefix tersebut
untuk key penyedia AI, key `service_role`, atau secret key Supabase.

### Akses AI

`POST /bima-api/chat` meminta sesi Supabase yang valid. Untuk mendukung tamu,
aktifkan anonymous sign-ins di Supabase. Server menerapkan batas per pengguna
dan per proses dengan nilai bawaan berikut:

| Variabel server | Default |
|---|---:|
| `BIMA_AI_REQUESTS_PER_MINUTE` | 12 per akun terdaftar |
| `BIMA_AI_GUEST_REQUESTS_PER_MINUTE` | 4 per sesi tamu |
| `BIMA_AI_GLOBAL_REQUESTS_PER_MINUTE` | 120 per proses |
| `BIMA_AI_GLOBAL_GUEST_REQUESTS_PER_MINUTE` | 40 permintaan tamu per proses |
| `BIMA_AI_MAX_CONCURRENT_PER_USER` | 2 permintaan aktif per pengguna |
| `BIMA_AI_MAX_CONCURRENT` | 16 permintaan aktif per proses |

Batas ini tersimpan di memori proses. Jika ada beberapa replika, terapkan juga
batas terpusat di gateway dan kuota di akun penyedia AI.

## Deploy dengan Dokploy

`Dockerfile` menjalankan `node server.mjs` pada port **8000**. Arahkan domain ke
port itu, bukan ke Vite. Isi URL dan key publik Supabase di env runtime Dokploy
dan simpan key penyedia AI hanya di env runtime server. Buat build baru dan
gunakan `package-lock.json` yang sinkron dengan `package.json`.

Sebelum deploy produksi, cadangkan database, uji migrasi yang belum terpasang
dan build baru di staging, lalu cek alur tamu/login, chat AI, resep privat, dan
fitur admin. Lihat [langkah upgrade](supabase/README-setup.md#upgrade-database-yang-sudah-dipakai).
