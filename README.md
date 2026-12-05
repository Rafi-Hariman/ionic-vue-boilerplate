# Sehat Bersama

Boilerplate web penelitian kesehatan berbasis Ionic Vue 9, Vue 3 Composition API, TypeScript strict, Vite, dan Pinia. Antarmuka memakai PT Sans, tab mobile, sidebar desktop, serta alur pre-test → materi → post-test.

**Demo saja:** seluruh akun, jawaban, kunci skor, dan progres berada di browser. Guard dan role mock bukan pengamanan. Jangan gunakan untuk data responden asli. Login sosial belum tersedia, pemulihan kata sandi tidak mengirim email, dan pengumpulan persetujuan penelitian belum diimplementasikan.

## Menjalankan

Gunakan Node sesuai `.nvmrc` (24.22.2; minimum paket 24.15.0) dan npm. Dari folder proyek:

```sh
nvm install
nvm use
npm ci
npm run dev -- --port 8100
```

Buka URL yang ditampilkan Vite. Tidak perlu Ionic CLI atau environment variable untuk runtime mock. `.env.example` menjelaskan konfigurasi yang tersedia; menyalinnya tidak wajib. Browser harus mengizinkan localStorage dan sessionStorage. Akses jarak jauh memerlukan HTTPS agar Web Crypto/UUID tersedia; localhost dapat dipakai untuk pengembangan.

## Akun demo

| Role | Email | Kata sandi |
| --- | --- | --- |
| Responden | `responden@demo.test` | `demo12345` |
| Admin | `admin@demo.test` | `demo12345` |

Data awal berisi delapan responden fiktif, empat materi contoh, serta pre-test dan post-test masing-masing lima soal. Registrasi membuat responden baru tanpa otomatis login. Remember me menyimpan sesi di localStorage; sesi biasa memakai sessionStorage. Data dan progres tetap ada setelah logout; draft dihapus saat logout/berganti akun. Data tidak disinkronkan antarperangkat.

Untuk mengulang demo, hapus hanya key berawalan `sehat-bersama:` pada localStorage dan sessionStorage melalui DevTools, lalu reload. Ini menghapus akun mock baru, konten hasil edit, progres, jawaban, serta draft pada origin tersebut. Mengganti port/domain membuat origin dan data browser berbeda.

## Kustomisasi

- Nama, deskripsi, registrasi, dan tampilan skor: `src/config/app.ts`. Sinkronkan judul dan `apple-mobile-web-app-title` di `index.html`; ganti `public/favicon.png` bila diperlukan.
- Warna, radius, bayangan, dan spacing: `src/theme/variables.css`. Saat mengganti brand, sinkronkan token `--app-brand*`, pasangan `--ion-color-primary*` termasuk nilai RGB/contrast, dan `theme-color` di `index.html`. Periksa kontras teks dan fokus.
- Menu dan ikon: `src/config/navigation.ts`; route dan guard: `src/router/`.
- Data demo: `src/services/mock/seed.ts`. Perubahan seed tidak menimpa database browser yang sudah ada; reset data demo untuk memuat seed baru.
- Teks auth tetap berbahasa Inggris sesuai referensi; halaman aplikasi memakai bahasa Indonesia. Materi contoh bukan saran medis.

## Struktur

```text
src/
  components/   komponen auth, layout, responden, kuesioner, admin
  composables/  lifecycle dan pemuatan data halaman
  config/       identitas aplikasi dan menu
  router/       route dan guard per role
  services/     kontrak async, storage, serta database/seed mock
  stores/       state auth, materi, dan kuesioner (Pinia)
  theme/        token dan stylesheet
  types/        kontrak data TypeScript
  utils/        validasi, skor, CSV, dan media
  views/        halaman auth, responden, kuesioner, admin
tests/
  unit/         pengujian service, store, dan util
  e2e/          pengujian browser Playwright
docs/           data layer, rencana backend, dan hasil QA
public/         favicon dan aturan fallback SPA
```

Lihat [data layer](docs/data-layer.md), [rencana backend](docs/backend-plan.md), dan [hasil QA](docs/qa.md).

## Validasi

```sh
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
PLAYWRIGHT_BASE_URL=http://localhost:8100 npm run test:e2e
```

`build` menjalankan `vue-tsc` sebelum bundling. `lint` mencakup ESLint, type-check E2E, serta pemeriksaan Prettier. `PLAYWRIGHT_BASE_URL` memakai server yang sudah berjalan. Tanpa variabel itu, Playwright menjalankan Vite pada port 5173; `npm test` menjalankan unit dan E2E dengan aturan yang sama. Jangan menjalankan server tambahan jika sudah memakai server sendiri.

`npm run preview` menyajikan hasil build lokal. Emulator Chromium tidak membuktikan perilaku keyboard virtual iOS/Android; daftar pemeriksaan perangkat ada di laporan QA.

## Deploy Cloudflare Pages

Targetnya situs statis di root domain, tanpa backend atau Pages Functions:

1. Jalankan validasi, lalu unggah repository ke penyedia Git pilihan Anda.
2. Buat proyek Cloudflare Pages dengan direktori root proyek ini, build command `npm run build`, dan output directory `dist`.
3. Pilih Node 24.22.2 (`NODE_VERSION=24.22.2` pada konfigurasi build bila diperlukan); runtime mock tidak memerlukan variabel aplikasi.
4. Deploy, lalu buka dan refresh langsung `/login`, `/app/materials`, `/survey/pretest`, serta `/admin/results`. Route terlindungi harus mengikuti sesi/role pengguna.

`public/_redirects` disalin Vite ke `dist/_redirects`. Aturan `/* /index.html 200` menyediakan fallback SPA untuk route klien. Periksa file tersebut dalam artefak build. Pengujian Vite lokal tidak memverifikasi penerapan rewrite di Cloudflare; lakukan smoke test sesudah deployment. Penambahan Functions atau perubahan hosting memerlukan peninjauan ulang aturan routing.

Panduan resmi: [redirects Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/redirects/). Tidak ada deploy otomatis dari proyek ini.
