> Pembaruan 13 Desember 2026: keputusan project terpisah/target belum dipilih di bawah telah digantikan. Ionic V3 meneruskan React dengan Firebase project modul-interaktif-web dan koleksi bersama. Konfigurasi lokal aktif; pemeriksaan koneksi Authentication/Firestore read-only lolos. Kontrak terkini: [BACKEND-SETUP.md](BACKEND-SETUP.md).

# Rencana batch 03 — Fondasi autentikasi dan data TAMARA

Status: **implementasi lokal tersedia**, berdasarkan instruksi pengguna untuk melanjutkan seluruh pekerjaan dan review di akhir. Tidak perlu persetujuan ulang per batch. Hasil aktual dan batas validasi dimiliki [laporan batch 03](IMPLEMENTATION-BATCH-03.md); konfigurasi dimiliki [panduan backend](BACKEND-SETUP.md). Catatan di bawah mempertahankan konteks rencana awal, dengan pembaruan scope pelaksanaan. Ionic Vue, service/store, `design-thinking`, `ui-ux-pro-max` dan desain existing tetap baseline.

## Temuan sebelum implementasi

- `src/services/auth.ts` masih menggunakan mock database dan `loginPresentation`; admin demo ditentukan melalui email presentasi. Ini belum autentikasi atau otorisasi produksi.
- `src/services/learning.ts` menyimpan draft, submission, progres dan jadwal di memori. Reload penuh menghilangkan data pembelajaran.
- `package.json` belum memiliki Firebase SDK atau Firebase Admin SDK. Tidak ditemukan konfigurasi Firebase/Vercel lokal dari inventaris file.
- Pemeriksaan Firebase MCP pada 12 Desember 2026: direktori sudah sesuai workspace TAMARA, tetapi active project dan app belum ditetapkan. Daftar project yang dapat diakses memuat **`modul-interaktif-web`**. Nama yang cocok dengan proyek React belum membuktikan bahwa project ini boleh dipakai oleh TAMARA.
- Belum memeriksa aplikasi, provider Auth, database, rules atau data dalam project kandidat; belum mengubah lingkungan Firebase maupun resource cloud.

## Kebutuhan dan pertanyaan desain

Hipotesis dari brief dan kode: peserta perlu dapat masuk kembali tanpa kehilangan hasil, sedangkan admin perlu melihat data yang benar-benar disimpan. Belum ada riset pengguna baru.

Pertanyaan desain: bagaimana peserta dapat membedakan proses masuk, pemuatan data, kegagalan jaringan dan penyimpanan berhasil tanpa mengubah guided journey yang sudah disetujui?

Reuse identitas TAMARA dan CTA `Login`. Siapkan state menghubungkan, batal, gagal/retry, pemulihan sesi dan logout. Antarmuka tetap Bahasa Indonesia, target sentuh minimal 44px, dan menggunakan token existing. Rekomendasi generik skill tidak mengganti palet, font, ikon maupun navigasi proyek.

## Scope yang diusulkan

1. **J03 — Google Auth:** hubungkan SDK melalui service, gunakan Firebase UID, pemulihan sesi dan logout. Sediakan pesan batal/popup terblokir serta pilihan pemulihan sesuai konfigurasi domain yang benar-benar tersedia. Jangan mengganti kegagalan login Google dengan login email demo secara otomatis.
2. **J05 — Fondasi trusted API:** Firebase Admin SDK di Vercel Functions, verifikasi ID token pada setiap request terproteksi, turunkan UID dari token, validasi body, pembatasan akses data per pengguna dan pemeriksaan admin di server. Provision admin awal yang ditetapkan dokumen ke UID Google terverifikasi; jangan memakai allowlist demo sebagai sumber role produksi.
3. **J05–J07/J15 — Persistensi pembelajaran:** simpan profil, draft berversi, submission pengetahuan/sikap dan progres media melalui service/API. Perhitungan skor final, timestamp dan penolakan submission duplikat menjadi tanggung jawab server. Payload klien tidak menetapkan skor/role/timestamp final.
4. **J12–J14 — Transisi tahap dan Gemini:** simpan konfirmasi media, percakapan fiktif dan keputusan mengikuti/melewati simulasi. Scope pelaksanaan mengikuti instruksi terbaru untuk menyelesaikan seluruh implementasi: adapter Gemini server kini tersedia dengan batas input/giliran, timeout dan idempotensi. E-poster tetap dummy; respons demo tidak dipakai sebagai fallback cloud.
5. **J16 — Admin:** hubungkan pembacaan data dan ekspor ke sumber terproteksi, tanpa mengunggah fixture lama. Pertahankan pengetahuan/sikap terpisah dan status instrumen development. Jadwal memakai waktu server dan dapat diperbarui sebelum post-test dimulai; setelah mulai atau selesai jadwal terkunci.
6. **Dokumentasi dan review sumber:** dokumentasikan konfigurasi, schema, kontrak API, batas mode demo dan prosedur provision admin. Tidak menjalankan tests, typecheck, lint, build, dev server atau browser sesuai instruksi pengguna. Tidak mengklaim siap produksi atau menandai job `DONE` tanpa validasi yang disyaratkan.

## Urutan pelaksanaan dan penyesuaian

1. Siapkan integrasi lokal tanpa memilih atau mengubah project cloud yang belum ditetapkan. Inspeksi app/provider/rules project terpilih dan aktivasi deployment tetap langkah operasional berikutnya, bukan klaim selesai.
2. Tetapkan kontrak profil/role/progres/submission dan pemetaan state batch 02. Gunakan namespace TAMARA terpisah agar implementasi lokal tidak menulis koleksi React yang belum diaudit; schema aktual dicatat dalam panduan backend. Tidak ada migrasi cloud.
3. Tambahkan SDK, modul konfigurasi client/server dan adapter API, lalu sambungkan autentikasi/store/guard.
4. Sambungkan draft, submit, completion dan pembacaan admin. Tangani loading, kegagalan simpan, sesi kedaluwarsa dan pergantian akun. UI tidak menandai berhasil sebelum respons API berhasil.
5. Review source dan sinkronkan dokumentasi. Catat konfigurasi cloud atau credential server yang masih belum tersedia tanpa memintanya dikirim ke percakapan.

## Peta perubahan yang diperkirakan

| Area | Perubahan |
| --- | --- |
| `package.json`, lockfile | Tambahkan `firebase` dan `firebase-admin`; versi kompatibel diverifikasi saat implementasi. Tipe/dependency runtime Vercel ditentukan dari konfigurasi yang tersedia. |
| `src/services/firebase.ts`, `src/services/api.ts` (baru) | Inisialisasi SDK dan akses trusted API melalui service. |
| `src/services/auth.ts`, `src/stores/auth.ts`, `src/router/guards.ts` | Sesi Google/UID, role dari server dan reset state ketika akun berubah. |
| `src/views/auth/LoginPage.vue` | Login Google dan state jaringan/pemulihan menggunakan desain existing. |
| `api/` dan modul server (baru) | Verifikasi token/role, profil, draft, submit, completion dan pembacaan admin. Kontrak yang belum tersedia diberi status usulan, bukan dideskripsikan sebagai API aktif. |
| `src/services/learning.ts`, `src/stores/learning.ts`, layanan instrumen | Adapter data asinkron, status/error simpan, pemisahan perhitungan final server dari tampilan. |
| `src/views/v3/` yang mengakses learning/admin | Tunggu hasil API, error/retry, dan pembatalan hasil request dari konteks akun lama. |
| Konfigurasi Firebase/rules dan `.env.example` | Tambahan sesuai project yang dikonfirmasi; contoh hanya placeholder. Secret server tidak masuk `VITE_*`. |
| Dokumentasi revisi dan setup | Schema, kontrak, konfigurasi, batasan, status job dan laporan batch. |

Peta di atas mempertahankan cakupan rencana awal. File dan kontrak yang kini benar-benar tersedia tercatat pada laporan batch 03 dan BACKEND-SETUP; keduanya mendahului perkiraan historis pada tabel ini.

## Batas dan keputusan yang masih diperlukan

- **Implementasi lokal sudah diizinkan pengguna**. Target Firebase belum dipilih; kandidat existing `modul-interaktif-web` tidak diubah otomatis. Tidak membuat project baru.
- Tidak mengunggah fixture/demo, memigrasi data React, menghapus data, mengganti rules live atau melakukan deployment dalam persetujuan implementasi lokal ini. Aktivasi resource eksternal perlu scope yang konkret setelah hasil inspeksi diketahui.
- Gemini kini termasuk scope implementasi lokal sesuai arahan menyelesaikan semua pekerjaan. Aktivasi/panggilan provider nyata belum dilakukan. Tidak mengganti flipbook/ikon, menambah CMS atau mengubah instrumen menjadi final penelitian.
- Keputusan jadwal: admin dapat memperbarui jadwal post-test yang diterbitkan sebelum peserta memulai tes. Setelah dimulai atau selesai jadwal terkunci. Tidak ada batas tutup otomatis.
- Tanpa validasi runtime, keberhasilan login, persistensi, keamanan rules dan ekspor tetap belum terbukti. Fase ini menghasilkan kode untuk review dan daftar konfigurasi yang diperlukan.

## Referensi

- [Project Context](PROJECT_CONTEXT_IONIC_VUE.md), [UI/UX Spec](UI_UX_SPEC_IONIC_VUE.md), [JOBS](JOBS.md), [laporan batch 02](IMPLEMENTATION-BATCH-02.md).
- [Verifikasi Firebase ID token](https://firebase.google.com/docs/auth/admin/verify-id-tokens): token klien diverifikasi server sebelum UID digunakan untuk operasi backend.
- [Firebase Admin dan role](https://firebase.google.com/docs/auth/admin/custom-claims): hak istimewa ditetapkan melalui lingkungan server tepercaya.
