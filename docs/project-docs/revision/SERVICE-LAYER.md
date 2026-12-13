# Service Firebase dan Vercel — 13 Desember 2026

Implementasi lokal berdasarkan rencana yang disetujui pengguna. Panduan pemakaian, struktur, pemetaan HTTP dan batas operasi dimiliki [src/services/README.md](../../../src/services/README.md); konfigurasi cloud tetap dimiliki [BACKEND-SETUP.md](BACKEND-SETUP.md).

## Hasil

- HTTP client reusable GET/POST/PUT/DELETE, autentikasi Firebase, timeout/cancellation, snapshot request dan penolakan respons/pagination ketika sesi berubah.
- Service domain cloud untuk profil, evaluasi, progres/media/flipbook, simulasi, peserta/hasil dan jadwal. Facade auth/learning existing telah terhubung, mode demo tetap tersedia.
- HTTP handler terpisah dari autentikasi, parsing, repository, dan transaksi bisnis. Kontrak POST action lama dipertahankan; resource baru dibatasi method dan aksi. GET learning tidak lagi membuat profil; POST profile melakukan provisioning peserta.
- Kesiapan jadwal, versi instrumen, scoring server, redaksi hasil peserta, lease/receipt AI, kebijakan perubahan jadwal dan pemeriksaan ulang admin di transaksi dipertahankan.
- CRUD konten boilerplate lama tetap demo saja; pada mode Firebase mengembalikan 501 daripada mengakses mock. Tidak menambahkan CMS instrumen, reset, penghapusan peserta/hasil, koleksi atau dependency.

## Validasi lokal

- Runtime Node v24.22.2. Build frontend dan typecheck server lulus; build masih memberi peringatan chunk besar dan penggunaan `__dirname` existing di Vite config.
- Typecheck frontend, server, dan E2E lulus.
- Hasil unit test tercatat di [laporan integrasi](FIREBASE-INTEGRATION.md#bukti-pemeriksaan).
- Lint terarah pada file integrasi lulus. Lint seluruh repo masih dapat memiliki temuan lama di luar scope integrasi.
- Pengujian baru mencakup envelope error, HTTP method/action, JSON/body limit, auth/provider/revocation, UID isolation, score redaction, locked posttest, final answer immutability, jadwal/concurrency/admin revoked, lease AI/failure/idempotency, pagination/cursor loop, input snapshot, token/body timeout, cancellation, network failure dan pergantian sesi.

Adapter Firestore dan provider AI pada unit test tetap terkontrol. Lihat [hasil uji Gemini langsung dan catatan pengguna](FIREBASE-INTEGRATION.md#bukti-pemeriksaan). Kontensi transaksi nyata belum diuji. npm run check:firebase hanya melakukan read-only check dan tidak mengubah project, rules, atau data cloud.

Documentation sync: clear.
