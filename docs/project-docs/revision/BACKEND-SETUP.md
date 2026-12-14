# Setup TAMARA — demo, Firebase, dan Gemini

Pemilik panduan konfigurasi revisi aktif pada branch `design/client-bold-v3`. Project bersama sudah ditetapkan dan konfigurasi lokal ditautkan. Pemeriksaan read-only Authentication dan Firestore berhasil. Login Google lokal dikonfirmasi pengguna; login browser produksi masih memerlukan sesi nyata. Lihat [laporan batch 03](IMPLEMENTATION-BATCH-03.md) untuk batas validasinya.

## 1. Mode demo lokal opsional

Gunakan Node sesuai `.nvmrc` dan dependency dari `package-lock.json`:

```sh
npm ci
npm run dev -- --port 8100
```

Untuk demo, tetapkan VITE_DATA_MODE=demo di .env.local sebelum menjalankan Vite. Mode ini dan pratinjau desain hanya diizinkan di localhost, 127.0.0.1 atau [::1] saat development. Default aplikasi adalah Firebase. Pada layar Login, masukkan email untuk mencoba aplikasi. `admin@gmail.com` membuka admin demo; email lain membuka responden. Tidak memakai kata sandi dan tidak melakukan autentikasi Google. Tiga fixture V3 bersifat fiktif; detail jawaban yang tidak ada tidak direkayasa.

Data pembelajaran V3 disimpan melalui service di localStorage dengan key `sehat-bersama:tamara:participants:v3`; sesi demo di sessionStorage. Logout menutup sesi, sementara progres/draft V3 yang tersimpan tetap tersedia untuk kunjungan berikutnya pada origin yang sama. Jangan gunakan akun atau data penelitian asli. Data tidak disinkronkan antarperangkat. Untuk mengulang demo, hapus key tersebut serta sesi mock melalui DevTools; menghapus seluruh key `sehat-bersama:` juga menghapus data boilerplate lama pada origin itu.

## 2. Environment

Build memerlukan VITE_DATA_MODE=firebase dan empat variabel Firebase Web App. Hapus VITE_DESIGN_PREVIEW atau isi false. Pada Vercel gunakan TAMARA_BACKEND_ENABLED=true dan TAMARA_APP_ORIGIN=https://modul-interaktif-web.vercel.app tanpa garis miring akhir. Preview juga dapat memakai origin HTTPS VERCEL_URL milik deployment tersebut. API mengikuti origin halaman melalui /api/tamara.

Pada Vercel gunakan kredensial inline Admin SDK dari project yang sama. Kosongkan GOOGLE_APPLICATION_CREDENTIALS, FIRESTORE_EMULATOR_HOST dan FIREBASE_AUTH_EMULATOR_HOST. Agar simulasi aktif, isi TAMARA_AI_ENABLED=true beserta model dan kunci Gemini. Validasi build memeriksa konfigurasi tanpa menguji kredensial. Setelah deploy, uji login Google, penyimpanan progres setelah reload dan satu percakapan simulasi dengan akun uji.

Salin `.env.example` menjadi `.env.local` untuk pengembangan lokal, lalu isi melalui lingkungan aman. Berkas `.env*` selain contoh diabaikan Git. Jangan kirim credential ke percakapan atau menyimpannya dalam dokumentasi. Restart server setelah mengubah environment; `VITE_*` dimasukkan saat frontend dibangun.

| Variabel                                                                                                 | Fungsi                                                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_DATA_MODE`                                                                                         | `demo` atau `firebase`. Mode Firebase tidak beralih otomatis ke demo ketika konfigurasi gagal.                                          |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Konfigurasi publik Firebase Web App yang dipilih. API key Web Firebase berbeda dari secret Gemini.                                      |
| `VITE_AUTH_REDIRECT_ENABLED`                                                                             | Default `false`; aktifkan hanya setelah persyaratan auth domain/pengalihan dikonfigurasi. Popup merupakan jalur utama.                  |
| `TAMARA_BACKEND_ENABLED`                                                                                 | Server hanya melayani API ketika bernilai `true`.                                                                                       |
| `TAMARA_APP_ORIGIN`                                                                                      | Origin aplikasi persis, termasuk skema dan port lokal bila ada, tanpa path atau garis miring akhir.                                     |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`                                   | Credential Admin SDK **server saja** dari project yang sama dengan Web App. Private key dapat memuat newline atau literal `\n`.         |
| `TAMARA_AI_ENABLED`, `GEMINI_API_KEY`, `GEMINI_MODEL`                                                    | Gemini aktif hanya bila flag `true`, key dan model terisi. Pilih model yang mendukung generateContent API; tidak ada default model rekaan. |

Semua variabel selain `VITE_*` di tabel adalah **server saja**, tidak boleh diberi prefix `VITE_`. Nilai `YOUR_*` harus diganti sebelum aktivasi. `.env.example` tidak mengaktifkan layanan cloud.

## 3. Firebase Google Authentication

1. Gunakan project `modul-interaktif-web` dan Web App existing yang sama dengan React. Ionic menggantikan aplikasi React dan membaca database yang sama tanpa menyalin atau menghapus data peserta.
2. Aktifkan provider Google, sesuaikan domain yang diizinkan, dan gunakan konfigurasi SDK Web App tersebut.
3. Siapkan Firestore dan credential Admin SDK pada lingkungan server tepercaya. UID dari token menjadi identitas data; email frontend bukan sumber role admin.
4. Isi environment Firebase pada client dan server yang menunjuk project yang sama. Aktifkan backend, lalu bangun frontend dengan mode `firebase`.

Sesi Google memakai `browserSessionPersistence`. Pesan batal, popup terblokir, domain tidak diizinkan, dan kegagalan jaringan tersedia. Fallback redirect hanya tampil saat diaktifkan. Pada browser dengan pembatasan penyimpanan lintas situs, ikuti [praktik resmi redirect Firebase](https://firebase.google.com/docs/auth/web/redirect-best-practices), termasuk konfigurasi auth domain/proxy bila dipilih. Mengubah flag saja tidak menyiapkan proxy. Tidak ada reverse proxy Auth otomatis dalam repository ini.

Referensi: [Google Sign-In](https://firebase.google.com/docs/auth/web/google-signin), [verifikasi ID token](https://firebase.google.com/docs/auth/admin/verify-id-tokens).

## 4. Provision admin awal

Admin awal sesuai konteks proyek adalah akun Google `worldofplate@gmail.com`. Setelah akun itu login sehingga UID tersedia, operator tepercaya memuat environment server dari tempat aman dan menjalankan:

```sh
node --env-file=.env.local scripts/provision-admin.mjs FIREBASE_UID --confirm
```

`FIREBASE_UID` adalah placeholder UID akun, bukan email. Script memeriksa akun tidak dinonaktifkan, email terverifikasi yang tepat, serta provider Google, lalu menulis `admins/{uid}.active=true`. Script tidak memuat `.env.local` sendiri: variabel server harus sudah tersedia pada proses. Jangan jalankan pada project yang belum dikonfirmasi. Keluar dan login kembali untuk memperbarui role UI.

Role API selalu dibaca dari dokumen server tersebut; allowlist `admin@gmail.com` hanya berlaku dalam demo. Akun admin yang sempat login sebelum provision mungkin sudah memiliki dokumen peserta; script tidak menghapus data tersebut. Tidak ada UI pemberian role, reset hasil, atau penghapusan data.

## 5. Penyimpanan dan rules

Ionic TAMARA meneruskan React dan memakai Firebase project **modul-interaktif-web**, database **(default)** di **asia-southeast2**, serta Web App yang sama. React tidak lagi menjadi target operasional. Konfigurasi lokal diadopsi setelah pemeriksaan project ID dan service account; private key tetap berada dalam file lokal yang diabaikan Git.

| Koleksi | Data |
| --- | --- |
| users/{uid} | Identitas Google dan aktivitas terakhir. |
| settings/posttest | Mode global, revisi, waktu dan UID admin terakhir. |
| progress/{uid} | Timestamp tahap, keputusan simulasi, jadwal, ionicFlipbook, ionicPracticeId dan ionicPracticeLastAttemptAt. |
| assessments/{uid}/attempts/{pretest,posttest} | Versi instrumen, jawaban ID soal/opsi, revisi, nilai dan timestamp final. |
| simulationAttempts/{uid}/attempts/current | Skenario sinta/dimas, transkrip asli, feedback dan lease. |
| simulationAttempts/{uid}/attempts/practice-{practiceId} | Transkrip, skenario, refleksi dan waktu selesai tiap latihan ulang. |
| admins/{uid} | active:true sebagai sumber otorisasi admin. |

Rules lokal disamakan dengan rules shared existing. Seluruh write melalui API tepercaya. Rules existing sudah divalidasi dan dirilis ulang tanpa perubahan isi. Pengujian cloud memakai dokumen sementara terisolasi yang dibersihkan setelah pengujian; data peserta existing dipertahankan.

Pretest dan posttest memakai versi `tamara-knowledge-attitude-v3`. Nomor 1–10 mengukur pengetahuan (10 poin per jawaban benar). Nomor 11–20 mengukur sikap (SS/S/TS/STS bernilai 4/3/2/1, dibalik untuk butir sikap 3 dan 7 atau nomor layar 13 dan 17). Skor sikap 10–40 ditampilkan terpisah dari pengetahuan. Draf v1 dan v2 melanjutkan 10 butir pengetahuan yang sama. Hasil final lama tetap tersimpan dengan versi aslinya. Draf versi lain tetap diblokir. Unit modul lama dipertahankan tanpa mengarang riwayat halaman flipbook. Transaksi hanya mengubah field terkait aksi. Revision melindungi jawaban dari tab usang; lease dan receipt mencegah permintaan AI ganda.

## 6. Kontrak API

Service aktif memakai GET/POST/PUT melalui `/api/tamara?resource=...`; pemetaan resource dan contoh pemakaian dimiliki [panduan service](../../../../src/services/README.md). POST `/api/tamara` tanpa resource tetap mendukung kontrak action berikut untuk kompatibilitas. Token `Authorization: Bearer <Firebase ID token>` diverifikasi termasuk pencabutan; provider Google dan email terverifikasi diwajibkan. Origin diperiksa terhadap environment server serta URL deployment Vercel yang tepat, body JSON dibatasi 24 KB, respons `private, no-store`. UID responden diambil dari token.

| `action`                               | Payload tambahan                                 | Hasil/aturan                                                                                                   |
| -------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `profile`                              | —                                                | Profil dan role dari server; membuat peserta baru jika belum ada dan bukan admin.                              |
| `load`                                 | —                                                | Envelope status milik pengguna, waktu server, ketersediaan AI dan kebijakan edit jadwal.                       |
| `startAssessment`                      | `type`, `instrumentVersion`                      | Memeriksa tahap dan jadwal saat evaluasi dibuka.                                                               |
| `answer`                               | `type`, `index`, `answer`, `instrumentVersion`   | Menyimpan pilihan valid pada draft evaluasi yang belum final.                                                  |
| `submit`                               | `type`, `instrumentVersion`                      | Menghitung skor di server, menetapkan waktu server, dan menyimpan sekali; retry tidak membuat submission baru. |
| `flipbook`                             | `progress`                                       | Memvalidasi/merangkum halaman dan misi; log maksimal 200.                                                      |
| `complete`                             | `kind`, `confirmed:true`, `progress` untuk modul | Pretest wajib; modul harus pernah mencapai halaman terakhir. Video dikonfirmasi manual.              |
| `simulationSend`                       | `scenario`, `message`, `requestId`, `turn` dan `practiceId` opsional | Tiga giliran per sesi, server memanggil Gemini dan menyimpan pasangan pesan atomik.                                     |
| `simulationSkip`, `simulationComplete` | —                                                | Modul dan video wajib, selesai memerlukan tiga pasangan pesan. Status dilewati berbeda dari selesai.                |
| `adminList`                            | `cursor` opsional                                | Admin saja, 100 peserta/halaman. Service mengambil seluruh halaman sebelum ekspor.                             |
| `posttestMode` | `immediate`, `revision` | Mengubah mode posttest untuk semua peserta. |
| `schedule`                             | `uid`, `value`, `expectedSchedule`               | Admin saja; validasi kesiapan, format WIB, kebijakan edit dan perubahan serentak.                              |

Sukses berbentuk `{data: ...}`, kegagalan `{error: ..., code: ...}` dengan status HTTP. DTO tambahan dimiliki `shared/contracts/api.ts`; bentuk domain tetap dimiliki `shared/learning.ts`, `shared/assessments.ts`, dan `shared/flipbook.ts`. Endpoint terpisah di Project Context adalah contoh konseptual. DELETE tersedia pada transport reusable, tetapi belum ada operasi penghapusan domain; resource existing menolaknya dengan 405.

Sebelum kedua tes selesai, scoresRedacted bernilai true dan angka nol hanya menandakan tes selesai. Setelah posttest selesai, peserta menerima nilai pre dan post sebenarnya, termasuk nol, serta results berisi jumlah benar, total soal dan koreksi untuk soal posttest yang salah pada instrumen yang dikenali. Jika skor sumber tidak tersedia, nilai tetap disembunyikan. Submission dan draf final tidak dikirim ke peserta. Kunci instrumen development tetap terdapat pada bundle karena mode demo berbagi scorer; implementasi ini tidak mengklaim kerahasiaan instrumen penelitian.

## 7. Jadwal, evaluasi, media, dan Gemini

- Menu Pengaturan membaca mode melalui GET `admin/settings` dan mengubah mode global melalui PUT `admin/posttest-mode`. Hanya admin aktif yang dapat menyimpan. Transaksi memeriksa revisi dari `admin/participants` dan menolak perubahan bersamaan yang sudah kedaluwarsa. Tanpa dokumen pengaturan, Mode Demo aktif dengan revisi 0. Perubahan tetap berlaku sampai admin menggantinya lagi.
- Kedua mode mensyaratkan pretest, modul, video dan keputusan simulasi. Mode Demo membuka posttest langsung. Mode Penelitian menghitung 168 jam sejak keputusan pertama menyelesaikan atau melewati simulasi berdasarkan waktu server. Latihan ulang tidak mengubahnya. Jadwal manual hanya berlaku untuk data lama tanpa waktu keputusan dan ditampilkan dalam WIB. Posttest yang sudah dimulai tetap terbuka. Perubahan mode tidak menulis ulang data peserta.
- Ekspor Excel admin memuat versi instrumen, skor terpisah, jawaban, waktu pengiriman dan sumber waktu. Hasil tanpa kuesioner sikap tetap memiliki kolom sikap kosong. Transkrip tidak disertakan.
- Iframe buku memakai sandbox dengan origin terisolasi. Vite dan Vercel mengizinkan pemuatan lintas origin untuk font TTF publik di `/fonts/` agar Fredoka dan Nunito tersedia di dalam buku.
- Buku memakai 17 halaman dari bagian modul `Kenali Lindungi_ Pelatihan Guru Mencegah Kekerasan Seksual pada Anak.html` yang diadaptasi di `public/flipbook/book.js` dengan sampul TAMARA dan tanpa sertifikat. Saat aset buku berubah, perbarui parameter `v` di `public/flipbook/index.html`, lalu di `FlipbookEmbed.vue` untuk HTML tersebut (12 karakter awal SHA-256 setiap file). `shared/content.ts` harus diperbarui bersama perubahan jumlah halaman. Komunikasi iframe tidak memuat token atau data akun. Halaman/misi dan konfirmasi manual adalah catatan aktivitas, bukan bukti pemahaman atau pembacaan terverifikasi.
- Video menggunakan dua MP4 lokal dari `src/assets`, dengan pemutar native langsung terlihat, fallback tab baru, dan satu konfirmasi manual untuk kedua video.
- Gemini dipanggil server melalui generateContent API, maksimum 1.200 token keluaran, timeout 25 detik. Prompt memuat skenario dan konteks edukasi komunikasi yang disetujui, membatasi peran Gemini pada simulasi fiktif, dan meminta keluaran JSON berisi disposition (`continue`, `reflect`, `redirect`, `privacy_concern`) serta teks. Server memvalidasi bentuk dan disposition sesuai giliran. Permintaan di luar topik ditolak dengan arahan tetap dan tidak ditambahkan ke transkrip atau dihitung sebagai giliran berhasil. Pemeriksaan lokal juga menahan pola umum kontak, nomor identitas, dan penyebutan kasus nyata sebelum panggilan provider. Pemeriksaan pola tidak mendeteksi semua data pribadi, dan klasifikasi model tetap dapat keliru; pengguna harus tetap menghindari data nyata. Transkrip fiktif disimpan TAMARA. Nama/email akun tidak dikirim oleh server ke prompt. Input pengguna maksimum 500 karakter, teks balasan maksimum 1.200 karakter dalam JSON maksimum 5.000 karakter, tiga giliran, maksimal delapan percobaan provider per sesi dengan jeda lima detik dan lease 90 detik. Batas ini implementasi pengembangan, bukan kebijakan penelitian final.
- Peserta berstatus `completed` dapat mengulang simulasi tanpa batas jumlah sesi. Jeda lima detik tetap berlaku antarpermintaan latihan ulang, termasuk saat berganti sesi. Setelah pasangan pesan pertama tersimpan, `ionicPracticeId` menunjuk latihan terbaru untuk peserta. Giliran ketiga menyimpan refleksi dan `completedAt`. Admin tetap membaca transkrip awal di `current`. Keputusan awal, progres dan jadwal posttest tidak berubah.
- Pembuka skenario tetap. Dua balasan pertama menanggapi pesan guru dan giliran ketiga menghasilkan refleksi. Pada sesi pertama, server menyimpan skenario dan status participating bersama pasangan pesan pertama yang berhasil. Penolakan atau kegagalan sebelum itu tetap dapat menggunakan kuota percobaan, tetapi peserta dapat mengganti skenario. Retry dengan request ID dan isi yang sama tidak menambahkan pasangan pesan kedua. Lease mencegah permintaan bersamaan; kegagalan Gemini tidak diganti respons contoh. Mode demo memakai respons contoh yang diberi label. Refleksi bukan skor penelitian/penilaian klinis.

Referensi Gemini: [text generation](https://aistudio.google.com/docs/text-generation), [system instructions](https://aistudio.google.com/docs/mid-conversation-instructions).

## 8. Menjalankan client dan API bersama

`npm run dev -- --port 8100` menjalankan Vite sekaligus API lokal `/api/tamara` melalui `server/dev-api.ts`. Adapter memanggil handler Function yang sama dengan Vercel, memuat variabel server dari `.env.local` hanya pada proses Node, dan menyesuaikan origin dengan port lokal. Secret server tidak dimasukkan ke bundle browser. Endpoint hanya aktif untuk development; deployment menggunakan `api/tamara.ts` secara langsung. `npm run preview` hanya menyajikan hasil build statis dan tidak menjalankan API.

Jika login Google kembali ke aplikasi tetapi `POST /api/tamara?resource=profile` mendapat 404, pastikan Vite sudah memuat konfigurasi terbaru. Permintaan tanpa token harus mendapat JSON 401, bukan 404. Jalankan ulang server jika konfigurasi belum termuat. Sesi Google asli tetap diperlukan untuk memverifikasi respons profil 200.

`vercel.json` menyiapkan Vite, output `dist`, Function maksimum 60 detik dan fallback SPA yang mempertahankan path aset/API. Build menjalankan pemeriksaan frontend, server, lalu bundling. Node dipatok ke `24.x`.

`postinstall` menjalankan `scripts/patch-jwks-rsa.mjs`: dua pemuatan `jose` pada `jwks-rsa@4.1.0` diganti menjadi dynamic import karena runtime Vercel menonaktifkan `require(esm)`. Patch idempoten, mempertahankan versi dependensi, dan gagal eksplisit bila bentuk upstream berubah. Hapus workaround setelah upstream menyediakan perbaikan ekuivalen. Pemeriksaan lokal dengan `--no-experimental-require-module` mencakup import Admin SDK dan resolusi kunci RSA.

Referensi: [Vercel Functions](https://vercel.com/docs/functions), [Vite di Vercel](https://vercel.com/docs/frameworks/frontend/vite). Hosting statis Cloudflare dari boilerplate lama tidak didukung karena ia tidak menjalankan backend Vercel ini.

## 9. Status validasi

Lihat [laporan integrasi lokal 13 Desember 2026](FIREBASE-INTEGRATION.md#bukti-pemeriksaan) untuk hasil pengujian aplikasi, endpoint lokal, Firebase dan Gemini.

`npm run check:cloud` tersedia untuk pemeriksaan integrasi terkontrol yang membuat dokumen sementara dan memanggil Gemini berbayar. Perintah itu tidak dijalankan pada putaran ini. Jika dijalankan, gunakan hanya pada project yang sudah dikonfirmasi dan biarkan proses menyelesaikan cleanup dokumen sementara.

CLI `vercel curl` membuat automation protection bypass untuk menguji preview terlindungi. Secret dikelola CLI dan tidak dicetak atau dimasukkan ke repo; perlindungan preview tetap aktif. Kelola melalui Deployment Protection settings bila tidak lagi diperlukan.

## Pemeriksaan koneksi bersama

Jalankan npm run check:firebase untuk memeriksa metadata Authentication dan daftar koleksi Firestore. Perintah tidak mencetak kredensial atau data peserta. Environment lokal memakai GOOGLE_APPLICATION_CREDENTIALS; deployment membutuhkan FIREBASE_CLIENT_EMAIL dan FIREBASE_PRIVATE_KEY sebagai secrets server. Jangan mengunggah file service account.

Unit test selalu memakai VITE_DATA_MODE=demo agar environment lokal tidak mengubah baseline. Backend diuji dengan adapter terkontrol; belum membuktikan kontensi emulator/produksi. Semua read transaksi dilakukan sebelum write, sesuai documents/firebase.google.com/docs/firestore/manage-data/transactions.
