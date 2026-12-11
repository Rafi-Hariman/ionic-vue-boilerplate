# Architecture

## 1. Description

Arsitektur frontend Sehat Bersama yang berjalan saat ini dan batas integrasi backend yang direncanakan.

## 2. Important

Deskripsi implementasi di bawah berstatus **Inferred from codebase** kecuali dinyatakan lain. Runtime sekarang adalah SPA dengan mock database/browser storage; guard frontend dan role mock bukan kontrol keamanan produksi.

## 3. Table of Contents

- [1. Description](#1-description)
- [2. Important](#2-important)
- [3. Table of Contents](#3-table-of-contents)
- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Tech Stack Overview](#7-tech-stack-overview)
- [8. Architecture Pattern](#8-architecture-pattern)
- [9. System Flow](#9-system-flow)
- [10. Data Flow](#10-data-flow)
- [11. Tools Integration](#11-tools-integration)
- [12. Global Parameters and Constraints](#12-global-parameters-and-constraints)
- [13. Architecture Decision Records](#13-architecture-decision-records)
- [14. Success Metrics](#14-success-metrics)
- [15. Related Documents](#15-related-documents)
- [16. Open Questions](#16-open-questions)

## 4. Scope

Mencakup source frontend, routing, state, service mock, storage browser, tema, testing, dan target hosting statis. Tidak mencakup implementasi Supabase atau infrastruktur produksi yang belum ada.

## 5. Goals

- Memisahkan view/component dari persistence melalui service dan store.
- Memusatkan route, role, konfigurasi aplikasi, dan token tema.
- Mendukung layout Ionic responsif dan alur data async yang dapat diganti backend.
- Menjaga perilaku demo dapat diuji secara unit dan browser.

## 6. Non Goals

- Menyediakan API server, database terkelola, RLS, atau session auth produksi.
- Menetapkan deployment otomatis.
- Menyembunyikan secret atau skor dari pengguna pada runtime mock.

## 7. Tech Stack Overview

| Area | Implementasi |
| --- | --- |
| UI | Vue 3 Composition API dengan `<script setup lang="ts">`, Ionic Vue 9 |
| Routing | `@ionic/vue-router`, Vue Router 5, guard sesi/role |
| State | Pinia stores untuk auth, materi, dan survei |
| Build | Vite 8, TypeScript strict, `vue-tsc`, plugin legacy |
| Styling | CSS Ionic dan token aplikasi di `src/theme/variables.css`; PT Sans |
| Persistence demo | `src/services/storage.ts`, localStorage/sessionStorage, mock database |
| Verification | Vitest, Vue Test Utils, Playwright Mobile Chrome |
| Hosting target | Cloudflare Pages, static `dist`, `public/_redirects` |

## 8. Architecture Pattern

Struktur mengikuti pola SPA berlapis ringan:

`views/components` → `composables/stores` → `services` → `mock database/storage`.

Router memuat shell responden/admin sebagai parent route. Shell memakai `IonTabs` pada layar kecil dan `IonSplitPane`/`IonMenu` pada layar besar. `src/config/navigation.ts` menjadi sumber menu kedua role; `src/config/app.ts` menjadi sumber identitas dan feature flag demo.

## 9. System Flow

1. `main.ts` membuat Vue app, Pinia, IonicVue, guard, router, dan tema.
2. Guard menunggu `authStore.restore()` sebelum keputusan navigasi.
3. Route auth dirender untuk tamu; route `/app` dan `/survey` untuk responden; `/admin` untuk admin.
4. View memanggil composable/store pada lifecycle Ionic, khususnya `onIonViewWillEnter`.
5. Store memanggil interface service async, lalu view menampilkan loading, success, empty, atau error.
6. Service mock membaca/menulis database browser dan mengembalikan salinan data.

## 10. Data Flow

- `authService` membaca kredensial mock, membuat/restore sesi, dan menghapus sesi/draft.
- `materialsService` memeriksa pre-test untuk detail/penyelesaian materi dan menulis progress.
- `surveysService` memeriksa kunci tahap, menyimpan draft, memvalidasi jawaban, dan membuat submission.
- `adminService` menyediakan operasi ringkasan, konten, responden, hasil, dan ekspor untuk role admin.
- `storageService` adalah satu-satunya boundary Web Storage; key memakai prefix `sehat-bersama:`.

Pada backend yang direncanakan, server harus mengambil user dari sesi terverifikasi, menghitung skor, menerapkan RLS/grants, dan tidak mengirim kunci skor ke responden. Kontrak rinci ada di `docs/backend-plan.md`.

## 11. Tools Integration

- Vite menjalankan dev server dan build artefak.
- ESLint dan Prettier memeriksa source.
- Vitest menjalankan unit test pada `tests/unit`.
- Playwright menjalankan E2E pada `tests/e2e` dan dapat memakai server eksternal melalui `PLAYWRIGHT_BASE_URL`.
- Cloudflare Pages direncanakan sebagai hosting statis; belum ada deployment otomatis.

## 12. Global Parameters and Constraints

- Node `.nvmrc`: 24.22.2; package minimal 24.15.0.
- Breakpoint utama: 768px untuk grid dan 992px untuk shell desktop.
- Gutter, radius, shadow, warna, dan tinggi field berasal dari token tema.
- Route page dibungkus `IonPage`; data halaman direfresh saat `onIonViewWillEnter`.
- Tidak memakai `any` atau UI library tambahan.
- Data browser dapat diubah pengguna dan tidak memberi isolasi/security produksi.

## 13. Architecture Decision Records

### ADR-001: Service interface sebagai boundary persistence

**Status:** Inferred from codebase; catatan keputusan eksplisit belum dikonfirmasi. **Keputusan:** view/store menggunakan interface service async agar mock dapat diganti Supabase tanpa mengubah komponen. **Konsekuensi:** service mock memiliki delay dan kontrak harus dipertahankan saat backend dibuat.

### ADR-002: Ionic shell responsif tunggal per role

**Status:** Inferred from codebase; catatan keputusan eksplisit belum dikonfirmasi. **Keputusan:** menu didefinisikan sekali; `IonTabs` digunakan di mobile dan `IonSplitPane` di desktop. **Konsekuensi:** `content-id`, nested outlet, dan lifecycle navigasi perlu diuji saat resize/refresh.

### ADR-003: Browser storage hanya untuk demo

**Status:** Implementasi demo teramati; belum merupakan keputusan backend produksi. **Keputusan:** database mock dan sesi disimpan pada storage browser untuk menjalankan boilerplate tanpa backend. **Konsekuensi:** data tidak aman, tidak tersinkron, dan tidak cocok untuk responden nyata.

## 14. Success Metrics

- Boundary service/store tetap dapat diuji dan diganti tanpa akses storage dari komponen.
- Route role, refresh route dalam, dan responsive shell lulus QA yang tersedia.
- Build menghasilkan SPA `dist` dengan fallback `_redirects` yang tersedia.

## 15. Related Documents

- [Product Requirements](prd.md)
- [Status](status.md)
- [Getting Started](../getting-started.md)
- [Data layer](../../data-layer.md)
- [Backend plan](../../backend-plan.md)

## 16. Open Questions

- TBD: kontrak backend final, strategi session, dan provider autentikasi.
- TBD: apakah studi multi-tenant diperlukan sebelum integrasi Supabase.
- TBD: target browser/perangkat resmi selain Mobile Chrome.
- TBD: konfigurasi deployment dan observability Cloudflare Pages.

