# TAMARA

Pembelajaran perlindungan anak berbasis Ionic Vue 9, Vue 3 Composition API, TypeScript strict, Vite, dan Pinia. Revisi aktif pada branch `design/client-bold-v3` memakai guided journey responden, flipbook iframe asli, serta admin clean. Alur: pretest → modul dan video → pilihan simulasi → posttest → hasil.

Di **Admin → Pengaturan**, aktifkan Mode Demo untuk membuka posttest langsung setelah keputusan simulasi, atau matikan untuk memakai Mode Penelitian dengan masa tunggu 7 hari. Pengaturan awal adalah Mode Demo. Perubahan berlaku untuk semua peserta sampai admin menggantinya kembali, tanpa deploy ulang. Peserta yang sudah memulai posttest tetap dapat melanjutkan.

**Demo lokal opsional** data tersimpan di browser, dengan login email presentasi dan respons simulasi contoh. Workspace lokal memakai Firebase project modul-interaktif-web sebagai penerus React. Koneksi Authentication dan Firestore diperiksa read-only; login Google di deployment belum diverifikasi. Demo hanya tersedia melalui VITE_DATA_MODE=demo pada server development di localhost atau loopback. Setiap tes berisi 10 soal pengetahuan dan 10 pernyataan sikap. Gunakan akun uji selama validasi instrumen.

Panduan utama: [setup backend dan kontrak API](docs/project-docs/revision/BACKEND-SETUP.md), [status JOBS](docs/project-docs/revision/JOBS.md), [laporan implementasi terbaru](docs/project-docs/revision/IMPLEMENTATION-BATCH-03.md).

## Menjalankan

Gunakan Node sesuai `.nvmrc` (24.22.2; minimum paket 24.15.0) dan npm. Dari folder proyek:

```sh
nvm install
nvm use
npm ci
npm run dev -- --port 8100
```

Buka URL yang ditampilkan Vite. Demo tidak memerlukan Ionic CLI atau konfigurasi cloud. Browser harus mengizinkan localStorage dan sessionStorage. Akses jarak jauh memerlukan HTTPS agar Web Crypto/UUID tersedia; localhost dapat dipakai untuk pengembangan. `npm run dev` menjalankan frontend dan API lokal pada origin yang sama melalui `server/dev-api.ts`.

## Preview UI posttest dan hasil evaluasi

Untuk redesign lokal tanpa login, isi `VITE_DESIGN_PREVIEW=true` pada `.env.local`. Semua route dapat dibuka langsung; peran preview otomatis mengikuti route admin/peserta. Materi, posttest, simulasi, dan hasil V3 terbuka dengan data contoh. Simulasi memakai balasan contoh tanpa Gemini/Firebase; state V3 hanya di memori dan disiapkan ulang saat berpindah halaman. Set `VITE_DESIGN_PREVIEW=false` untuk mengembalikan login dan prasyarat normal. Flag ini diabaikan pada build produksi.

Saat menjalankan server development dalam mode demo, login sebagai responden lalu buka `/app/posttest?preview=1`. Preview melewati prasyarat materi dan jadwal hanya untuk tampilan pengujian. Isi 20 jawaban lalu kirim untuk melihat status selesai; tombol **Lihat hasil** membuka `/app/results?preview=1`. Hasil dihitung dari jawaban preview menggunakan perhitungan instrumen yang sudah ada; pretest ditampilkan sebagai `—` karena tidak disertakan.

Parameter preview hanya berlaku saat development dalam mode demo atau pratinjau desain. Sesi Firebase aktif selalu mengikuti progres peserta dan aturan akses posttest yang aktif. Menu biasa tidak menampilkan kontrol pengujian. Jawaban/hasil preview hanya disimpan dalam memori dan dihapus saat reload, pergantian akun, atau logout. Preview tidak memanggil API penyimpanan, mengubah progres peserta, atau membuka akses posttest produksi. URL tanpa `?preview=1` tetap mengikuti aturan biasa; build produksi mengabaikan parameter preview.

## Akun demo

| Role      | Email pada modal Login demo                              |
| --------- | -------------------------------------------------------- |
| Responden | Email selain admin demo, misalnya `peserta@example.test` |
| Admin     | `admin@gmail.com`                                        |

Tidak memerlukan kata sandi. Tiga fixture V3 memakai `rina@example.test`, `dewi@example.test`, dan `siti@example.test`. Progres/draft V3 bertahan setelah reload/logout pada browser dan origin yang sama. Data tidak disinkronkan antarperangkat. Auth/password dan fixture boilerplate lama tetap berada di source untuk konteks historis, bukan alur login TAMARA aktif. Pada mode Firebase, role admin berasal dari UID yang diprovision operator, bukan email demo.

Untuk mengulang demo, hapus hanya key berawalan `sehat-bersama:` pada localStorage dan sessionStorage melalui DevTools, lalu reload. Ini menghapus akun mock baru, konten hasil edit, progres, jawaban, serta draft pada origin tersebut. Mengganti port/domain membuat origin dan data browser berbeda.

## Kustomisasi

- Index Materi Pembelajaran mengikuti `src/assets/redesign-ui/Materi Pembelajaran · TAMARA.html` di `LearningPage.vue`: tiga baris materi dengan ikon pastel, status selesai, dan ringkasan progres dari store. Styling `.materials-index` ada di `src/theme/client.css`, token `--app-material-*` di `src/theme/variables.css`. Pada mobile, ringkasan progres ditempatkan sebelum daftar; deskripsi tetap tersedia bagi pembaca layar. Tujuan materi dan prasyarat simulasi tetap sama.

- Hasil Evaluasi mengikuti `src/assets/redesign-ui/TAMARA · Hasil Evaluasi (1).html` di `src/views/v3/LearningPage.vue`, dengan CSS `.evaluation-results` dan token `--app-eval-*`. Label kuning Rangkaian selesai memiliki jarak bawah 28px. Aturan visibilitas skor, hasil kosong, dan preview tetap menggunakan kondisi aplikasi yang sudah ada.

- Simulasi AI menggabungkan acuan `src/assets/redesign-ui/TAMARA · revisi.html` dan `src/assets/redesign-ui/simulasi-ai-start-chat.html` dalam `src/views/v3/SimulationPage.vue`: pilihan skenario krem dan ruang chat gelap. Styling `.simulation-page`/`.simulation-chat` ada di `src/theme/client.css`, dengan token `--app-sim-*`/`--app-chat-*` di `src/theme/variables.css`. Setelah tiga giliran dan konfirmasi selesai, peserta dapat membuka **Refleksi latihan** melalui accordion atau memilih **Simulasi lagi** tanpa batas jumlah sesi. **Lanjutkan simulasi** membuka kembali latihan ulang terakhir yang belum selesai setelah setidaknya satu pasangan pesan tersimpan. Setiap latihan ulang memiliki tiga giliran dan tidak mengubah keputusan awal maupun jadwal posttest. Kontrol pratinjau status dari HTML referensi tidak disertakan dalam alur peserta.

- Halaman depan Posttest mengikuti `src/assets/redesign-ui/Posttest · TAMARA.html` di TestPage.vue dengan CSS `.posttest-landing`. Tampilan pengerjaan soal dan status selesai memakai markup serta styling kuis Pretest yang sama, dengan judul Posttest dan tautan Hasil. Setelah posttest peserta berhasil dikirim, aplikasi langsung membuka Hasil.

- Tampilan soal Pretest dan Posttest mengikuti `src/assets/redesign-ui/Pretest · TAMARA Ruang Belajar.html` di TestPage.vue, dengan CSS .pretest-quiz dan token --app-quiz-*. Isi instrumen, urutan pilihan, penyimpanan, serta konfirmasi pengiriman tetap memakai implementasi aplikasi.

- Landing Pretest mengikuti `src/assets/redesign-ui/pretest-landing.html` melalui TestPage.vue, CSS khusus .pretest-landing, dan token --app-pretest-*. Font judul Outfit dimuat melalui Google Fonts. Kontrol pratinjau status hanya tampil di development dan tidak mengubah sesi maupun progres peserta.

- Beranda responden mengikuti acuan `src/assets/redesign-ui/beranda-user.html`: header ringkas, hero navy, progres enam segmen, lima kartu tahapan, dan breakpoint 860px. Implementasi Vue ada di `src/views/v3/LearningPage.vue`, slot header/footer di `src/components/v3/PageFrame.vue`, styling khusus Beranda di `src/theme/client.css`, dan token `--app-home-*` di `src/theme/variables.css`. Nilai progres dan akses tahap tetap memakai store pembelajaran.

- Nama, deskripsi, registrasi, ikon SVG TAMARA, dan tampilan skor: `src/config/app.ts`. Sinkronkan judul dan `apple-mobile-web-app-title` di `index.html`. Respons API cloud tetap menyembunyikan skor responden.
- Warna, radius, bayangan, dan spacing: `src/theme/variables.css`. Saat mengganti brand, sinkronkan token `--app-brand*`, pasangan `--ion-color-primary*` termasuk nilai RGB/contrast, dan `theme-color` di `index.html`. Periksa kontras teks dan fokus.
- Menu dan ikon: `src/config/navigation.ts`; route dan guard: `src/router/`.
- Data demo V3 dan adapter cloud: `src/services/learning.ts`; kontrak/transisi: `shared/`. Seed boilerplate lama: `src/services/mock/seed.ts`. Perubahan fixture tidak menimpa data browser existing.
- Video pembelajaran: dua MP4 di `src/assets`, didaftarkan pada `src/services/learning-content.ts`. Halaman video di `MediaPage.vue` mengikuti `src/assets/redesign-ui/Video Materi · TAMARA.html`, dengan CSS `.video-material-page`: dua langkah pemutar native tanpa autoplay, lalu satu konfirmasi manual untuk kedua video. Navigasi langkah menjeda video; dialog konfirmasi dan penyimpanan tetap memakai alur yang sama. Halaman dapat digulir pada ruang terbatas agar kontrol tetap terjangkau.
- Login dan halaman TAMARA memakai bahasa Indonesia sesuai instruksi terbaru. Materi/simulasi development bukan penilaian klinis.

## Struktur

```text
src/
  components/   komponen auth, layout, responden, kuesioner, admin
  composables/  lifecycle dan pemuatan data halaman
  config/       identitas aplikasi dan menu
  router/       route dan guard per role
  services/     adapter async demo/Firebase, auth, API dan konten
  stores/       state auth, materi, dan kuesioner (Pinia)
  theme/        token dan stylesheet
  types/        kontrak data TypeScript
  utils/        validasi, skor, CSV, dan media
  views/        halaman auth, responden, kuesioner, admin
tests/
  unit/         pengujian service, store, dan util
  e2e/          pengujian browser Playwright
docs/           data layer, rencana backend, dan hasil QA
shared/         kontrak learning, instrumen dan validasi progres
api/            Vercel Function terproteksi
server/         Firebase Admin SDK dan Gemini
scripts/        provision admin oleh operator tepercaya
public/         brand SVG, buku iframe, font, fallback SPA
```

Lihat [indeks dokumen](docs/project-docs/index.md). [Data layer](docs/data-layer.md), [rencana backend Supabase lama](docs/backend-plan.md), dan [hasil QA](docs/qa.md) menyimpan konteks boilerplate historis; setup Firebase TAMARA dimiliki panduan revisi aktif.

## Validasi

```sh
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
PLAYWRIGHT_BASE_URL=http://localhost:8100 npm run test:e2e
```

Validasi integrasi mencakup unit test, build, tipe frontend/server/E2E, serta perjalanan browser mode demo. `build` menjalankan `vue-tsc`, `typecheck:server`, lalu bundling. `lint` mencakup ESLint, type-check E2E, serta pemeriksaan Prettier. `PLAYWRIGHT_BASE_URL` memakai server yang sudah berjalan. Tanpa variabel itu, Playwright menjalankan Vite pada port 5173; `npm test` menjalankan unit dan E2E dengan aturan yang sama. Sebagian suite E2E historis masih mengasumsikan alur lama dan perlu disesuaikan saat QA diizinkan.

`npm run preview` menyajikan hasil build lokal. Emulator Chromium tidak membuktikan perilaku keyboard virtual iOS/Android; daftar pemeriksaan perangkat ada di laporan QA.

## Deployment

Target backend TAMARA adalah Vercel Functions dengan Firebase/Gemini. `vercel.json`, `firebase.json`, rules dan `.env.example` tersedia. Revisi ini diuji secara lokal tanpa deploy Vercel. Lihat [laporan integrasi](docs/project-docs/revision/FIREBASE-INTEGRATION.md) untuk hasil uji dan batas validasi. Ikuti [panduan setup](docs/project-docs/revision/BACKEND-SETUP.md) sebelum aktivasi. Credential server tidak boleh memakai prefix `VITE_`.

Build produksi dan Preview Vercel wajib menggunakan Firebase. API memakai path relatif /api/tamara di domain aplikasi. Hosting statis tanpa Function tidak mendukung alur ini.
