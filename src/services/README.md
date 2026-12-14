# Service TAMARA

Pemakaian frontend dimulai dari `@/services`. Store tetap menjadi pemilik state loading/error. `authService` dan `learningService` memilih mode demo/Firebase; layanan dengan prefix `cloud` serta `profileService` dan `participantService` khusus backend Firebase. Mode Firebase tidak beralih ke mock ketika gagal.

```ts
import { authService, learningService } from '@/services';

const user = await authService.restoreSession();
if (user?.role === 'respondent') {
  const state = await learningService.load(user);
  console.log(state.learning.media);
}
```

Untuk operasi domain pada sesi Firebase yang sudah login:

```ts
import { cloudAssessmentService, participantService, ApiError } from '@/services';

try {
  await cloudAssessmentService.start('pretest');
  await cloudAssessmentService.saveAnswer('pretest', 0, 1);
  // submit hanya setelah seluruh jawaban lengkap dan konfirmasi pengguna.
} catch (cause) {
  if (cause instanceof ApiError && cause.status === 409) {
    // Muat ulang status dari server; jangan menimpa perubahan pihak lain.
  }
  throw cause;
}

// Admin saja. listPage untuk tampilan bertahap; listAll untuk kebutuhan ekspor existing.
const controller = new AbortController();
const page = await participantService.listPage(null, { signal: controller.signal });
// Simpan jadwal memakai expectedSchedule dari snapshot peserta terakhir.
```

## Struktur

| Lokasi | Tanggung jawab |
| --- | --- |
| `core/http.ts` | Transport GET/POST/PUT/DELETE, ApiError, timeout, cancellation, snapshot input |
| `core/client.ts` | Endpoint same-origin dan token Firebase pengguna aktif |
| `auth/profile.ts` | Sinkronisasi profil; pembuatan peserta dilakukan lewat POST |
| `learning/cloud.ts` | Baca progres, konfirmasi media, progres flipbook |
| `assessments/cloud.ts` | Mulai evaluasi, simpan jawaban, submit final |
| `simulation/cloud.ts` | Kirim percakapan dengan requestId, selesai/lewati |
| `admin/participants.ts` | Pagination peserta/hasil dan jadwal posttest |
| `api.ts` | Adapter kompatibilitas POST action lama |
| `../../server/http` | Batas HTTP, parsing/validasi input, pemetaan route, respons aman |
| `../../server/auth` | Verifikasi ID token termasuk revocation dan role admin |
| `../../server/repositories` | Referensi, baca, pembuatan dan pagination dokumen peserta |
| `../../server/services` | Transaksi aturan bisnis, profil, jadwal dan simulasi |
| `../../shared/contracts` | DTO profil, pagination, jadwal, percakapan, envelope HTTP |

Service root `admin.ts`, `materials.ts`, `surveys.ts` adalah CRUD boilerplate lama. Semuanya menolak mode Firebase dengan `DEMO_ONLY` (501); katalog/instrumen V3 masih dimiliki source versioned, bukan CMS Firestore. Pemindahan katalog/instrumen ke CMS dan penghapusan data penelitian memerlukan aturan bisnis tersendiri.

## Kontrak HTTP aktual

Semua resource melalui `/api/tamara?resource=...`, memakai `Authorization: Bearer <Firebase ID token>`. Satu Function tetap dipakai agar tidak menambah konfigurasi routing/deployment.

| Method | Resource | Payload |
| --- | --- | --- |
| POST | `profile` | `{}` |
| GET | `learning` | — |
| POST | `assessments/start` | `type`, `instrumentVersion` |
| PUT | `assessments/answers` | `type`, `index`, `answer`, `instrumentVersion` |
| POST | `assessments/submissions` | `type`, `instrumentVersion` |
| PUT | `learning/media` | `kind`, `confirmed: true`, `progress` wajib untuk module |
| PUT | `learning/flipbook` | `progress` |
| POST | `simulation/turns` | `scenario`, `message`, `requestId`, `turn`, serta `practiceId` opsional untuk latihan ulang |
| PUT | `simulation/decision` | `action: simulationSkip` atau `simulationComplete` |
| GET | `admin/participants` | query `cursor` opsional |
| GET | `admin/settings` | Mode akses posttest dan revisi saat ini |
| PUT | `admin/posttest-mode` | `immediate` (boolean), `revision` dari admin/settings |
| PUT | `admin/schedule` | `uid`, `value`, `expectedSchedule` |

GET tidak membuat atau memodifikasi dokumen. Panggil sinkronisasi profil melalui auth terlebih dahulu. Endpoint POST tanpa resource masih menerima action lama dengan aturan bisnis yang sama, termasuk pembuatan profil pada legacy load. Aksi yang bertentangan dengan resource ditolak.

Sesi pertama tidak mengirim `practiceId`. Setelah status `completed`, gunakan satu UUID baru per latihan ulang dan pertahankan ID tersebut untuk ketiga giliran. `GET learning` mengembalikan sesi terakhir yang sudah memiliki pasangan pesan tersimpan. Giliran ketiga latihan ulang menyimpan refleksi tanpa perlu mengirim ulang keputusan simulasi.

Sukses: `{ data: T }`. Gagal: `{ error: string, code: string }` serta status HTTP. `ApiError` menyediakan `status` dan `code`; 0 berarti kegagalan lokal/jaringan/pembatalan. HTTP 204 didukung transport. Generic `T` memeriksa tipe saat kompilasi; transport memvalidasi envelope, bukan seluruh schema domain respons.

`apiClient.delete()` siap untuk resource mendatang, tetapi **belum ada endpoint penghapusan domain**. DELETE pada resource saat ini mengembalikan 405. Tidak ada izin otomatis untuk menghapus peserta, draft, submission atau transkrip.

HTTP client memakai timeout default 50 detik termasuk pembacaan token/body, menerima `signal`/`timeoutMs`, dan memeriksa objek sesi sebelum mengirim serta setelah membaca respons. Token hanya dikirim ke endpoint origin aplikasi; redirect ditolak. Tidak ada retry otomatis, terutama pada mutasi. Untuk pesan AI, ulangi menggunakan requestId dan isi yang sama setelah memuat ulang status; receipt/lease server tetap dipertahankan. Timeout atau cancellation tidak menjamin transaksi server dibatalkan.

## Konfigurasi dan batas validasi

Tidak menambah dependency, koleksi atau migrasi. Ikuti [setup backend](../../docs/project-docs/revision/BACKEND-SETUP.md) untuk Google Auth, environment server/client, provision admin dan peninjauan rules. Admin SDK hanya berada dalam `server/`; client tidak membaca/menulis Firestore secara langsung. Dengan `VITE_DATA_MODE=firebase` dan `VITE_DESIGN_PREVIEW=false`, `npm run dev` memuat Firebase pada client dan menjalankan `/api/tamara` melalui middleware lokal di Vite. Kredensial server hanya dibaca dalam proses Node lokal.

Validasi lokal 13 Desember 2026: lihat [laporan service](../../docs/project-docs/revision/SERVICE-LAYER.md). Pengujian memakai adapter Firestore/provider terkontrol; belum membuktikan deployment, transaksi Firestore nyata atau koneksi Gemini.
