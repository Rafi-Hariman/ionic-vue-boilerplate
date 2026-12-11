# Storage Boundary Guideline

## 1. Summary

Aturan penggunaan browser storage pada runtime mock dan lifecycle sesi/draft.

## 2. Scope

Mencakup `src/services/storage.ts`, key prefix, local/session scope, session auth, draft kuesioner, dan reset data mock. Tidak mencakup database production atau secret management.

## 3. Rules

- Hanya `src/services/storage.ts` yang mengakses `window.localStorage` atau `window.sessionStorage`.
- Semua key memakai prefix `sehat-bersama:` melalui `storageService`; komponen tidak membuat key mentah.
- `localStorage` hanya dipakai untuk sesi ketika pengguna memilih Remember me; sesi biasa memakai `sessionStorage`.
- Kata sandi tidak disimpan di storage sesi.
- Draft kuesioner memakai pola key `draft:{userId}:{surveyId}` melalui service survei.
- Operasi storage dibungkus `try/catch` dan kegagalan dilaporkan sebagai error yang dapat dicoba kembali.
- Logout dan perpindahan akun menghapus sesi dan draft sesuai lifecycle yang disepakati.
- Browser storage mock tidak boleh dipakai untuk data responden asli, token service role, atau kunci skor rahasia.

## 4. Preferred Patterns

- Gunakan `storageService.read`, `write`, `remove`, dan `removePrefix`.
- Validasi bentuk data yang dibaca sebelum digunakan, seperti `validateDraft`.
- Sediakan reset terisolasi berdasarkan prefix saat demo perlu diulang.
- Pindahkan persistence ke adapter server sebelum aplikasi menyimpan data penelitian nyata.

## 5. Anti-Patterns

- Menulis `localStorage.setItem` langsung di view atau component.
- Menyimpan password, access token, atau skor private di browser storage.
- Menghapus semua storage origin tanpa prefix `sehat-bersama:`.
- Menganggap data storage browser dapat dipercaya atau tersinkron antarperangkat.

## 6. Related Docs

- [Architecture](../foundation/architecture.md)
- [API/service boundary](api.md)
- [Data layer](../../data-layer.md)
- [Backend plan](../../backend-plan.md)

## 7. Open Questions

- TBD: strategi migration/reset saat adapter backend mulai digunakan.
- TBD: lifecycle draft server-side dan kebijakan retention.

