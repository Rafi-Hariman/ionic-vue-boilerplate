# PROJECT CONTEXT V4 — Modul Interaktif Penelitian

> **Single source of truth untuk Codex/OpenCode.** Dokumen ini menggantikan `PROJECT_CONTEXT_MODUL_INTERAKTIF.md` dan `PROJECT_CONTEXT_MODUL_INTERAKTIF_V2.md` apabila ada pertentangan. Disusun dari seluruh diskusi klien, konsultasi dosen, prototype HTML, naskah Word, screenshot, dan hasil implementasi yang dibahas dalam sesi ini.
>
> **Penting:** keputusan produk di bawah bersumber dari percakapan; rincian implementasi repository, versi library, dan keberhasilan pengujian harus diverifikasi langsung di repository. Jangan menganggap URL demo atau screenshot sebagai bukti semua fungsi sudah lolos pengujian.

## 1. Tujuan dan konteks

Membangun **satu website edukasi interaktif untuk penelitian skripsi mahasiswa Poltekkes**. Materi berkaitan dengan pendidikan seksual dan pencegahan kekerasan seksual pada anak usia dini. Sasaran tampak mengarah ke guru PAUD/pendidik, tetapi dokumen Word juga menyebut orang tua, ibu, dan bidan. **Sasaran final perlu konfirmasi klien/pembimbing.** Pengguna akhir mungkin berusia lebih tua; prioritaskan keterbacaan dan navigasi sederhana.

Website harus menjadi **guided learning journey**, bukan dashboard bebas untuk responden. Admin/peneliti memiliki dashboard yang efisien dan bersih. Seluruh alur berada dalam **satu aplikasi**, bukan website terpisah atau layanan Heyzine.

### Artefak sumber dan otoritas

| Sumber | Peran | Catatan |
|---|---|---|
| Repository existing developer, demo `https://modul-interaktif-web.vercel.app/` | **Basis implementasi yang dipertahankan** | Audit source code dahulu; jangan rewrite sepihak. |
| Prototipe `Penjaga Senyum_ Pelatihan Guru Melindungi Si Kecil.html` | **Acuan utama UI/UX responden dan flipbook** | Bukan basis autentikasi/data produksi; nama belum disetujui. |
| `Materi Modul Interaktif FIX(1).docx` | **Sumber materi akademik** | Jangan mengarang/merombak substansi medis. |
| Sketsa dosen + transkrip konsultasi | **Acuan alur penelitian** | Pretest → materi → simulasi → jeda/jadwal → posttest → hasil. |
| Video `https://drive.google.com/file/d/1kzyS0L2TA4fU4hjJ02D_lQ_gObQvYKsh/view?usp=sharing` | Aset video klien | Cek embed dan fallback; jangan menganggap tautan sudah diuji. |
| E-poster | Aset menunggu klien | Placeholder jujur. |
| PDF screenshot `pdf24_converted.pdf` (23 halaman) | Bukti visual implementasi saat itu | Bukan spesifikasi visual final. |
| Screenshot desain clean “Sehat Bersama” | Referensi **admin** | Konten screenshot template, hanya gaya/struktur visual. |
| Screenshot prototype HTML klien | Referensi **responden** | Prioritaskan fidelity, terutama flipbook dan aktivitas belajar. |

**Urutan otoritas:** permintaan terbaru user → keputusan eksplisit klien/dosen → konteks V4 → repository existing → prototype sebagai referensi → rekomendasi developer. Jika bertentangan, jangan menebak.

## 2. Keputusan final/sementara yang sudah dibahas

| Area | Keputusan | Status |
|---|---|---|
| Framework | **Ionic Vue** sebagai stack existing | Disepakati; verifikasi versi/dependensi pada `package.json`. Jangan migrasi ke React/Next.js. |
| Produk | Satu website custom, **tanpa Heyzine** | Disepakati |
| Nama | `Modul Interaktif` sementara, bukan mengunci `Penjaga Senyum` | Sementara |
| Role | **Responden** dan **Admin/Peneliti** | Disepakati |
| Login | **Google Sign-In via Firebase Auth**; UI cukup berlabel **Login** | Disepakati |
| Identitas | Nama/email Google terlihat pada akun sendiri dan admin; **tidak ada kode responden atau PIN** | Disepakati |
| Kunci internal | Firebase `uid` untuk dokumen database | Keputusan teknis |
| Database | Cloud Firestore | Rencana yang disepakati |
| Backend tepercaya | **Vercel Functions** pada proyek existing | Dipilih; verifikasi konfigurasi deployment |
| AI | Gemini API lewat server; skenario fiktif | Rencana, tergantung kuota/validasi |
| Simulasi AI | **Opsional** | Disepakati |
| Transkrip AI | **Disimpan** | Disepakati; perlu kebijakan retensi/privasi |
| Soal | Dummy selama development, bukan instrumen final | Disepakati |
| Media wajib | Modul, video, e-poster; selesai setelah **mencapai akhir + konfirmasi pengguna** | Disepakati; cara membuktikan akhir tiap media perlu implementasi yang jujur |
| Posttest | Admin mengatur **tanggal dan waktu per pengguna**, bukan hardcode 7/14 hari | Disepakati |
| Titik kesiapan | Setelah simulasi selesai bila diikuti; **jika dilewati, setelah semua materi wajib selesai** | Resolusi logis dari AI opsional, perlu konfirmasi metodologis jika dianggap intervensi berbeda |
| Hasil | Skor awal, skor akhir, perubahan skor, jumlah benar, akses ulang materi | Disepakati |
| Akun admin awal | `worldofplate@gmail.com` | Disepakati; role harus diprovisi aman di backend |
| Responden UI | **Guided learning journey**, karakter bold prototype klien | Disepakati |
| Admin UI | **Clean administrative dashboard** | Disepakati |
| Navigasi responden | **Tidak ada bottom navigation global**; header/tombol kontekstual | Disepakati |
| Flipbook | HTML prototype **di iframe terisolasi sebagai kandidat utama** | Uji komunikasi scroll/data sudah dilaporkan berhasil; validasi mobile dan completion masih diperlukan |

### Konflik yang wajib dihindari

- **Jangan gunakan React + Vite sebagai keputusan proyek.** Framework adalah Ionic Vue; audit apakah Vite digunakan sebagai bundler oleh repo, bukan menganggap React.
- **Jangan menjadikan simulasi AI wajib.** Tahap AI opsional, dengan aksi `Ikuti` atau `Lewati` yang jelas.
- **Jangan menghitung posttest otomatis 7/14 hari.** Admin memasukkan tanggal/waktu.
- **Jangan menambahkan kode responden/PIN.** Login Google sudah dipilih.
- **Jangan memaksakan bottom bar global pada responden.**
- **Jangan rewrite flipbook dari screenshot.** Pertahankan HTML asli via iframe jika lolos pengujian.
- **Jangan memindahkan gaya bold ke seluruh admin.** Satu identitas visual, intensitas berbeda.

## 3. Role dan menu

### 3.1 Responden: perjalanan belajar

Navigasi utama **berdasarkan tahap**, bukan menu bebas. Halaman yang dibutuhkan:

1. **Login**: tombol Google, penjelasan singkat penggunaan nama/email dan data penelitian; logout untuk perangkat bersama.
2. **Beranda / Perjalanan Belajar**: tahapan bernomor, status aktif/selesai/terkunci, satu CTA `Lanjutkan`, alasan penguncian, jadwal posttest, akses ulang materi.
3. **Pretest**: petunjuk, satu soal per layar, indikator progres, draft jika memungkinkan, konfirmasi final, satu submission final.
4. **Materi Pembelajaran**: tiga media utama dengan thumbnail/ilustrasi dan tombol jelas:
   - **Modul Interaktif**: flipbook dengan daftar isi, animasi, navigasi, progres, akhir halaman + konfirmasi.
   - **Video Materi**: player, fallback buka tab baru, bukti mencapai akhir jika dapat diamati, lalu konfirmasi.
   - **E-poster**: tampilan poster yang dapat dibaca/zoom; akhir konten dan konfirmasi.
5. **Simulasi AI (Opsional)**: pilih `Ikuti simulasi` atau `Lewati simulasi`, dialog konfirmasi skip, skenario fiktif, feedback, transkrip tersimpan bila diikuti.
6. **Menunggu Jadwal Posttest**: jika admin belum mengisi, tampilkan `Jadwal posttest belum ditentukan`; jika sudah, tampilkan waktu dalam WIB. Materi tetap terbuka.
7. **Posttest**: hanya jika waktu server telah tiba dan syarat terpenuhi; satu submission final.
8. **Hasil Evaluasi**: pretest, posttest, selisih, jumlah benar, materi yang perlu ditinjau jika disetujui pembimbing, tombol kembali ke materi.

**Masa tunggu bukan menu navigasi tersendiri.** Pretest/Posttest tidak harus selalu menjadi tab global. Pada layar aktivitas (soal, buku, video, AI), minimalkan distraksi.

### 3.2 Admin/Peneliti: dashboard clean

1. **Dashboard**: ringkasan peserta dan progres aktual sesuai data backend. Gunakan struktur dashboard LMS DropX sebagai referensi layout tanpa memakai data contoh LMS.
2. **Hasil**: daftar, pencarian/filter, detail jawaban dan skor pre/post, progres, status, serta pengaturan jadwal post-test.
3. **Ekspor**: satu tombol CSV pada halaman Hasil. Pengetahuan dan sikap tetap terpisah, dan transkrip simulasi tidak disertakan.

Navigasi admin hanya berisi **Dashboard** dan **Hasil**. Admin dapat melihat data, mengatur atau memperbarui jadwal sebelum post-test dimulai, dan mengekspor hasil. Jadwal terkunci setelah post-test dimulai atau selesai.

Tidak perlu CMS, editor soal visual, super-admin, notifikasi, atau analytics dekoratif pada scope awal.

## 4. Flowchart bisnis utama (Mermaid)

```mermaid
flowchart TD
  A([Buka Website]) --> B{Sesi Google valid?}
  B -- Tidak --> C[Login dengan Google]
  C --> D[Firebase Auth dan profil]
  B -- Ya --> D
  D --> E{Tahap tersimpan}
  E -- Baru --> F[Pretest]
  E -- Sudah berjalan --> H[Beranda: lanjutkan tahap]
  F --> G[Submit final pretest via server]
  G --> H
  H --> I[Materi: Modul + Video + E-poster]
  I --> J{Ketiganya mencapai akhir dan dikonfirmasi?}
  J -- Tidak --> I
  J -- Ya --> K{Pilih simulasi AI?}
  K -- Ikuti --> L[Simulasi AI fiktif via Gemini]
  L --> M[Feedback + simpan transkrip + selesai]
  K -- Lewati --> N[Konfirmasi melewati]
  M --> O[Siap dijadwalkan admin]
  N --> O
  O --> P{Admin sudah menetapkan jadwal?}
  P -- Belum --> Q[Status: jadwal belum ditentukan]
  Q --> P
  P -- Sudah --> R{Waktu server >= jadwal?}
  R -- Belum --> S[Tampilkan tanggal WIB; materi tetap tersedia]
  S --> R
  R -- Ya --> T[Posttest]
  T --> U[Submit final + hitung skor di server]
  U --> V[Hasil Evaluasi]
  V --> W([Materi tetap bisa dibaca kembali])

  AD[Admin login Google] --> AA{Role admin sah?}
  AA -- Ya --> AB[Dashboard]
  AB --> AC[Hasil: lihat data dan atur jadwal post-test]
  AC --> P
  AB --> AE[Hasil dan ekspor CSV]
  AA -- Tidak --> AX[Akses ditolak]
```

**Catatan diagram:** panah dari `Q/S` kembali ke pemeriksaan adalah **pemeriksaan pada kunjungan berikutnya atau refresh status**, bukan polling tak terbatas. Pengguna yang sudah pada tahap lanjut diarahkan berdasarkan status server, bukan selalu memulai ulang dari pretest.

## 5. State machine dan aturan transisi

```mermaid
stateDiagram-v2
  [*] --> pretest_ready: Login baru
  pretest_ready --> pretest_in_progress: Mulai
  pretest_in_progress --> materials_active: Submit final pretest
  materials_active --> simulation_choice: Tiga media selesai + konfirmasi
  simulation_choice --> simulation_active: Ikuti
  simulation_choice --> awaiting_schedule: Lewati + konfirmasi
  simulation_active --> awaiting_schedule: Simulasi selesai
  awaiting_schedule --> waiting_posttest: Admin isi jadwal
  waiting_posttest --> posttest_ready: Waktu server tiba
  posttest_ready --> posttest_in_progress: Mulai
  posttest_in_progress --> completed: Submit final posttest
  completed --> completed: Baca ulang materi
```

Status tersimpan harus diperlakukan sebagai **hasil turunan dari data tepercaya** (submission, completion, jadwal), bukan field yang bebas ditulis frontend.

### Invarian bisnis

- Pretest hanya dapat final sekali; tidak bisa mengubah jawaban setelah submit.
- Semua media wajib memiliki status akhir dan konfirmasi tersimpan.
- Simulasi `skipped` **bukan** `completed`; keduanya dapat memenuhi syarat lanjut jika aturan opsional berlaku.
- `posttestAvailableAt` diatur **admin**; tidak boleh ditulis responden.
- Jadwal tidak boleh ditetapkan sebelum semua media wajib selesai dan keputusan AI final.
- Posttest hanya terbuka jika jadwal ada, waktu server memenuhi, pretest dan materi selesai, serta keputusan AI selesai/dilewati.
- Posttest hanya dapat final sekali.
- Hasil skor dihitung server dari instrumen aktif, bukan angka yang dikirim frontend.
- Materi tetap dapat dibaca setelah posttest.

## 6. Proses bisnis per aktor

### Responden

1. Buka situs → login Google → sistem mengambil profil berdasar Firebase UID.
2. Pertama kali: pretest aktif; media/posttest terkunci.
3. Jawab pretest → konfirmasi → server menyimpan jawaban, skor dan timestamp → materi terbuka.
4. Pelajari Modul, Video, E-poster. Untuk masing-masing: mencapai bagian akhir → tombol `Tandai selesai` → dialog konfirmasi → simpan.
5. Setelah ketiganya selesai: pilih simulasi AI atau lewati dengan konfirmasi.
6. Jika AI dipilih: skenario fiktif, percakapan terbatas, feedback, transkrip tersimpan; jangan input kasus nyata.
7. Masuk ke status menunggu admin mengatur jadwal.
8. Admin menentukan tanggal/waktu posttest; responden melihat status dan dapat membaca materi ulang.
9. Pada/ setelah jadwal, posttest terbuka; submit sekali.
10. Lihat hasil, lalu tetap bisa membaca materi.

### Admin

1. Login Google dan verifikasi hak admin **di server**.
2. Lihat responden dan progres, cari berdasarkan nama/email.
3. Untuk responden yang siap: buka `Atur Jadwal Posttest`, masukkan tanggal dan jam **WIB**.
4. Server memvalidasi kelayakan dan menyimpan timestamp + audit (`updatedAt`, `updatedBy`).
5. Pantau jawaban, skor, dan status; ekspor CSV.

### Error/fallback

- Login batal atau popup terblokir: pesan jelas + opsi redirect.
- Media video gagal embed: tautan buka tab baru, **jangan klaim otomatis menonton sampai akhir** jika tidak bisa dilacak.
- AI gagal/kuota habis: tampilkan retry. Fallback non-AI yang mengubah intervensi **butuh persetujuan pembimbing**.
- Admin belum mengisi jadwal: status menunggu, bukan tanggal otomatis.
- Double submit: server menolak submission kedua secara idempotent.
- Jaringan putus: jangan menandai tahap selesai sebelum server mengonfirmasi.

## 7. Arsitektur existing dan batas perubahan

**Framework disepakati: Ionic Vue.** Audit repository untuk mengetahui versi Ionic, Vue, Vue Router, state manager, bundler, TypeScript, CSS, dan konfigurasi Vercel. Jangan menganggap `ionic-vue-boilerplate` pada path screenshot sebagai bukti versi/dependensi tertentu.

```text
Ionic Vue (existing repo)
├── UI Responden: guided learning journey
│   ├── Login Firebase Google
│   ├── Pretest / Posttest
│   ├── Materi
│   │   ├── Flipbook HTML asli dalam iframe terisolasi
│   │   ├── Video
│   │   └── E-poster
│   ├── Simulasi AI opsional
│   └── Hasil
├── UI Admin: clean dashboard
└── Vercel Functions (trusted API)
    ├── verify Firebase ID token (Firebase Admin SDK)
    ├── submit pretest/posttest
    ├── media completion & AI decision
    ├── set posttest schedule (admin only)
    ├── Gemini proxy & transcript persistence
    └── export/admin data as authorized
        ↕
      Cloud Firestore
```

### API contracts (konseptual, bukan klaim endpoint sudah ada)

- `POST /api/assessments/pretest/submit`
- `POST /api/assessments/posttest/submit`
- `POST /api/progress/media/complete`
- `POST /api/progress/simulation-decision`
- `PATCH /api/admin/users/:uid/posttest-schedule`
- `POST /api/simulation/chat`
- `POST /api/simulation/complete`
- `GET /api/admin/results/export` (jika dipilih sebagai mekanisme ekspor)

Setiap endpoint terproteksi memverifikasi `Authorization: Bearer <Firebase ID token>`, mengambil UID dari token, memeriksa role, memvalidasi body dan transisi, lalu memakai write atomik/transaction untuk status penting. **Jangan menerima UID/role/skor/timestamp final dari body sebagai sumber tepercaya.**

### Jadwal

- Admin memasukkan tanggal + waktu pada UI zona `Asia/Jakarta`.
- Backend mengonversi ke Firestore Timestamp (UTC instant) dan menyimpan `posttestAvailableAt`, `posttestScheduleUpdatedAt`, `posttestScheduleUpdatedBy`.
- Jika belum diatur, nilai `null` dan status `Jadwal belum ditentukan`.
- Cek kelayakan dan waktu saat membuka/submit posttest di server.
- Admin dapat memperbarui jadwal post-test yang sudah diterbitkan sebelum peserta memulai post-test. Setelah percobaan dimulai atau tes selesai, jadwal terkunci. Tidak ada batas tutup otomatis.

### Data Firestore konseptual

```text
users/{uid}                 -> displayName, email, photoURL, createdAt, lastActiveAt
progress/{uid}              -> pretest/materials/simulation/posttest state & timestamps
assessments/{uid}/attempts/{id} -> type, answers, score, startedAt, submittedAt
simulationAttempts/{uid}/items/{id} -> scenarioId, transcript, feedback, status, timestamps
admins/{uid}                -> role authorization (server-provisioned)
researchSettings/current    -> non-secret rules, test version, content version
```

**Catatan:** struktur di atas adalah rancangan, bukan migrasi database yang sudah diverifikasi. Hindari menaruh `role: admin` yang dapat diubah user pada dokumen profil. Provision `worldofplate@gmail.com` setelah login Google terverifikasi, lalu ikat role ke UID melalui mekanisme server yang tidak dapat diubah klien. Jangan menjadikan pemeriksaan email di frontend sebagai satu-satunya keamanan.

### Privasi dan penelitian

- Nama/email digunakan untuk akses dan administrasi penelitian; tidak ada kode responden.
- Informasikan pengumpulan, tujuan, akses, penyimpanan transkrip, retensi dan kontak peneliti sebelum pengumpulan data.
- Transkrip AI **disimpan**, tetapi input kasus nyata/identitas anak dilarang dan perlu validasi/pembatasan input.
- Jika Gemini free tier memproses konten untuk peningkatan layanan, pertimbangkan implikasi privasi dan persetujuan etik; jangan kirim data kasus nyata.
- Jangan menyimpan API key, service account, atau token sensitif di repository/frontend.
- Dashboard admin/CSV tidak boleh publik.

## 8. Strategi flipbook: fidelity-first dengan iframe

### Keputusan dan bukti

- Prototype HTML klien adalah **acuan visual dan interaksi utama**.
- Migrasi sebelumnya ke komponen framework menghasilkan downgrade visual/animasi (laporan developer).
- Eksperimen iframe **scroll communication** dan **data communication** telah dilaporkan lancar.
- Oleh karena itu, **iframe terisolasi adalah kandidat utama**, bukan keputusan mutlak sebelum uji mobile, lifecycle, dan completion.

### Kontrak pemisahan tanggung jawab

**Iframe**: rendering sampul, buku, animasi page-turn, daftar isi, navigasi halaman, ilustrasi, kontrol buku.

**Ionic Vue parent**: auth, routing aplikasi, status progres, dialog konfirmasi final, panggilan trusted endpoint, persistensi Firestore, akses tahap.

### Protokol komunikasi (contoh desain, bukan API existing)

Iframe → parent:

```ts
{ type: 'FLIPBOOK_READY', version: 1 }
{ type: 'FLIPBOOK_PAGE_CHANGED', version: 1, page: 3, totalPages: 17 }
{ type: 'FLIPBOOK_LAST_PAGE_REACHED', version: 1 }
{ type: 'FLIPBOOK_REQUEST_COMPLETE', version: 1 }
```

Parent → iframe:

```ts
{ type: 'FLIPBOOK_GO_TO_PAGE', version: 1, page: 3 }
{ type: 'FLIPBOOK_RESTORE_PROGRESS', version: 1, page: 3 }
```

Wajib:

- validasi `event.origin` **dan** `event.source === iframe.contentWindow`;
- gunakan `targetOrigin` eksplisit, bukan `*` untuk komunikasi biasa;
- validasi schema/type/range halaman;
- cleanup listener saat komponen unmount;
- cegah event duplikat/loop sinkronisasi;
- tangani iframe belum siap dan iframe gagal load;
- jangan kirim Firebase token, kredensial, data pribadi, atau data penelitian ke iframe;
- event `LAST_PAGE_REACHED` **bukan bukti tepercaya** dengan sendirinya; simpan completion hanya setelah konfirmasi pengguna dan validasi server sesuai aturan yang layak.

### Mobile-first tanpa downgrade

- Prototype desktop adalah **baseline visual**, bukan layout fixed-width yang dipaksa mengecil.
- Mobile 360/390px: satu halaman terbaca, tanpa horizontal overflow atau pinch zoom wajib.
- Navigasi buku kontekstual di dalam viewer; **tidak ada bottom nav global responden**.
- Uji keyboard, touch/swipe, scroll iframe/parent, back navigation, reload, orientation change, fullscreen, reduced motion.
- Bila iframe gagal memenuhi kriteria tertentu, dokumentasikan gap spesifik; baru pertimbangkan port native Vue dengan mempertahankan DOM/CSS/animasi asli. **Jangan otomatis rewrite ke library baru.**

## 9. UI/UX: satu identitas, dua mode ekspresi

### Responden: bold guided learning

Mengikuti karakter prototype klien, bukan layout dashboard admin:

- krem sebagai kanvas, ungu bold, navy outline, aksen kuning/korall;
- tipografi rounded yang kuat, tetapi teks panjang tetap terbaca;
- border navy tegas, hard offset shadow secukupnya;
- maskot/ilustrasi edukatif yang relevan (aset prototype jika hak penggunaan jelas);
- tahapan bernomor dan status terkunci/selesai yang eksplisit;
- satu CTA utama per tahap;
- satu soal per layar, opsi besar, progress bar;
- kartu media dengan thumbnail untuk buku/video/poster;
- flipbook sebagai objek utama saat membaca;
- halaman video sederhana dengan kontrol besar;
- simulasi AI halaman tersendiri, bukan chat bubble CS;
- hasil evaluasi visual tetapi informatif;
- header sederhana, tombol kembali/beranda/daftar isi kontekstual;
- **tanpa sidebar dan tanpa bottom navigation global pada responden**.

Jangan mengartikan mobile-first sebagai kewajiban bottom tabs. UX responden adalah **perjalanan bertahap**.

### Admin: clean operational UI

- sidebar desktop, navigasi mobile yang ringkas;
- judul → statistik → tindakan → tabel;
- palet/typography tetap satu keluarga dengan responden, tetapi jauh lebih sedikit dekorasi;
- tanpa hero besar, maskot dominan, slogan promosi, kartu miring;
- tabel pengguna, filter, status, aksi jadwal dan ekspor adalah fokus;
- gunakan whitespace untuk keterbacaan, bukan mengosongkan konten penting.

### Prinsip bersama

- Bahasa Indonesia mudah dipahami. Menu admin menggunakan label `Dashboard` dan `Hasil`; ekspor ditampilkan sebagai tombol `Ekspor CSV` pada halaman Hasil.
- Tidak ada emoji dalam UI.
- Hindari AI slop: gradient/glow acak, dekorasi tak relevan, kartu berlebihan, marketing copy generik.
- Font body minimal ~16px, kontras baik, target sentuh ≥44px, fokus keyboard jelas, `prefers-reduced-motion`.
- Mobile-first pada semua fitur baru, tanpa mengubah desain desktop referensi secara diam-diam.
- Jangan mengubah copy atau konten kesehatan tanpa persetujuan klien.

## 10. Konten dan instrumen

### Materi Word

Bab yang teridentifikasi mencakup pengertian, bentuk, faktor risiko, tanda/gejala, dampak, pencegahan/otonomi tubuh, karakteristik anak usia dini, perkembangan seksual, pendidikan seksual, peran guru, respons pengungkapan, dukungan/penanganan. **Jumlah unit layar final bukan otomatis jumlah bab.**

### Pretest/posttest

- Soal dummy selama development; beri label `Contoh soal pengembangan`.
- Jangan memakai soal dummy pada pengambilan data penelitian nyata.
- Soal final, kunci, bobot, randomisasi, visibilitas skor awal dan feedback menunggu pembimbing.
- Nilai dihitung server dari versi instrumen yang disetujui.

### Simulasi AI

- AI opsional; maksimal dua skenario sebagai batas scope hemat yang pernah direkomendasikan, **bukan jumlah final yang disetujui**.
- Gemini API free tier mungkin cukup untuk uji kecil, tetapi kuota/model dapat berubah.
- Skenario fiktif, bukan konsultasi kasus nyata.
- Simpan transkrip; definisikan retensi, siapa dapat melihat, dan mekanisme penghapusan sebelum penelitian.
- Feedback/rubrik final dari klien/pembimbing; jangan membuat skor AI sebagai instrumen penelitian tanpa validasi.

## 11. Scope, validasi, dan batasan

### Scope hemat

Budget klien sekitar Rp1 juta; ini batas komersial, **bukan bukti semua fitur bisa diselesaikan aman tanpa biaya**. Pertahankan existing repo, manfaatkan free tier jika sesuai, hindari fitur tambahan. Tidak ada CMS penuh, aplikasi native, notifikasi, sertifikat, atau analisis statistik otomatis.

### Validasi wajib

**Teknis:** lint, typecheck, unit/integration tests, build, Firestore rules tests, endpoint auth/role/duplicate submit/time gates, Gemini failure, ekspor CSV.

**Visual:** bandingkan screenshot prototype HTML asli dengan iframe di desktop pada keadaan sampul, buku terbuka, halaman tengah, akhir, daftar isi, animasi. Uji 360, 390, 768, 1024, 1280, 1440px; cek overflow, keterbacaan, tombol tertutup, scroll, interaksi touch, safe-area.

**Alur:** pengguna baru, kembali setelah refresh, melewati AI, menyelesaikan AI, menunggu admin, jadwal sudah terbit tapi belum tiba, jadwal sudah tiba, posttest final, baca ulang materi, akun lain, admin tidak sah.

**Jangan klaim** UI identik, fungsi aman, atau build lulus tanpa pengujian nyata. PDF/screenshot yang ada hanya membuktikan tampilan pada kondisi yang terlihat.

### Acceptance criteria

- Ionic Vue existing dipertahankan.
- Login Google dan sesi berfungsi.
- Role admin benar-benar diproteksi server.
- Responden hanya dapat melihat data sendiri.
- Pretest mengunci materi sampai submit final.
- Ketiga media wajib selesai dengan akhir + konfirmasi.
- AI dapat diikuti **atau dilewati**.
- Transkrip AI disimpan secara terbatas sesuai kebijakan.
- Admin mengatur tanggal/jam posttest per pengguna.
- Tanpa jadwal, posttest tetap terkunci.
- Dengan jadwal, server memverifikasi waktu saat membuka/submit.
- Hasil menampilkan skor dan selisih yang benar.
- Materi tetap tersedia setelah posttest.
- Admin dapat melihat hasil dan ekspor CSV.
- Flipbook mempertahankan fidelitas prototype yang dapat diverifikasi dan mobile tetap usable.
- Responden tanpa bottom nav global; admin clean.
- Tidak ada konten akademik/credential palsu atau placeholder yang disalahartikan sebagai final.

## 12. Keputusan yang belum final

1. Nama aplikasi final.
2. Sasaran responden final dan bahasa yang disetujui.
3. Soal/kunci/bobot/urutan pretest dan posttest final.
4. Apakah skor pretest diperlihatkan; apakah jawaban salah/kunci diperlihatkan.
5. Kriteria teknis `mencapai akhir` untuk video yang dibuka di tab lain atau poster panjang (tidak boleh berpura-pura terlacak).
6. Jadwal posttest: boleh diubah setelah diumumkan? kapan ditutup?
7. Konfirmasi pembimbing atas jalur `AI dilewati → siap dijadwalkan`.
8. Skenario/rubrik AI final, pemakaian skor AI dalam penelitian.
9. Kebijakan retensi, akses, dan penghapusan transkrip AI.
10. Aset e-poster final dan akses/izin video.
11. Aturan reset progres/tes oleh admin.
12. Kelayakan penggunaan free tier dan kebijakan privasi untuk pelaksanaan penelitian.
13. Apakah iframe sudah lulus uji mobile, aksesibilitas, dan completion pada repo saat ini.

**Jangan menunda seluruh development karena item di atas.** Bangun struktur/config dan placeholder aman, tetapi jangan aktifkan pengumpulan data penelitian final sebelum keputusan terkait disetujui.

## 13. Instruksi langsung untuk Codex

```text
Read PROJECT_CONTEXT_IONIC_VUE_V4.md completely. It supersedes earlier context files.

1. Inspect the actual existing Ionic Vue repository first: package.json, router,
   state, styles, assets, Firebase integration, Vercel configuration and tests.
2. Report verified facts separately from assumptions and missing inputs.
3. Preserve the existing framework, business logic, and unrelated working code.
   Do not migrate to React or Next.js.
4. Treat the client's HTML as the primary reference for respondent UI/UX.
   Treat the clean design as the admin UI reference.
5. For flipbook, evaluate the already-tested iframe integration first.
   Preserve original HTML/CSS/assets/animations. Do not redesign or replace
   the page-turn mechanism without evidence and approval.
6. Respondent UX is a guided journey with contextual navigation and no global
   bottom bar. Admin UX is clean and operational.
7. Maintain Firebase Google login, Firestore, and trusted Vercel Functions.
   Verify Firebase ID tokens and authorization on server endpoints.
8. Implement optional AI choice and manual admin posttest scheduling.
   Never hardcode 7/14-day delay.
9. Keep dummy assessments clearly labeled as development-only.
10. Do not invent medical content, research rules, credentials or missing assets.
11. Before consequential changes, provide a focused gap analysis and file plan.
12. Validate with actual tests and browser screenshots at desktop and mobile.
13. Report what passed, failed, remains unverified, and documentation impact.
```

---

**Documentation sync:** V4 adalah konteks konsolidasi. Arsip V1/V2 tidak boleh dipakai sebagai sumber instruksi aktif ketika bertentangan dengan V4. Status implementasi repository masih harus diaudit langsung.
