# Product Requirements Document

## 1. Description

Sehat Bersama adalah boilerplate web mobile-first untuk mendukung penelitian dan edukasi kesehatan. Dokumen ini merangkum kebutuhan yang tampak dari implementasi demo dan spesifikasi repository.

## 2. Important

Kebutuhan berikut sebagian **Inferred from codebase** dan `JOBS.md`. Aplikasi memakai data mock di browser dan belum boleh digunakan untuk data responden asli. Keputusan bisnis, studi, dan persetujuan penelitian yang belum ada ditandai **TBD**.

## 3. Table of Contents

- [1. Description](#1-description)
- [2. Important](#2-important)
- [3. Table of Contents](#3-table-of-contents)
- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Vision Statement](#7-vision-statement)
- [8. Target Personas](#8-target-personas)
- [9. Core Business Value](#9-core-business-value)
- [10. User Journeys & App Flow](#10-user-journeys--app-flow)
- [11. Feature Workflows](#11-feature-workflows)
- [12. Functional Requirements](#12-functional-requirements)
- [13. Non-Functional Requirements](#13-non-functional-requirements)
- [14. Acceptance Criteria](#14-acceptance-criteria)
- [15. External Dependencies & Partners](#15-external-dependencies--partners)
- [16. Success Metrics](#16-success-metrics)
- [17. Related Documents](#17-related-documents)
- [18. Open Questions](#18-open-questions)

## 4. Scope

Mencakup pengalaman autentikasi mock, alur responden, kuesioner, materi, profil, area admin, dan ekspor hasil pada satu penelitian demo. Backend produksi, OAuth, notifikasi, offline penuh, dark mode, dan Capacitor berada di luar cakupan saat ini.

## 5. Goals

- Menyediakan fondasi frontend yang dapat digunakan ulang untuk web penelitian kesehatan.
- Memodelkan alur pre-test → materi → post-test dengan pembatasan tahap.
- Menyediakan pengalaman responden dan admin yang responsif.
- Menjaga batas service/store agar backend dapat diganti tanpa mengubah komponen pemanggil.

## 6. Non Goals

- Menjadi sistem autentikasi atau otorisasi produksi.
- Menyimpan data penelitian nyata atau menjamin kepatuhan regulasi.
- Mengirim email pemulihan, menyediakan login sosial, atau menyinkronkan perangkat.
- Menetapkan desain backend final, aturan studi multi-tenant, atau alur persetujuan penelitian final.

## 7. Vision Statement

Memberi mahasiswa atau tim penelitian kesehatan fondasi antarmuka yang jelas, responsif, dan dapat dikembangkan menuju backend aman tanpa mengunci komponen pada implementasi mock.

## 8. Target Personas

- **Responden**: pengguna penelitian yang masuk, menyelesaikan pre-test, membaca materi, mengisi post-test, dan melihat status/profilnya.
- **Admin penelitian**: pengguna yang mengelola materi dan soal, melihat ringkasan serta hasil, dan mengekspor CSV.
- **Pengembang boilerplate**: pihak yang mengganti konfigurasi, tema, dan service mock dengan integrasi proyek berikutnya.

## 9. Core Business Value

Boilerplate mempercepat pembuatan frontend penelitian dengan alur domain utama, komponen responsif, kontrak service async, dan suite validasi yang sudah tersedia.

## 10. User Journeys & App Flow

1. Tamu membuka login, registrasi, atau pemulihan kata sandi mock.
2. Responden masuk lalu menyelesaikan pre-test.
3. Responden membuka materi yang telah terbuka. Setelah mengonfirmasi penyelesaian tiap materi, responden kembali otomatis ke halaman awal Materi, lalu mengisi post-test.
4. Draft kuesioner dipulihkan saat kembali; kiriman dikonfirmasi dan hanya dapat dilakukan sekali per kuesioner.
5. Admin masuk ke ringkasan, daftar responden, hasil, atau konten dan dapat mengekspor hasil.
6. Guard mengarahkan pengguna berdasarkan status sesi dan role.

## 11. Feature Workflows

### Auth dan sesi

Login memakai akun demo atau akun hasil registrasi. `Remember me` memilih `localStorage`; sesi biasa memakai `sessionStorage`. Logout menghapus sesi dan draft.

### Progress dan kuesioner

Pre-test membuka materi. Seluruh materi harus selesai sebelum post-test. Draft disimpan dengan identitas pengguna dan kuesioner, divalidasi saat dimuat, dan dihapus setelah kiriman berhasil.

### Admin

Admin melihat statistik, mengelola materi/soal/opsi pada data mock, melihat hasil per responden, dan mengunduh CSV. Konten yang sudah memiliki jawaban dilindungi dari perubahan tertentu dalam service mock.

## 12. Functional Requirements

- FR-01: Sistem menyediakan route auth untuk login, registrasi, dan lupa kata sandi.
- FR-02: Sistem membatasi route berdasarkan sesi dan role responden/admin.
- FR-03: Sistem menegakkan urutan pre-test, materi, dan post-test pada UI serta service mock.
- FR-04: Sistem memuat, menyimpan, memulihkan, dan menghapus draft kuesioner sesuai lifecycle sesi.
- FR-05: Sistem mencegah kiriman ganda dan menghitung skor pada service mock.
- FR-06: Sistem menyediakan halaman materi, detail materi, profil, kuesioner, dan halaman selesai.
- FR-07: Sistem menyediakan area admin untuk ringkasan, responden, hasil, konten, dan ekspor CSV.
- FR-08: Setiap halaman data memiliki loading, empty, error/retry, dan success state yang relevan.

## 13. Non-Functional Requirements

- NFR-01: UI mobile-first mulai 360px dan tidak menimbulkan scroll horizontal pada target yang diuji.
- NFR-02: Halaman memakai Ionic Vue 9, Vue 3 Composition API, TypeScript strict, Pinia, dan PT Sans.
- NFR-03: Komponen tidak mengakses storage/data mock langsung; akses melalui store dan service.
- NFR-04: Input minimal 16px dan target sentuh minimal 44px.
- NFR-05: Teks auth berbahasa Inggris sesuai referensi; teks aplikasi lainnya berbahasa Indonesia.
- NFR-06: Data mock diberi label demo dan tidak dianggap sebagai keamanan produksi.

## 14. Acceptance Criteria

- Login dua role, guard, dan logout berjalan pada demo.
- Alur pre-test → materi → post-test, draft recovery, kirim sekali, dan halaman selesai berjalan.
- Admin dapat melihat hasil dan mengunduh CSV.
- Lint, unit test, build, dan E2E yang terdokumentasi dapat dijalankan.
- Layout target 360, 390, 768, dan 1280px tidak memiliki scroll horizontal pada QA yang tersedia.
- Uji perangkat iOS/Android nyata dan deployment Cloudflare Pages tetap menjadi pemeriksaan terbuka.

## 15. External Dependencies & Partners

- Runtime: Node.js dan npm.
- UI/runtime: Ionic Vue, Vue, Vue Router, Pinia, Ionicons, PT Sans, Vite.
- QA: Vitest, Vue Test Utils, Playwright, Chromium.
- Target hosting yang direncanakan: Cloudflare Pages.
- Backend yang direncanakan: Supabase; belum terhubung.

## 16. Success Metrics

- Seluruh alur demo utama dapat diverifikasi melalui suite unit/E2E yang ada.
- Perubahan backend masa depan dapat mengikuti interface service tanpa mengubah komponen.
- Tidak ada penggunaan demo sebagai data penelitian nyata sebelum backend dan kontrol keamanan disetujui.

## 17. Related Documents

- [Architecture](architecture.md)
- [Status](status.md)
- [Getting Started](../getting-started.md)
- [Data layer](../../data-layer.md)
- [Backend plan](../../backend-plan.md)
- [QA report](../../qa.md)

## 18. Open Questions

- TBD: studi, organisasi, dan model tenancy yang akan didukung.
- TBD: kebutuhan persetujuan penelitian dan versioning informasi persetujuan.
- TBD: kebijakan tampilan skor untuk responden pada backend produksi.
- TBD: kriteria keamanan, privasi, dan kepatuhan sebelum data nyata digunakan.

