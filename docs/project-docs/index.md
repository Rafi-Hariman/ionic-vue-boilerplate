# Project Documentation

## 1. Description

Indeks dokumentasi proyek **TAMARA**, aplikasi pembelajaran perlindungan anak berbasis Ionic Vue.

## 2. Important

Untuk revisi aktif, gunakan [Project Context V4](revision/PROJECT_CONTEXT_IONIC_VUE.md), [UI/UX Spec](revision/UI_UX_SPEC_IONIC_VUE.md), dan [backlog revisi](revision/JOBS.md), dengan keputusan pengguna terbaru sebagai otoritas utama. [Laporan batch 01](revision/IMPLEMENTATION-BATCH-01.md) mencatat perubahan kode dan batas validasinya. Logo TAMARA menggunakan [Jejak dari Buku](revision/TAMARA-ICON-DESIGN.md). Ringkasan foundation di bawah mencakup konteks historis yang belum seluruhnya dimigrasi.

[Laporan batch 02](revision/IMPLEMENTATION-BATCH-02.md) mencatat instrumen 20 item, hasil admin/CSV dan kelanjutan alur e-poster dummy pada tahap tersebut. [Laporan batch 03](revision/IMPLEMENTATION-BATCH-03.md) melanjutkannya dengan demo persisten serta integrasi Google Auth, trusted API, Firestore dan Gemini pada source. Default tetap demo; aktivasi cloud dan runtime/visual QA belum dilakukan sesuai instruksi pengguna. [Audit video dan tombol](revision/AUDIT-VIDEO-ACTIONS.md) mencatat dua MP4 lokal serta penempatan submit/konfirmasi di kanan.

[Laporan integrasi terbaru](revision/FIREBASE-INTEGRATION.md) memperbarui status QA batch di atas: 60 unit test dan perjalanan browser demo peserta/admin lulus; aktivasi serta E2E Firebase nyata masih belum terverifikasi. [Panduan backend TAMARA](revision/BACKEND-SETUP.md) menjadi sumber utama environment, schema aktual, kontrak API, role, jadwal, AI, dan cara menjalankan frontend/API bersama. Dokumen backend Supabase dan foundation lama di bawah adalah konteks historis untuk area yang sudah digantikan revisi.

Dokumen Tier 1 ini dibuat dari `README.md`, `JOBS.md`, dokumen di `docs/`, serta inspeksi kode pada 9 Desember 2026. Pernyataan yang ditandai **Inferred from codebase** atau **TBD** belum dikonfirmasi sebagai keputusan produk final.

## 3. Table of Contents

- [1. Description](#1-description)
- [2. Important](#2-important)
- [3. Table of Contents](#3-table-of-contents)
- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Foundation](#7-foundation)
- [8. Getting Started](#8-getting-started)
- [9. Technical Guidelines](#9-technical-guidelines)
- [10. Existing Reference Documentation](#10-existing-reference-documentation)
- [11. Documentation Authority](#11-documentation-authority)
- [12. Success Metrics](#12-success-metrics)
- [13. Related Documents](#13-related-documents)
- [14. Open Questions](#14-open-questions)

## 4. Scope

Dokumentasi Tier 1 untuk orientasi dan konteks frontend demo yang tersedia.

## 5. Goals

Memudahkan pembacaan konteks dan penggunaan repository berdasarkan bukti lokal.

## 6. Non Goals

Indeks tidak menetapkan keputusan produk baru; detail revisi aktif dimiliki dokumen revisi yang ditautkan di atas.

## 7. Foundation

| Dokumen                                    | Tujuan                                                        |
| ------------------------------------------ | ------------------------------------------------------------- |
| [Product Requirements](foundation/prd.md)  | Visi, persona, alur, fitur, dan batasan produk                |
| [Architecture](foundation/architecture.md) | Stack, struktur aplikasi, alur data, dan keputusan arsitektur |
| [Status](foundation/status.md)             | Kondisi implementasi, pencapaian, fokus, dan risiko           |
| [Changelog](foundation/changelog.md)       | Catatan perubahan yang dapat ditelusuri                       |

## 8. Getting Started

[Panduan mulai](getting-started.md) menjelaskan prasyarat, setup lokal, verifikasi, dan troubleshooting.

## Technical Guidelines

[Registry technical guidelines](technical-guidelines/index.md) mencatat aturan lintas kode untuk service boundary, storage, UI/UX, dan testing.

## 9. Technical Guidelines

[Registry technical guidelines](technical-guidelines/index.md) mencatat aturan lintas kode untuk service boundary, storage, UI/UX, dan testing.

## 10. Existing Reference Documentation

Dokumen berikut sudah ada sebelum bootstrap dan dipakai sebagai bahan analisis:

- [Data layer](../data-layer.md)
- [QA report](../qa.md)
- [Supabase backend plan](../backend-plan.md)

Dokumen tersebut tetap referensi historis atau detail yang belum digantikan. Jangan memakai rencana backend Supabase lama sebagai instruksi aktivasi Firebase TAMARA.

## 11. Documentation Authority

Instruksi pengguna terbaru didahulukan. Bisnis/desain revisi dimiliki Project Context, UI/UX Spec dan JOBS dalam `revision/`; implementasi/config aktual dimiliki laporan batch terbaru dan BACKEND-SETUP. Dokumen foundation/data-layer/backend-plan/QA lama tidak membuktikan runtime revisi baru sudah diverifikasi.

## 12. Success Metrics

Pembaca dapat menemukan konteks dan mengikuti perintah repository; tautan lokal valid.

## 13. Related Documents

- [Getting Started](getting-started.md)

## 14. Open Questions

TBD: keputusan produk dan backend yang belum dikonfirmasi; lihat [status](foundation/status.md).
