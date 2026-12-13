# API and Service Boundary Guideline

## 1. Summary

Aturan untuk kontrak service async dan boundary antara view/store dengan persistence pada frontend.

## 2. Scope

Mencakup interface di `src/services/`, pemanggilan dari store/composable/view, error propagation, dan adapter demo/Firebase melalui Vercel Function. [Panduan service](../../../src/services/README.md) memiliki struktur, kontrak HTTP aktual, dan contoh pemakaian.

## 3. Rules

- Setiap service domain mengekspor interface publik untuk operasi yang digunakan store atau composable.
- Service mengembalikan `Promise` untuk operasi persistence dan tidak mengekspos detail mock database kepada komponen.
- View tidak mengimpor `src/services/mock/*` dan tidak membaca database secara langsung.
- Validasi domain dan pemeriksaan role/tahap dilakukan pada service boundary, bukan hanya melalui tombol atau route guard.
- Service melempar `Error` dengan pesan yang dapat dipetakan ke state error pengguna; store/composable menangkap dan menyajikan retry bila relevan.
- Snapshot input yang digunakan setelah batas async harus dibuat sebelum `await` agar perubahan caller tidak mengubah operasi yang sedang berjalan.
- Kontrak DTO harus mempertahankan tipe dari `src/types/index.ts`; perubahan kontrak perlu memperbarui consumer dan test terkait.
- Backend production harus menghitung skor dan menegakkan otorisasi di server; aturan frontend mock tidak cukup untuk proteksi data.
- Gunakan `learningService`/`authService` untuk facade demo dan Firebase; service domain cloud untuk operasi eksplisit backend. CRUD boilerplate lama menolak mode Firebase agar data mock tidak tercampur.
- Gunakan `core/http.ts` untuk transport. Endpoint harus same-origin, token tidak disimpan manual, tidak ada retry mutasi otomatis, dan daftar berhalaman tidak boleh menggabungkan sesi berbeda.
- Handler HTTP hanya mengurus routing, parsing dan autentikasi; aturan bisnis/transaksi berada di `server/services`, akses dokumen bersama berada di `server/repositories`.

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

- DTO profil/pagination dimiliki `shared/contracts/api.ts`; peserta menerima skor dan ringkasan koreksi setelah kedua tes selesai. Submission lengkap tetap untuk admin.
- Error saat ini memakai `HTTP_<status>` atau kode spesifik transport. Katalog kode bisnis yang lebih rinci belum ditetapkan.

