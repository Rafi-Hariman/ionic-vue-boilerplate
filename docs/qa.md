# QA akhir — Fase 8

Pemeriksaan lokal pada 5 Desember 2026, macOS, Node 24.22.2 dan npm 11.19.1. E2E memakai server pengguna yang sudah berjalan di `http://localhost:8100`, dengan proyek Playwright `Mobile Chrome` (emulasi Pixel 7/Chromium). Ukuran viewport diubah sesuai skenario. Tidak ada deployment atau perubahan server pengguna.

## Hasil validasi

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run lint` | Lulus: ESLint tanpa warning, type-check E2E, dan Prettier |
| `npm run test:unit` | 33 pengujian pada 7 berkas lulus |
| `npm run build` | Lulus: `vue-tsc` dan build produksi Vite |
| `PLAYWRIGHT_BASE_URL=http://localhost:8100 npm run test:e2e` | 34 pengujian lulus |
| Artefak SPA | `dist/_redirects` berisi `/* /index.html 200` |

Build masih melaporkan dua peringatan yang sudah ada: penggunaan `__dirname` pada konfigurasi Vite tidak sesuai rencana config loader native mendatang, dan bundle utama melebihi 500 kB. Bundle modern utama sekitar 1,28 MB sebelum gzip, sekitar 293 kB sesudah gzip. Build tetap berhasil; performa pada jaringan/perangkat lambat belum diukur. Tidak ada perubahan bundling atau dependency dalam fase ini.

## Kriteria penerimaan

| Kriteria `JOBS.md` | Bukti dan status |
| --- | --- |
| Type-check, lint, test, build | Lulus, sesuai perintah di atas |
| Lebar 360, 390, 768, 1280px tanpa scroll horizontal | Lulus otomatis pada auth dan route responden/admin; mencakup lebar dokumen serta area scroll internal Ionic. Form admin dan mode fokus juga tercakup suite sebelumnya. Screenshot registrasi pada 360/768px serta kuesioner 360×420px ditinjau; konten panjang memakai scroll vertikal. |
| Refresh route dalam | Lulus pada beranda, daftar/detail materi, daftar kuesioner, profil, halaman selesai, serta empat halaman admin di semua ukuran target. Draft mode fokus juga pulih setelah refresh. |
| Login → pre-test → materi → post-test → hasil admin → ekspor | Lulus dalam satu skenario E2E dengan pergantian akun dan pemeriksaan isi CSV unduhan |
| Navigasi keyboard dan fokus | Lulus pada login dengan Tab/Enter dan indikator fokus, aktivasi tab Materi, radio dengan keyboard, serta fokus judul setelah pindah soal. Ini bukan audit aksesibilitas menyeluruh atau uji pembaca layar. |
| Field/tombol tidak tertutup keyboard HP | **Belum diverifikasi pada perangkat nyata.** Viewport pendek 360×420px lulus untuk scroll dan footer kuesioner; emulasi ini tidak membuka keyboard virtual iOS/Android. |
| README setup, akun demo, nama/warna, struktur, deploy | Tersedia di `README.md`; `.env.example` menjelaskan runtime mock dan konfigurasi proses pengujian |
| Fallback SPA di hosting | File tersedia dalam build; **penerapan Cloudflare Pages belum diuji** karena belum ada deployment |

## Cakupan pengujian

Suite memeriksa autentikasi/registrasi mock, pemulihan sesi, pembatasan route per role, navigasi tab/sidebar, pencarian/filter, progres materi, draft kuesioner, kunci tahap, pengiriman sekali, retry saat storage gagal, state kosong/error, halaman selesai dan opsi tampilan skor. Admin mencakup statistik, kartu/tabel, CRUD materi/soal/opsi, konfirmasi hapus/buang perubahan, perlindungan soal dengan kiriman, balapan kiriman saat form terbuka, dan ekspor CSV yang mempertahankan skor nol, selisih negatif, serta sel kosong.

Tambahan `tests/e2e/qa.spec.ts` memeriksa refresh dan overflow internal Ionic pada empat lebar target, login dengan keyboard, serta pemilihan radio dan pemulihan posisi di layar pendek. Skenario yang memerlukan tahap pre-test selesai menyiapkan data fiktif secara terisolasi; alur lengkap tetap diuji melalui UI tanpa melewati tahap.

## Pemeriksaan perangkat dan hosting yang tersisa

Sebelum menyatakan seluruh kriteria perangkat terpenuhi, jalankan pada Safari iPhone dan Chrome Android:

1. Buka login/registrasi, fokus setiap field termasuk konfirmasi password, dan pastikan field serta tombol submit dapat digulir ke atas keyboard.
2. Uji pencarian materi/responden dan form konten admin, terutama textarea serta opsi di bagian bawah. Tutup keyboard dan pastikan tab/footer kembali pada posisi benar.
3. Uji portrait/landscape, safe area, scroll ke opsi kuesioner di layar pendek, dan indikator fokus dengan keyboard eksternal bila tersedia.
4. Setelah deploy Cloudflare Pages, buka dan refresh URL dalam secara langsung, periksa asset JavaScript/CSS tidak menerima HTML fallback, lalu ulangi login dan unduhan CSV. Uji ini berbeda dari fallback Vite lokal.

Boilerplate tetap memakai data browser yang dapat diubah pengguna. Hasil QA ini tidak membuktikan keamanan produksi, RLS, autentikasi nyata, atau dukungan browser di luar Chromium yang diuji. Batasan penggunaan dan rencana backend dijelaskan di `README.md` serta `docs/backend-plan.md`.

Documentation sync: clear.
