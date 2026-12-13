> Pembaruan 13 Desember 2026: keputusan project terpisah/target belum dipilih di bawah telah digantikan. Ionic V3 meneruskan React dengan Firebase project modul-interaktif-web dan koleksi bersama. Konfigurasi lokal aktif; pemeriksaan koneksi Authentication/Firestore read-only lolos. Kontrak terkini: [BACKEND-SETUP.md](BACKEND-SETUP.md).

# JOBS.md — Implementation Backlog Modul Interaktif (Ionic Vue)

## Pembaruan integrasi — 13 Desember 2026

Instruksi terbaru pengguna mengizinkan pemeriksaan per implementasi dan membatalkan penundaan QA terdahulu untuk pekerjaan integrasi ini. Source service, sesi dan dua perjalanan HTTP telah diperiksa; build dan typecheck lulus. Aktivasi cloud belum selesai. Bukti dan batas terbaru dimiliki [FIREBASE-INTEGRATION.md](FIREBASE-INTEGRATION.md); catatan penundaan di bawah adalah riwayat batch sebelumnya.

## Catatan pelaksanaan — 12 Desember 2026

Nama aplikasi: **TAMARA**. Koreksi dan persetujuan pengguna terbaru: login berbahasa Indonesia, instrumen development 10 soal pengetahuan per tes dari `POSTEST.md`, video dikonfirmasi manual, e-poster dummy sambil menunggu aset final. Ikon A dipasang sementara untuk review, belum persetujuan identitas final.

Implementasi batch 01–03 tersedia pada branch `design/client-bold-v3`; lihat [laporan batch 01](IMPLEMENTATION-BATCH-01.md), [batch 02](IMPLEMENTATION-BATCH-02.md), dan [batch 03](IMPLEMENTATION-BATCH-03.md). Default demo kini tersimpan di browser; integrasi Firebase/Vercel/Gemini tersedia pada source tetapi belum diaktifkan di cloud. Pengguna telah mengizinkan seluruh implementasi dahulu, lalu review di akhir; tidak perlu persetujuan per batch. Tidak menjalankan tests/typecheck/lint/build/browser sesuai instruksi pengguna, sehingga job belum ditandai `DONE`. Tabel ini adalah status pelaksanaan terbaru; checkbox acceptance bukan bukti QA.

| Job      | Status pelaksanaan      | Bukti source dan pekerjaan tersisa                                                                                                                                                                                                      |
| -------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| J00–J01  | IN_PROGRESS             | Source, artefak, route, store, dan token ditinjau; baseline browser/visual belum dilakukan.                                                                                                                                             |
| J02      | IN_PROGRESS             | Nama, video manual, instrumen development, dan e-poster dummy dikonfirmasi. Instrumen produksi, kebijakan skor/penelitian, dan keputusan lain tetap menunggu.                                                                           |
| J03, J05 | IN_PROGRESS             | Google Auth, Admin SDK, trusted API, role UID, transaksi dan rules tersedia lokal. Pemilihan/aktivasi Firebase dan verifikasi runtime belum dilakukan; lihat [setup](BACKEND-SETUP.md).                                                 |
| J04      | IN_PROGRESS             | Shell responden/admin dan token role tersedia di batch 01; ikon A TAMARA dipasang sementara; QA visual belum dilakukan.                                                                                                                 |
| J06–J07  | IN_PROGRESS             | Instrumen 10 soal, draft/submission persisten dan state machine bersama tersedia. Mode cloud memeriksa tahap, menghitung skor/waktu di server dan memakai transaksi. QA belum dilakukan.                                                |
| J08      | IN_PROGRESS             | Guided Beranda dan CTA berdasarkan tahap sudah ada; QA visual/interaksi belum dilakukan.                                                                                                                                                |
| J09–J10  | IN_PROGRESS             | Tiga kartu dan iframe modul dengan komunikasi versi 1/konfirmasi parent tersedia; konten dan fidelity/mobile belum tervalidasi.                                                                                                         |
| J11–J12  | IN_PROGRESS             | Dua MP4 lokal langsung tampil dengan konfirmasi manual bersama, serta tinjauan poster dummy dengan konfirmasi eksplisit/persistensi tersedia; `demo-placeholder` tetap dibedakan dari aset final. QA dan e-poster final belum tersedia. |
| J13–J14  | IN_PROGRESS             | Gemini server dengan batas/lease/idempotensi serta transkrip dan keputusan opsional tersedia. Jadwal admin WIB/audit/server time tersedia; edit diperbolehkan sebelum post-test dimulai. Aktivasi cloud/QA belum dilakukan.          |
| J15      | IN_PROGRESS             | Posttest 10 soal, pemeriksaan mulai/answer/submit di server dan hasil terpisah tersedia lokal. Skor ditampilkan setelah kedua tes selesai; belum runtime QA.                                                              |
| J16      | IN_PROGRESS             | Dashboard/Hasil, dua menu, ringkasan progres, pencarian/filter/detail, jadwal, pagination, serta workbook XLSX dua lembar tersedia. Tabel hasil dirapikan pada desktop dan mobile. Pembaruan XLSX belum diuji sesuai instruksi pengguna; validasi manual masih menunggu. QA UI admin sebelumnya dicatat di [laporan integrasi](FIREBASE-INTEGRATION.md#pembaruan-ui-admin--13-desember-2026). |
| J17–J18  | TODO — ditunda pengguna | Pengujian dan validasi visual tidak dijalankan sesuai instruksi.                                                                                                                                                                        |
| J19      | IN_PROGRESS             | Konfigurasi dan dokumentasi setup/handoff tersedia. Build, aktivasi cloud dan deployment belum dilakukan.                                                                                                                               |

[Rencana batch 02](PLAN-BATCH-02.md) dan [rencana batch 03](PLAN-BATCH-03.md) telah dilaksanakan pada source. Laporan masing-masing menyimpan bukti dan batasnya; panduan [BACKEND-SETUP.md](BACKEND-SETUP.md) menjadi pemilik kontrak API/schema/config aktual.

Firebase MCP menampilkan kandidat `modul-interaktif-web`; workspace belum ditautkan ke project terpilih. Tidak ada resource cloud, data React, rules live atau deployment yang diubah dari implementasi ini.

---

> **Status:** backlog terencana, **bukan laporan pekerjaan yang sudah selesai**. Gunakan bersama `PROJECT_CONTEXT_IONIC_VUE_V4.md` (aturan produk/bisnis) dan `UI_UX_SPEC_IONIC_VUE_V1.md` (desain/UX). Jika ada konflik, permintaan user terbaru menang, lalu V4 untuk bisnis dan UI/UX spec untuk presentasi.
>
> **Stack yang disepakati:** existing **Ionic Vue**; Firebase Google Authentication; Cloud Firestore; Vercel Functions sebagai trusted API; Gemini untuk simulasi opsional; HTML flipbook asli melalui iframe. Integrasi tersedia pada source; aktivasi cloud dan keberhasilan runtime belum diverifikasi. Status aktual mengikuti tabel pelaksanaan dan laporan batch di atas.
>
> **Tujuan pekerjaan:** memperbaiki aplikasi yang **sudah ada**, bukan memulai ulang. Responden memakai **guided learning journey** bold mengikuti prototype klien, admin memakai **clean operational dashboard**. Jangan menambah bottom navigation global responden.

## 0. Aturan menjalankan backlog

- **Status:** `TODO` = belum diverifikasi/direncanakan; `IN_PROGRESS`; `BLOCKED`; `DONE` = hanya jika ada bukti validasi. Semua job awal berstatus `TODO` sampai audit repo mengonfirmasi.
- **Prioritas:** `P0` blocker keamanan/alur/keputusan; `P1` fitur inti/fidelity; `P2` polishing/optimasi.
- **Jenis:** `AUDIT`, `BUILD`, `VERIFY`, `CONTENT`, `DECISION`.
- **Tidak ada job yang boleh menghapus fitur atau mengganti framework tanpa persetujuan.**
- Untuk setiap job: catat file yang berubah, alasan, bukti test/screenshot, keterbatasan, dan dokumentasi terdampak.
- **Jangan mengarang** soal final, kunci, materi medis, aturan penelitian, identitas admin lain, atau aset e-poster.
- **Batas scope:** budget mahasiswa sekitar Rp1 juta. Maksimalkan reuse, jangan menambah CMS/fitur tidak diminta. Free tier tidak menjamin produksi gratis atau tanpa batas.
- **Gate:** scope implementasi revisi ini sudah diizinkan pengguna untuk dilanjutkan seluruhnya. Keputusan produk baru di luar scope atau aktivasi resource eksternal tetap memerlukan alignment; tidak perlu persetujuan ulang per batch yang sama.

## 1. Urutan dependensi

```mermaid
flowchart TD
 A[J00 Audit repository dan sumber] --> B[J01 Gap analysis + baseline]
 B --> C[J02 Kunci scope dan keputusan]
 C --> D[J03 Firebase auth + role]
 C --> E[J04 Design tokens dan layout]
 D --> F[J05 Firestore + trusted API]
 E --> G[J08 Beranda guided journey]
 F --> H[J06 Pretest dan status]
 H --> I[J09 Media pembelajaran]
 G --> I
 I --> J[J10 Flipbook iframe fidelity]
 I --> K[J11 Video dan e-poster]
 J --> L[J12 Completion tiga media]
 K --> L
 L --> M[J13 Simulasi AI opsional]
 M --> N[J14 Penjadwalan posttest admin]
 N --> O[J15 Posttest + hasil]
 F --> P[J16 Dashboard admin + ekspor]
 O --> Q[J17 Integrasi E2E dan security]
 P --> Q
 Q --> R[J18 Visual regression dan mobile QA]
 R --> S[J19 Deployment, dokumentasi, handoff]
```

> Diagram menunjukkan **dependensi logis**, bukan perintah membuat ulang fitur yang mungkin sudah ada. Saat audit, job yang sudah terimplementasi tetap harus diverifikasi sebelum ditandai `DONE`.

## 2. Backlog eksekusi

### J00 — Audit repository dan artefak asli

- **Prioritas/Jenis/Status:** P0 / AUDIT / IN_PROGRESS
- **Tujuan:** mengetahui kondisi sebenarnya sebelum mengedit.
- **Langkah:**
  - [ ] Baca dua dokumen konteks penuh.
  - [ ] Inspect `package.json`, Ionic/Vue version, router, state, CSS, komponen, aset, build, Vercel config.
  - [ ] Inventaris implementasi login, Firebase, Firestore, API, pre/posttest, progress, admin, Gemini, flipbook.
  - [ ] Baca HTML prototype klien secara langsung, termasuk DOM/CSS/JS/aset/animasi flipbook.
  - [ ] Cek materi Word, video, dan e-poster yang benar-benar tersedia.
  - [ ] Catat apa yang terverifikasi vs hanya klaim/screenshot.
- **Output:** `audit-report.md` atau bagian laporan audit; daftar file/komponen existing.
- **Acceptance:** tidak ada klaim fitur selesai tanpa bukti; framework tidak diubah.

### J01 — Gap analysis, visual baseline, dan minimal-change plan

- **Prioritas/Jenis/Status:** P0 / AUDIT / IN_PROGRESS
- **Langkah:**
  - [ ] Petakan existing → V4 → UI/UX spec per halaman.
  - [ ] Ambil screenshot/video baseline prototype dan implementasi untuk state utama.
  - [ ] Inventaris bagian yang dapat dipertahankan, dipatch, atau perlu dipisah.
  - [ ] Buat rencana file yang akan diubah dan urutan perbaikan paling kecil.
  - [ ] Tandai risiko keamanan dan fitur yang masih placeholder.
- **Output:** gap matrix, baseline visual, rencana perubahan.
- **Acceptance:** tidak langsung rewrite/retheme seluruh proyek.

### J02 — Konfirmasi blocker bisnis yang tersisa

- **Prioritas/Jenis/Status:** P0 / DECISION / IN_PROGRESS
- **Keputusan yang sudah ada:** login Google tanpa kode sebagai target; dua role; AI opsional; transkrip disimpan; tiga media akhir + konfirmasi; admin menetapkan tanggal/jam posttest per pengguna; instrumen development 10 soal pengetahuan per tes dari `POSTEST.md`; video konfirmasi manual; e-poster dummy sementara; nama **TAMARA** dan login berbahasa Indonesia.
- **Masih butuh keputusan:**
  - [ ] Sasaran pengguna final (guru PAUD atau kelompok lain).
  - [ ] Instrumen pre/posttest final, kunci, bobot, randomisasi, visibilitas skor/jawaban salah.
  - [ ] Apakah jadwal posttest yang diumumkan boleh diedit; batas akhir posttest.
  - [ ] Konfirmasi pembimbing atas jalur AI dilewati → siap dijadwalkan.
  - [ ] Rubrik dan skenario AI final; apakah skor AI digunakan dalam penelitian.
  - [ ] Retensi/akses/penghapusan transkrip AI dan informasi persetujuan pengguna.
  - [ ] Aset e-poster final. Identitas logo dipilih sebagai Jejak dari Buku pada 13 Desember 2026.
- **Acceptance:** bagian belum final tetap `BLOCKED` atau placeholder aman, bukan diberi nilai diam-diam.

### J03 — Google Authentication dan dua role

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Audit integrasi Firebase Auth existing; pertahankan yang berfungsi.
  - [ ] Login Google, sesi persist, redirect fallback, logout.
  - [ ] Gunakan `uid` internal; nama/email untuk UI dan admin; **tanpa kode responden/PIN**.
  - [ ] Provision role admin awal untuk `worldofplate@gmail.com` melalui mekanisme server tepercaya, diikat ke UID terverifikasi.
  - [ ] Proteksi route admin dan data dengan server/Firestore Rules, bukan frontend saja.
  - [ ] Informasi penggunaan data akun dan logout perangkat bersama.
- **Acceptance:** pengguna tidak melihat data pengguna lain; non-admin ditolak dari API admin; sesi lintas kunjungan bekerja.

### J04 — Design tokens dan layout berdasarkan role

- **Prioritas/Jenis/Status:** P1 / BUILD / IN_PROGRESS
- **Langkah:**
  - [ ] Ekstrak **nilai aktual** font, warna, border, shadow, radius, animasi dari prototype; jangan menebak HEX.
  - [ ] Pertahankan konvensi styling Ionic Vue existing.
  - [ ] Buat/rapikan shell responden guided journey dan shell admin clean.
  - [ ] **Responden tanpa sidebar/bottom navigation global.** Gunakan header dan tombol kontekstual.
  - [ ] Admin: sidebar desktop, mobile navigation ringkas, tabel operasional.
  - [ ] No emoji, no AI slop, Bahasa Indonesia sederhana, body font terbaca.
- **Acceptance:** dua mode ekspresi tetap satu identitas; business logic tidak berubah karena restyling.

### J05 — Data model, Firestore Rules, dan Vercel Functions

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Audit schema existing sebelum migrasi.
  - [ ] Pastikan data pengguna, progress, assessment, simulation transcript, jadwal, admin tersedia secara aman.
  - [ ] Trusted endpoints: verify Firebase ID token, derive UID, role check, validation, atomic writes/idempotency.
  - [ ] Server menghitung skor, memeriksa tahap, waktu, dan submission final; jangan percaya skor/tanggal dari client.
  - [ ] `GEMINI_API_KEY` dan Firebase Admin credentials hanya di server environment.
  - [ ] Atur Firestore Security Rules dan tes isolasi akses.
- **Acceptance:** request manipulatif, double submit, akses silang, jadwal tanpa role admin ditolak.

### J06 — Pretest dan penguncian tahap

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source batch 03:** 20 item development, draft/submission persisten, konfirmasi final dan pemeriksaan tahap tersedia. Mode Firebase menghitung skor/waktu di server; aktivasi cloud dan QA belum dilakukan.
- **Langkah:**
  - [ ] Satu soal per layar, progress, opsi besar, konfirmasi final.
  - [ ] Draft/refresh state aman jika existing mendukung.
  - [ ] Soal **dummy berlabel development**, tidak untuk penelitian nyata.
  - [ ] Submission final satu kali; backend simpan jawaban, skor, timestamps.
  - [ ] Materi terkunci sampai pretest submitted.
- **Acceptance:** refresh tidak menghilangkan submission final; direct route bypass ditolak; skor dihitung server.

### J07 — State machine dan guided route guards

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source batch 03:** transisi bersama dipakai demo/server. Aksi mulai/answer/submit posttest memeriksa waktu dan prasyarat server pada mode Firebase; tampilan menggunakan waktu yang diselaraskan saat respons diterima. QA belum dilakukan.
- **Langkah:**
  - [ ] Derive tahap dari data server: pretest, media, pilihan AI, jadwal, posttest, hasil.
  - [ ] Status jelas: aktif, selesai, terkunci, menunggu admin, menunggu waktu, dilewati.
  - [ ] Redirect pengguna kembali ke tahap relevan tanpa memaksa ulang tes.
  - [ ] Route guard UI + validasi server pada aksi penting.
- **Acceptance:** semua cabang termasuk `simulation_skipped` tidak dead-end.

### J08 — Beranda responden: perjalanan belajar

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Ambil karakter visual prototype: tahapan bernomor, krem/ungu/navy/kuning, ilustrasi relevan.
  - [ ] Satu CTA utama berdasarkan tahap: `Mulai Pretest`, `Lanjutkan Materi`, `Pilih Simulasi`, `Lihat Jadwal`, `Mulai Posttest`, `Lihat Hasil`.
  - [ ] Tampilkan alasan penguncian dan status media.
  - [ ] Tidak menumpuk headline, slogan, sidebar, atau bottom tabs.
- **Acceptance:** pengguna tahu tindakan berikutnya tanpa menelusuri menu.

### J09 — Menu materi: tiga media berbeda

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Tiga kartu visual: Modul Interaktif, Video Materi, E-poster.
  - [ ] Thumbnail/ilustrasi, deskripsi pendek, status, tombol `Buka`.
  - [ ] Materi Word dimasukkan sebagai data yang mudah diperbarui tanpa mengarang substansi.
  - [ ] Mobile cards tetap jelas, bukan daftar pengaturan generik.
- **Acceptance:** tiga jenis media mudah dikenali dan status masing-masing jelas.

### J10 — Flipbook iframe fidelity-first

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Audit eksperimen iframe yang sudah dilaporkan berhasil scroll/data communication.
  - [ ] Pertahankan HTML/CSS/JS/aset/animasi buku asli, bukan rebuild dari screenshot.
  - [ ] Definisikan event versioned: ready, page changed, last page reached, request complete, restore page.
  - [ ] Validasi `origin`, `source`, payload, lifecycle; cleanup listener; jangan kirim token/data sensitif.
  - [ ] Desktop: sampul, ring binder, shadow, animasi, daftar isi, navigasi setara prototype.
  - [ ] Mobile: satu halaman terbaca, tanpa overflow, scroll/swipe/back/reload stabil.
  - [ ] Setelah akhir: tombol konfirmasi selesai di parent; event iframe bukan bukti final sendiri.
- **Acceptance:** screenshot + rekaman animasi perbandingan, bukan hanya build pass; mobile 360/390px usable.
- **Fallback:** jika gagal pada kriteria spesifik, laporkan gap dan minta approval sebelum port native Vue.

### J11 — Video dan e-poster

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source terbaru:** e-poster tetap dummy berlabel development. Audit video memasang dua MP4 klien lokal dengan pemutar native langsung terlihat, fallback tab baru, serta konfirmasi manual bahwa keduanya selesai ditonton. E-poster final dan QA belum tersedia; lihat [audit video dan tombol](AUDIT-VIDEO-ACTIONS.md).
- **Langkah:**
  - [ ] Integrasi dua MP4 lokal klien; pemutar langsung terlihat dan fallback tab baru jika pemutar gagal.
  - [ ] Jangan klaim event video selesai jika player tidak menyediakan verifikasi.
  - [ ] E-poster placeholder jujur sampai aset tersedia; tampilkan zoom/fullscreen jika sesuai.
  - [ ] Aksesibilitas, loading/error state, konfirmasi selesai.
- **Acceptance:** tidak ada fake playback completion atau e-poster palsu.

### J12 — Completion ketiga media

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source batch 03:** completion disimpan melalui adapter demo/API; konfirmasi media dan progres buku dipersistensikan. E-poster tetap `demo-placeholder`, bukan bukti membaca aset final. QA belum dilakukan.
- **Langkah:**
  - [ ] Modul: mencapai halaman akhir + konfirmasi.
  - [ ] Video: konfirmasi manual setelah menonton sampai akhir, sesuai metode alternatif yang disetujui pengguna; jangan klaim deteksi `ended`.
  - [ ] E-poster final: mencapai akhir konten + konfirmasi. Dummy development sementara memakai checkbox dan konfirmasi eksplisit, tanpa klaim deteksi scroll.
  - [ ] Simpan completion di backend, cegah duplikasi.
  - [ ] Pilihan AI baru tersedia setelah ketiga media selesai.
- **Acceptance:** membuka halaman saja tidak otomatis menandai selesai.

### J13 — Simulasi Gemini opsional + transkrip

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Pilihan `Ikuti` atau `Lewati` dengan konfirmasi.
  - [ ] Jika diikuti: skenario fiktif, percakapan terbatas, feedback, transcript tersimpan.
  - [ ] Gemini melalui Vercel Function; batasi input/output/giliran/rate; timeout/retry/error.
  - [ ] Peringatan jangan memasukkan kasus nyata/identitas anak.
  - [ ] Jika dilewati: status `skipped`, bukan `completed`; lanjut menunggu jadwal.
  - [ ] Jangan menganggap feedback AI sebagai skor penelitian tanpa rubrik tervalidasi.
- **Acceptance:** kedua jalur menuju status siap dijadwalkan; API key tidak bocor; transkrip hanya dapat diakses pihak berwenang.

### J14 — Penjadwalan posttest oleh admin

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Aksi atur/perbarui jadwal post-test pada halaman Hasil untuk peserta yang siap.
  - [ ] Input tanggal/jam **WIB (Asia/Jakarta)**; validasi dan konfirmasi.
  - [ ] Server simpan `posttestAvailableAt`, `posttestScheduleUpdatedAt`, `posttestScheduleUpdatedBy`.
  - [ ] Tanpa jadwal: `Jadwal belum ditentukan`.
  - [ ] Dengan jadwal belum tiba: tetap terkunci, materi boleh diulang.
  - [ ] Pada waktunya: server membuka posttest, bukan berdasarkan jam perangkat.
- **Acceptance:** non-admin tidak dapat mengatur jadwal; admin tidak dapat menjadwalkan peserta belum siap atau mengubah jadwal setelah post-test dimulai/selesai; perubahan jadwal tersimpan dalam audit.
- **Keputusan:** jadwal yang telah diterbitkan dapat diperbarui sebelum post-test dimulai. Sesudah peserta memulai atau menyelesaikan tes, jadwal terkunci. Tidak ada batas tutup otomatis.

### J15 — Posttest dan Hasil Evaluasi

- **Prioritas/Jenis/Status:** P0 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source batch 03:** 20 item, final submission idempotent, skor terpisah dan pengecekan jadwal server tersedia lokal. Skor/submission final disembunyikan pada respons peserta cloud. Aktivasi cloud dan QA belum dilakukan.
- **Langkah:**
  - [ ] Soal satu per layar, dummy development, satu submit final.
  - [ ] Validasi jadwal dan syarat di server saat mulai/submit.
  - [ ] Hasil: pretest, posttest, selisih, jumlah benar, topik ulang jika disetujui.
  - [ ] Perubahan nol diberi label netral `Tidak mengalami perubahan`.
  - [ ] Materi tetap terbuka setelah posttest.
- **Acceptance:** posttest tidak dapat disubmit sebelum jadwal; skor tidak dapat dipalsukan client.

### J16 — Dashboard dan Hasil admin

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Bukti source batch 03 dan pembaruan UI:** empat ringkasan berbasis data, detail/submission, transkrip, jadwal, ekspor XLSX dan pagination melalui API admin tersedia. Sumber waktu dibedakan server/device; fixture lama tetap tanpa detail rekaan. Tabel hasil dirapikan dan ekspor XLSX belum diuji sesuai instruksi pengguna.
- **Langkah:**
  - [ ] Dashboard memakai data peserta aktual dan struktur visual referensi LMS DropX; jangan tampilkan statistik atau data bisnis rekaan.
  - [ ] Navigasi admin hanya Dashboard dan Hasil.
  - [ ] Hasil memuat pencarian, filter, status, detail, skor/jawaban, jadwal, dan aksi jadwal.
  - [ ] Ekspor XLSX tersedia pada Hasil dengan rekap peserta dan jawaban evaluasi.
  - [ ] Mobile admin ringkas, tabel tidak dipaksa menjadi kolom sempit.
- **Acceptance:** admin dapat menemukan peserta siap dijadwalkan dan mengunduh data; responden tidak dapat mengaksesnya.

### J17 — Security & E2E integration tests

- **Prioritas/Jenis/Status:** P0 / VERIFY / TODO
- **Skenario uji:**
  - [ ] Pengguna baru login → pretest.
  - [ ] Pengguna kembali → lanjut tahap tanpa mengulang submission.
  - [ ] Route locked diakses langsung → ditolak.
  - [ ] Data pengguna A diakses pengguna B → ditolak.
  - [ ] Non-admin mengubah jadwal → ditolak.
  - [ ] Pre/posttest double submit → tidak duplikat.
  - [ ] AI diikuti dan AI dilewati → dua jalur sah.
  - [ ] Gemini gagal/kuota habis → error aman, tidak menandai selesai palsu.
  - [ ] Jadwal null/belum tiba/sudah tiba → benar menurut waktu server.
  - [ ] Admin ekspor hanya data yang diizinkan.
  - [ ] Iframe event palsu/duplikat/invalid origin → tidak menyebabkan completion tanpa validasi.
- **Acceptance:** ada log test nyata; jangan klaim aman hanya dari inspeksi UI.

### J18 — Visual regression, mobile-first, accessibility

- **Prioritas/Jenis/Status:** P1 / VERIFY / TODO
- **Viewport:** 360, 390, 768, 1024, 1280, 1440px.
- **State:** login, beranda, pretest, materi, flipbook cover/open/turn/last, video, e-poster, AI, waiting, posttest, hasil, admin.
- **Langkah:**
  - [ ] Screenshot prototype asli vs hasil pada viewport/state sama.
  - [ ] Rekam page-turn animation, periksa timing/interaksi.
  - [ ] Cek overflow, safe-area, scroll iframe/parent, touch, keyboard, reduced motion, zoom 200%.
  - [ ] No emoji, no generic AI slop, no dead buttons.
  - [ ] Audit admin clean vs responden bold guided.
- **Acceptance:** gap visual utama dicatat dan diperbaiki tanpa merusak fungsi; bukan sekadar “looks good”.

### J19 — Deployment, dokumentasi, serah terima

- **Prioritas/Jenis/Status:** P1 / BUILD+VERIFY / IN_PROGRESS
- **Langkah:**
  - [ ] Verifikasi environment variables Vercel dan Firebase; jangan commit secrets.
  - [ ] Jalankan script lint/typecheck/test/build yang benar-benar tersedia di repo.
  - [ ] Deploy staging/production sesuai akses existing; cek route/function rewrite.
  - [ ] README: setup, role, env placeholders, alur, API, data, video/e-poster, AI limits, jadwal, ekspor, known limitations.
  - [ ] Handoff akun/akses milik klien sesuai kesepakatan, tanpa menaruh credential di dokumentasi.
- **Acceptance:** ada bukti build/deploy/test, dokumentasi sinkron, daftar unresolved jelas.

## 3. Milestone praktis

| Milestone                 | Jobs    | Gate                                     |
| ------------------------- | ------- | ---------------------------------------- |
| M0: Audit dan persetujuan | J00–J02 | Scope dan gap jelas; belum ada rewrite   |
| M1: Fondasi tepercaya     | J03–J07 | Auth, role, state, API, pretest aman     |
| M2: Pengalaman responden  | J08–J12 | Media dan flipbook fidelity/mobile layak |
| M3: AI dan jadwal         | J13–J14 | Opsional AI dan jadwal admin valid       |
| M4: Evaluasi dan admin    | J15–J16 | Posttest, hasil, dashboard, CSV          |
| M5: QA dan handoff        | J17–J19 | Tests, visual regression, deploy, docs   |

## 4. Definition of Done per job

Sebuah job hanya `DONE` bila:

1. Implementasi sesuai V4 dan UI/UX spec tanpa scope creep.
2. Perubahan dibatasi pada file yang relevan.
3. Tidak merusak alur yang sudah berjalan.
4. Validasi relevan benar-benar dijalankan (test, typecheck, lint, build, browser).
5. UI dicek pada viewport yang relevan; untuk flipbook ada visual/animation comparison.
6. Error, loading, empty, disabled, dan unauthorized states ditangani.
7. Tidak ada data sensitif/API key bocor.
8. Hasil, keterbatasan, dan file yang berubah dilaporkan.
9. Dokumentasi diperbarui jika ada keputusan/fitur yang berubah.

## 5. Decision log & blockers

| ID  | Pertanyaan                                       | Dampak jika belum dijawab | Tindakan aman                                                                                                                                |
| --- | ------------------------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| D01 | Nama aplikasi final                              | Copy/branding             | Dikonfirmasi pengguna: **TAMARA**; `appConfig.name` menjadi sumber nama aplikasi.                                                            |
| D02 | Sasaran final                                    | Bahasa, ilustrasi, materi | Jangan ubah substansi; desain netral untuk pendidik dewasa                                                                                   |
| D03 | Soal/kunci/bobot final                           | Penelitian nyata          | Development disetujui: 10 soal pengetahuan per tes dari `POSTEST.md`, termasuk kunci dan skoring sumber. Belum instrumen produksi tervalidasi. |
| D04 | Skor awal/kunci jawaban terlihat?                | Validitas instrumen       | Jangan tampilkan kunci atau skor awal dulu                                                                                                   |
| D05 | Video eksternal tidak bisa dilacak sampai akhir? | Completion rule           | Pengguna menyetujui konfirmasi manual; jangan klaim event `ended` atau bukti menonton otomatis.                                              |
| D06 | Kebijakan edit jadwal post-test                  | Business rule             | Admin dapat memperbarui jadwal tersimpan sebelum peserta memulai post-test. Setelah mulai atau selesai, jadwal terkunci; tidak ada waktu tutup otomatis. |
| D07 | AI skip disetujui pembimbing?                    | Keseragaman intervensi    | Implementasikan cabang secara configurable; jangan klaim validasi akademik                                                                   |
| D08 | Rubrik/skenario AI final                         | Feedback ilmiah           | Placeholder development, jangan skor penelitian                                                                                              |
| D09 | Retensi/akses transkrip AI                       | Privasi                   | Simpan seminimal mungkin, batasi akses; minta kebijakan                                                                                      |
| D10 | E-poster final                                   | Konten media              | Pengguna menyetujui dummy sementara. Harus jelas berlabel development; aset final tetap menunggu klien.                                      |
| D11 | Iframe lulus mobile dan completion?              | Arsitektur viewer         | Uji; jangan rewrite otomatis                                                                                                                 |
| D12 | Reset tes/progres oleh admin?                    | Integritas data           | Jangan expose aksi destruktif tanpa aturan                                                                                                   |

## 6. Instruksi operasional untuk Codex

```text
Read these files completely, in this order:
1. PROJECT_CONTEXT_IONIC_VUE_V4.md
2. UI_UX_SPEC_IONIC_VUE_V1.md
3. jobs.md

The existing Ionic Vue repository is the implementation baseline.
Do not migrate to React/Next.js, do not rewrite unrelated code, and do not
replace the client's flipbook animation with a new library without evidence
and approval.

The user has approved implementing all revision jobs before final review.
Continue the approved scope without asking again per batch. Tests and browser
execution are deferred by the user; review source and report this limitation.
Audit actual code, report
verified facts, gaps, files involved, and a minimal-change plan. Do not mark
jobs DONE based on screenshots or assumptions.

Use the job IDs and statuses in this file. Ask for approval before any major
architecture, navigation, or visual change. When approved, implement in
small batches, preserve business logic, and validate each batch.

Respondent: bold prototype-inspired guided learning, no global bottom nav.
Admin: clean operational dashboard.
Flipbook: iframe fidelity-first, validate communication and mobile.
Auth: Google Firebase. Trusted endpoints: Vercel Functions.
AI: Gemini optional, transcripts stored. Posttest: admin schedules per user.

Never invent research instruments, medical content, completion evidence,
credentials, or missing assets. Report blockers honestly.
```

---

**Documentation sync:** backlog ini selaras dengan Project Context V4 dan UI/UX Spec V1. **Status aktual berada pada tabel pelaksanaan di awal dokumen dan laporan batch terbaru**; checkbox acceptance belum merupakan bukti pengujian.
