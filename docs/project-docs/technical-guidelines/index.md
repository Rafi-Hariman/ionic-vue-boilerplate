# Technical Guidelines Registry

## 1. Description

Registry pedoman teknis lintas kode yang diturunkan dari pola berulang pada codebase Sehat Bersama.

## 2. Important

Pedoman ini berlaku untuk implementasi frontend saat ini. Aturan backend produksi tetap harus disesuaikan dengan kontrak dan kontrol server yang belum diterapkan.

## 3. Table of Contents

- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Active Guidelines Registry](#7-active-guidelines-registry)
- [8. Registry Rules & Ownership](#8-registry-rules--ownership)
- [9. Success Metrics](#9-success-metrics)
- [10. Related Documents](#10-related-documents)
- [11. Open Questions](#11-open-questions)

## 4. Scope

Mencakup boundary service, storage, UI/UX, dan verification yang berulang pada source, konfigurasi, dan tests.

## 5. Goals

- Menjaga implementasi baru konsisten dengan pola repository.
- Memisahkan aturan frontend demo dari keputusan backend yang belum dibuat.

## 6. Non Goals

- Menjadi pengganti dokumentasi produk atau arsitektur.
- Menetapkan library baru atau memperluas scope aplikasi.

## 7. Active Guidelines Registry

| Guideline | Domain | Purpose | Owner | Review Trigger |
| --- | --- | --- | --- | --- |
| [api.md](api.md) | API/service boundary | Kontrak service async dan isolasi view/store dari persistence | TBD | Perubahan interface service atau backend adapter |
| [storage.md](storage.md) | Storage | Aturan akses Web Storage dan lifecycle data mock | TBD | Perubahan persistence, key, atau session lifecycle |
| [ui-ux.md](ui-ux.md) | UI/UX | Ionic layout, token tema, responsif, dan aksesibilitas dasar | TBD | Perubahan desain system atau shell |
| [testing.md](testing.md) | Testing | Lapisan test, command, dan kontrak verifikasi | TBD | Perubahan test runner, script, atau acceptance criteria |

## 8. Registry Rules & Ownership

- File yang terdaftar di sini harus berisi aturan yang dapat ditelusuri ke codebase.
- Pemilik dan review trigger masih `TBD` sampai tim menetapkannya.
- Perubahan kontrak harus memperbarui guideline terkait dan dokumen pemiliknya.

## 9. Success Metrics

Perubahan frontend dapat diperiksa terhadap aturan boundary, tema, responsif, dan test yang konsisten.

## 10. Related Documents

- [Project index](../index.md)
- [Architecture](../foundation/architecture.md)
- [QA report](../../qa.md)

## 11. Open Questions

- TBD: owner teknis untuk setiap guideline.
- TBD: apakah guideline backend akan dipisah saat Supabase mulai diimplementasikan.

