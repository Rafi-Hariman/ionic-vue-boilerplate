# Project Status

## 1. Description

Status implementasi Sehat Bersama berdasarkan repository dan QA report yang tersedia pada 9 Desember 2026.

## 2. Important

Status ini **Inferred from codebase** dan laporan QA bertanggal 5 Desember 2026. Tidak ada deployment produksi yang terdeteksi. “Lulus” di bawah berarti bukti yang tercantum dalam laporan QA, bukan jaminan keamanan produksi.

## 3. Table of Contents

- [1. Description](#1-description)
- [2. Important](#2-important)
- [3. Table of Contents](#3-table-of-contents)
- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Current State](#7-current-state)
- [8. Recent Accomplishments](#8-recent-accomplishments)
- [9. Upcoming Focus](#9-upcoming-focus)
- [10. Key Metrics](#10-key-metrics)
- [11. Roadmap](#11-roadmap)
- [12. Epics](#12-epics)
- [13. Risks/Blockers](#13-risksblockers)
- [14. Success Metrics](#14-success-metrics)
- [15. Related Documents](#15-related-documents)
- [16. Open Questions](#16-open-questions)

## 4. Scope

Mencatat kondisi codebase, hasil validasi, fokus berikutnya, dan risiko tingkat proyek. Detail teknis dan rencana backend tetap berada di dokumen sumber masing-masing.

## 5. Goals

- Menyediakan gambaran status yang dapat dilacak dari bukti repository.
- Memisahkan kemampuan demo yang sudah ada dari integrasi produksi yang belum ada.
- Menjaga risiko dan pekerjaan lanjutan terlihat sebelum backend atau deployment dilakukan.

## 6. Non Goals

- Menjadi backlog sprint lengkap.
- Mengklaim kesiapan produksi, keamanan, atau kepatuhan.
- Menggantikan laporan QA atau rencana backend.

## 7. Current State

**Brownfield, frontend demo aktif.** Implementasi utama tersedia untuk auth mock, routing/guard role, shell responsif, materi, progres, kuesioner dengan draft, admin, dan ekspor XLSX pada admin V3. Backend, autentikasi nyata, dan deployment belum diterapkan. Branch design/client-bold-v3 kini memiliki frontend V3 dengan gaya client, lima tab, login dummy, dan admin. Batas dan hasil verifikasi dicatat di development/v3-client-style-validation.md.

## 8. Recent Accomplishments

- Audit gaya visual client, pemetaan menu V3 ke route Ionic, dan rencana konversi mobile-first ditambahkan; menunggu persetujuan sebelum implementasi.
- Commit terbaru menambahkan alur kuesioner dan perbaikan navigasi mode fokus.
- README, data-layer, backend-plan, dan QA report tersedia.
- QA report mencatat lint lulus, 33 unit test lulus, build lulus, dan 34 E2E lulus pada lingkungan yang disebutkan.
- Fallback SPA `dist/_redirects` tersedia pada artefak build yang dilaporkan.

## 9. Upcoming Focus

1. Tinjau frontend V3 pada branch design/client-bold-v3; arah lima tab dan mode terang indigo telah disetujui.
2. CTA Google kini membuka pemilih email dummy; integrasi OAuth nyata tetap tahap terpisah.
3. Laporan verifikasi frontend V3 tersedia pada development/v3-client-style-validation.md: 34 unit dan 4 E2E lulus; lint penuh terhambat file hook existing.
4. Tentukan kontrak backend, autentikasi, RLS, scope studi, dan kriteria privasi sebelum integrasi produksi.

## 10. Key Metrics

| Metrik              | Bukti saat ini                                   |
| ------------------- | ------------------------------------------------ |
| Unit test           | 33 lulus menurut QA report                       |
| E2E                 | 34 lulus menurut QA report                       |
| Target viewport     | 360, 390, 768, 1280px tercakup dalam QA otomatis |
| Deployment produksi | Belum ada bukti deployment                       |
| Backend production  | Belum diimplementasikan                          |

## 11. Roadmap

Area lanjutan berikut berasal dari batasan dan rencana yang tersedia; urutan, owner, serta jadwal implementasi belum disetujui.

| Area                            | Status                                   | Catatan                                     |
| ------------------------------- | ---------------------------------------- | ------------------------------------------- |
| Frontend demo dan shell         | Selesai untuk scope saat ini             | Dibuktikan oleh source dan QA report        |
| Konversi gaya visual client     | Frontend V3 tersedia                     | Branch baru; frontend V3 tersedia           |
| QA otomatis                     | Selesai untuk lingkungan yang dilaporkan | Perangkat nyata belum diverifikasi          |
| Supabase/backend                | Belum dimulai                            | Hanya ada rencana di `docs/backend-plan.md` |
| Hosting Cloudflare Pages        | Direncanakan                             | Belum ada deployment/smoke test             |
| Keamanan dan kepatuhan produksi | TBD                                      | Wajib sebelum data nyata                    |

## 12. Epics

Pengelompokan berikut adalah **Inferred from codebase**, bukan backlog yang sudah disetujui.

- **E1 — Demo research flow:** auth, role, materi, survei, progres, dan hasil.
- **E2 — Admin content and export:** CRUD mock, proteksi konten, hasil, CSV.
- **E3 — Production backend:** Supabase, RLS, server-side scoring, dan autentikasi nyata (**TBD**).
- **E4 — Release readiness:** hosting, device QA, observability, security/compliance (**TBD**).

## 13. Risks/Blockers

- Browser storage dan guard frontend tidak memberi keamanan atau privasi produksi.
- Skor option masih bagian dari tipe/data mock dan dapat terlihat di browser.
- Persetujuan penelitian belum dikumpulkan atau diverifikasi.
- Backend plan menyebut kebutuhan multi-studi, RLS, dan server scoring yang belum ada.
- QA perangkat nyata dan deployment Cloudflare Pages belum dilakukan.
- Bundle utama dilaporkan sekitar 1,28 MB sebelum gzip; optimasi belum menjadi scope yang disetujui.

## 14. Success Metrics

- Status setiap milestone memiliki bukti dari commit, source, atau laporan QA.
- Tidak ada klaim kesiapan produksi sebelum backend, security, dan device/deployment checks selesai.
- Fokus berikutnya disepakati sebelum menambah implementasi di luar spesifikasi.

## 15. Related Documents

- [Product Requirements](prd.md)
- [Architecture](architecture.md)
- [Getting Started](../getting-started.md)
- [QA report](../../qa.md)
- [Backend plan](../../backend-plan.md)
- [JOBS specification](../../../JOBS.md)

## 16. Open Questions

- TBD: fase aktif dan target tanggal setiap fase.
- TBD: owner keputusan backend, keamanan, dan deployment.
- TBD: format release dan cadence formal meskipun changelog awal sudah dibuat.
- TBD: kriteria go-live dan data governance penelitian.
