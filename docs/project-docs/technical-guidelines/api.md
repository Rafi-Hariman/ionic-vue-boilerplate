# API and Service Boundary Guideline

## 1. Summary

Aturan untuk kontrak service async dan boundary antara view/store dengan persistence pada frontend.

## 2. Scope

Mencakup interface di `src/services/`, pemanggilan dari store/composable/view, error propagation, dan adapter mock/backend. Tidak mencakup endpoint Supabase yang belum tersedia.

## 3. Rules

- Setiap service domain mengekspor interface publik untuk operasi yang digunakan store atau composable.
- Service mengembalikan `Promise` untuk operasi persistence dan tidak mengekspos detail mock database kepada komponen.
- View tidak mengimpor `src/services/mock/*` dan tidak membaca database secara langsung.
- Validasi domain dan pemeriksaan role/tahap dilakukan pada service boundary, bukan hanya melalui tombol atau route guard.
- Service melempar `Error` dengan pesan yang dapat dipetakan ke state error pengguna; store/composable menangkap dan menyajikan retry bila relevan.
- Snapshot input yang digunakan setelah batas async harus dibuat sebelum `await` agar perubahan caller tidak mengubah operasi yang sedang berjalan.
- Kontrak DTO harus mempertahankan tipe dari `src/types/index.ts`; perubahan kontrak perlu memperbarui consumer dan test terkait.
- Backend production harus menghitung skor dan menegakkan otorisasi di server; aturan frontend mock tidak cukup untuk proteksi data.

## 4. Preferred Patterns

- Gunakan `authService`, `materialsService`, `surveysService`, dan `adminService` sebagai boundary domain.
- Letakkan state loading/error/reset di Pinia store atau composable yang memakai service.
- Buat adapter backend yang mengimplementasikan interface yang sama sebelum mengubah view.
- Uji service untuk akses langsung melalui URL, role salah, tahap terkunci, retry, dan duplikasi mutasi.

## 5. Anti-Patterns

- Memanggil `storageService` atau `readDatabase()` dari template/component.
- Menganggap guard route sebagai enforcement keamanan.
- Menerima skor dari browser sebagai nilai otoritatif backend.
- Mengubah interface service tanpa memperbarui store, view, dan test pemanggil.

## 6. Related Docs

- [Architecture](../foundation/architecture.md)
- [Product Requirements](../foundation/prd.md)
- [Backend plan](../../backend-plan.md)
- [Storage guideline](storage.md)

## 7. Open Questions

- TBD: bentuk DTO terpisah untuk responden dan admin pada adapter backend.
- TBD: mekanisme error code terstruktur setelah API nyata tersedia.

