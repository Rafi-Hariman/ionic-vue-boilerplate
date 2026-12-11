# Testing Guideline

## 1. Summary

Aturan lapisan verification yang digunakan untuk memeriksa service, store, utility, component, dan alur browser.

## 2. Scope

Mencakup Vitest unit tests, Playwright E2E, TypeScript/lint/build checks, dan skenario acceptance frontend. Tidak mencakup penetration test, RLS test, atau device lab production.

## 3. Rules

- Unit test berada di `tests/unit/**/*.spec.{js,ts}` dan dijalankan dengan `npm run test:unit`.
- E2E berada di `tests/e2e` dan dijalankan dengan `npm run test:e2e` menggunakan Playwright Mobile Chrome.
- Perubahan pada service/store harus menguji success, invalid input, permission/role, locked stage, failure, retry, dan duplicate/concurrent mutation bila relevan.
- Perubahan UI harus menguji hasil yang terlihat pengguna dan interaksi penting, bukan hanya keberadaan component.
- Verifikasi quality gate mengikuti script repository: `npm run lint`, `npm run test:unit`, dan `npm run build`; E2E dijalankan ketika alur browser terdampak.
- Jangan mengklaim device atau hosting verification dari hasil emulator lokal.
- Test harus mengisolasi data demo yang dapat berubah dan tidak bergantung pada urutan test lain.
- Acceptance criteria yang belum teruji harus dicatat sebagai keterbatasan, bukan dianggap lulus.

## 4. Preferred Patterns

- Uji kontrak storage, auth guard, service validation, scoring, CSV, stores, dan komponen reusable secara unit.
- Gunakan E2E untuk alur lintas halaman: login, tahap survei, admin result, ekspor, refresh, dan responsive overflow.
- Gunakan `PLAYWRIGHT_BASE_URL` untuk menguji server yang sudah berjalan dan hindari menjalankan server kedua.
- Catat tanggal, runtime, viewport, dan batasan device/hosting dalam laporan QA.

## 5. Anti-Patterns

- Mengganti unit/E2E dengan snapshot kosong atau test creation-only untuk alur penting.
- Menyebut build atau device test lulus tanpa menjalankan command atau mencatat bukti.
- Membiarkan data dari satu user/test memengaruhi test berikutnya.
- Menguji hanya tombol UI tanpa memeriksa service, state, dan hasil navigasi.

## 6. Related Docs

- [Getting Started](../getting-started.md)
- [Project Status](../foundation/status.md)
- [QA report](../../qa.md)
- [package.json](../../../package.json)

## 7. Open Questions

- TBD: coverage threshold formal dan CI provider.
- TBD: browser matrix resmi dan device test automation.

