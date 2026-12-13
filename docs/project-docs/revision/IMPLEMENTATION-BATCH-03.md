> Pembaruan 13 Desember 2026: keputusan project terpisah/target belum dipilih di bawah telah digantikan. Ionic V3 meneruskan React dengan Firebase project modul-interaktif-web dan koleksi bersama. Konfigurasi lokal aktif; pemeriksaan koneksi Authentication/Firestore read-only lolos. Kontrak terkini: [BACKEND-SETUP.md](BACKEND-SETUP.md).

# Implementasi batch 03 — persistensi dan integrasi TAMARA

Tanggal: 12 Desember 2026. Branch: `design/client-bold-v3`.

Pengguna mengizinkan seluruh implementasi dilanjutkan dahulu untuk ditinjau di akhir. Pembatasan sebelumnya tetap berlaku: tidak menjalankan tests, typecheck, lint, build, dev server atau browser. Tidak ada deployment atau perubahan resource Firebase/Vercel dilakukan.

## Pendekatan desain

Skill **design-thinking** dan **ui-ux-pro-max** diterapkan. Sumber kebutuhan adalah brief, prototype, Project Context dan UI/UX spec; belum ada wawancara atau temuan usability baru. Hipotesis: peserta membutuhkan kelanjutan belajar yang jelas ketika kembali masuk, sedangkan admin membutuhkan status dan data tersimpan yang dapat dipercaya.

Pertanyaan desain: bagaimana menjelaskan login, memuat, menyimpan, gagal dan mencoba kembali dalam guided journey yang sudah disetujui? Implementasi mempertahankan identitas/icon TAMARA, token dan font existing, satu langkah utama tiap layar, serta admin clean. State pending/error/retry/disabled dan label sumber demo/cloud ditambahkan di tempat tindakan berlangsung. Rekomendasi skill tidak mengganti design system. Hipotesis dan fidelity masih menunggu review pengguna; tidak diklaim telah divalidasi.

## Implementasi lokal

| Area | Perubahan dan bukti source |
| --- | --- |
| Autentikasi | Firebase Google melalui `src/services/firebase.ts`, adapter auth dan store. Sesi tab, logout, pemulihan, error popup/domain dan fallback redirect bersyarat; login tetap bahasa Indonesia. |
| Trusted API | `api/tamara.ts`, `server/firebase.ts`: token/role, UID dari token, transaksi, validasi tahap, body terbatas, respons no-store. Role admin dari namespace server, bukan email frontend. |
| Persistensi | Adapter demo lokal/Firebase pada `src/services/learning.ts`; model/transisi di `shared/`. Demo bertahan saat reload. Cloud menyimpan profil, draft/submission, konfirmasi, progres buku, transkrip, keputusan AI dan jadwal. |
| Evaluasi | Instrumen development batch 02 dipertahankan; server menghitung dua skor terpisah dan waktu submit. Final submission idempotent; skor/final answers tidak dikembalikan kepada responden. |
| Media | Iframe tetap memakai buku asli; progres disimpan melalui learning API dengan status simpan/retry. Video manual dan poster dummy tetap eksplisit. |
| Gemini | `server/gemini.ts` dan handler simulasi: percakapan fiktif tiga giliran, refleksi, batas ukuran/percobaan, timeout, cooldown, lease dan receipt idempotensi. Provider gagal tidak menghasilkan completion atau respons contoh palsu. |
| Jadwal | Konfirmasi WIB admin, readiness dan pemeriksaan serentak; timestamp/audit server. Jadwal dapat diperbarui sebelum post-test dimulai dan terkunci setelah tes dimulai atau selesai. Tidak ada waktu tutup otomatis. |
| Admin | Dua menu, Dashboard dan Hasil. Daftar terproteksi dengan pagination service, empat ringkasan dari data aktual, detail jawaban/skor/transkrip/progres, pengaturan jadwal sebelum post-test dimulai, serta tombol CSV pada Hasil yang mengambil ulang data sebelum ekspor. |
| Pemulihan | Store mengabaikan respons akun lama, mengurutkan mutasi, mencegah aksi setelah load gagal, serta mengosongkan data/modals saat akun atau halaman berubah. |
| Konfigurasi | Dependency Firebase client/Admin dan lockfile; `.env.example`, `vercel.json`, `firebase.json`, `firestore.rules`, tsconfig server serta script provision admin. Build mencakup pemeriksaan server saat kelak dijalankan. |

Detail schema, kontrak aksi, environment, provision admin dan cara menjalankan API bersama frontend berada di [BACKEND-SETUP.md](BACKEND-SETUP.md), sebagai sumber setup utama. Dokumentasi README, index, JOBS dan changelog disinkronkan.

## Hasil tinjauan source

- Pemanggilan learning yang dahulu sinkron disesuaikan menjadi asinkron; tidak ada penggantian state bebas melalui `learning.save`.
- Submission, media, keputusan AI dan jadwal diperiksa pada server; konfirmasi UI menunggu respons berhasil.
- Parser progres menyalin array, menggabungkan halaman/misi dan membatasi log. Private MessagePort tetap dipakai untuk iframe sandbox; token tidak dikirim ke iframe.
- CSV mencakup UID, sumber waktu dan dua skor, dengan jumlah kolom mengikuti instrumen bersama. Transkrip ditinjau hanya pada detail admin, bukan CSV.
- Dua unit test existing disesuaikan karena kontrak service berubah; tidak dijalankan. E2E historis belum dianggap sesuai revisi dan tidak dijalankan.
- Tinjauan source tidak membuktikan keamanan runtime, keberhasilan login, koneksi Gemini, fidelity, aksesibilitas atau kompatibilitas perangkat.

## Hal yang tetap terbuka

1. Aktivasi project Firebase/Web App/provider/Firestore, credential server, domain dan lingkungan Vercel/Gemini belum dilakukan. Default tetap demo; tidak ada silent fallback saat cloud gagal.
2. E-poster final, instrumen/skenario/rubrik produksi, serta kebijakan retensi/etik tetap memerlukan keputusan pemilik produk. Aturan jadwal saat ini mengizinkan perubahan sebelum post-test dimulai dan menguncinya setelah tes dimulai atau selesai, tanpa batas tutup otomatis.
3. Instrumen development berbagi scorer dengan demo; kunci dalam bundle bukan rahasia penelitian. Nilai `pre/post=0` pada respons cloud peserta hanya marker completion, bukan skor.
4. Rules lokal perlu digabung dan ditinjau sebelum diterapkan pada project shared React; belum ada migrasi/kegiatan destruktif.
5. QA J17/J18, build dan deployment J19 ditunda. Tidak ada job bertanda `DONE` hanya berdasarkan kode/formatting.

**Documentation sync:** diperbarui melalui laporan ini dan panduan setup; laporan batch 01/02 tetap catatan historis.
