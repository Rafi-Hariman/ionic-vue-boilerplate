# PROJECT CONTEXT — MODUL INTERAKTIF BERBASIS WEB

> Dokumen kerja untuk development menggunakan Codex/OpenCode.
>
> Status: spesifikasi konsolidasi dari percakapan klien, hasil konsultasi dosen, prototipe HTML klien, materi Word, sketsa alur, video, dan keputusan teknis sementara.
>
> Bahasa aplikasi: Bahasa Indonesia.
>
> Nama aplikasi: **belum final**. Gunakan nama sementara yang mudah diganti melalui konfigurasi, jangan hardcode `Penjaga Senyum` di banyak tempat.

---

## 0. Keputusan Terbaru (Menggantikan Asumsi Sebelumnya)

Bagian ini adalah sumber keputusan terbaru. Jika ada bagian lain dalam dokumen yang masih menyebut poin berikut sebagai "belum final", gunakan keputusan pada bagian ini.

1. **Jadwal posttest tidak dihitung otomatis berdasarkan jumlah hari yang di-hardcode.** Admin menentukan tanggal dan waktu pembukaan posttest melalui input tanggal/waktu pada tabel pengguna. Sistem menyimpan nilai `posttestAvailableAt` untuk setiap pengguna.
2. **Acuan pengaturan jadwal adalah setelah Simulasi AI selesai.** Karena Simulasi AI bersifat opsional, aturan operasionalnya:
   - jika pengguna menyelesaikan Simulasi AI, admin dapat menetapkan jadwal posttest setelah waktu penyelesaian simulasi;
   - jika pengguna melewati Simulasi AI, acuan kesiapan adalah setelah seluruh materi wajib selesai;
   - posttest tetap tidak terbuka sampai admin mengisi `posttestAvailableAt`.
3. **Modul, Video, dan E-poster dianggap selesai setelah pengguna mencapai bagian akhir dan menekan konfirmasi selesai.** Status tidak diberikan hanya karena halaman dibuka.
4. **Simulasi AI bersifat opsional.** Pengguna dapat menjalankan simulasi atau memilih melewatinya. Melewati simulasi harus menggunakan konfirmasi agar pilihan tidak terjadi tanpa sengaja.
5. **Transkrip Simulasi AI disimpan.** Penyimpanan dibatasi pada percakapan skenario fiktif. UI wajib memperingatkan pengguna agar tidak memasukkan identitas anak, lokasi, pelaku, atau kasus nyata.
6. **Pretest dan posttest menggunakan soal dummy untuk tahap development.** Soal dummy harus diberi label development dan tidak boleh diperlakukan sebagai instrumen penelitian final.
7. **Akun admin awal:** `harimansaputra70@gmail.com`. Pemberian role admin wajib diverifikasi pada backend/Firebase Security Rules, bukan hanya berdasarkan tampilan frontend.
8. **Nama aplikasi masih sementara.** Gunakan satu konfigurasi pusat, misalnya `appConfig.appName = "Modul Interaktif"`.

### Implikasi Penting Jadwal Posttest

- Admin membutuhkan aksi **Atur Jadwal Posttest** pada tabel Data Pengguna.
- Input terdiri dari tanggal, waktu, dan zona waktu `Asia/Jakarta`.
- Jadwal disimpan sebagai Firestore `Timestamp`.
- Pengguna melihat status `Jadwal belum ditentukan` sebelum admin mengisinya.
- Setelah jadwal diisi tetapi waktunya belum tiba, pengguna melihat tanggal/waktu pembukaan.
- Saat waktu server mencapai jadwal, posttest otomatis menjadi tersedia.
- Perubahan jadwal admin harus tercatat minimal melalui `posttestScheduleUpdatedAt` dan `posttestScheduleUpdatedBy`.
- Admin tidak boleh menetapkan jadwal sebelum materi wajib selesai. Untuk pengguna yang memilih Simulasi AI, jadwal tidak boleh ditetapkan sebelum simulasi selesai.

---

## 1. Ringkasan Proyek

Aplikasi yang akan dibuat adalah **modul pembelajaran interaktif berbasis web** untuk kebutuhan skripsi mahasiswa Poltekkes/pendidikan kesehatan. Sasaran pengguna yang paling konsisten dari materi dan prototipe adalah **guru PAUD**, tetapi sasaran final harus tetap dipastikan klien/pembimbing sebelum publikasi.

Aplikasi bukan Heyzine dan tidak menggunakan layanan flipbook eksternal. Seluruh sistem dibuat sebagai website khusus. Tampilan modul dapat menggunakan pengalaman membaca seperti buku/flipbook, tetapi pretest, video, e-poster, simulasi AI, posttest, hasil, autentikasi, dan administrasi harus menjadi fitur web native.

Alur wajib yang telah dikonfirmasi klien:

1. Login.
2. Pretest.
3. Materi pembelajaran:
   - modul interaktif;
   - video materi;
   - e-poster.
4. Simulasi AI.
5. Masa tunggu.
6. Posttest.
7. Halaman hasil.
8. Setelah posttest selesai, materi tetap dapat diakses kembali.

Tahapan berjalan **berurutan dan terkunci**. Pengguna tidak boleh melompati tahap yang belum memenuhi syarat.

---

## 2. Sumber Acuan Proyek

### 2.1 Website Existing Milik Developer

URL existing:

- https://modul-interaktif-web.vercel.app/

Posisi website existing:

- menjadi basis proyek yang harus diaudit;
- diperbarui agar mengikuti konsep hasil konsultasi terbaru;
- tidak otomatis dibuang atau ditulis ulang seluruhnya;
- keputusan patch vs refactor/rebuild baru dibuat setelah source code diaudit.

### 2.2 Prototipe HTML dari Klien

File:

- `Penjaga Senyum_ Pelatihan Guru Melindungi Si Kecil.html`

Posisi file HTML:

- **referensi alur, fitur, interaksi, dan direction visual**;
- bukan source produksi yang harus disalin mentah;
- bukan tanda bahwa klien ingin mengembangkan web sendiri;
- konsep yang relevan dipindahkan secara terstruktur ke proyek existing.

Fitur penting dalam prototipe:

- pretest → materi → posttest → hasil;
- penguncian tahap;
- modul bergaya buku interaktif;
- video dan e-poster;
- dua skenario latihan AI;
- perbandingan skor awal dan akhir;
- daftar soal/topik untuk dipelajari kembali;
- penyimpanan lokal;
- integrasi khusus environment Claude pada prototype.

Hal yang tidak boleh disalin mentah:

- satu file HTML/CSS/JavaScript yang sangat besar;
- `localStorage` sebagai sumber utama data penelitian;
- `window.claude` atau API khusus environment prototype;
- API key AI di frontend;
- akses admin yang hanya disembunyikan melalui UI;
- bahasa terlalu kasual tanpa persetujuan klien;
- konten kesehatan yang belum divalidasi.

### 2.3 Materi Word

File:

- `Materi Modul Interaktif FIX(1).docx`

Posisi file Word:

- sumber konten materi;
- konten harus dipecah menjadi bab dan unit belajar yang mudah dibaca;
- tidak ditampilkan sebagai satu dokumen panjang;
- tidak boleh diubah substansinya secara sepihak;
- klaim kesehatan, hukum, psikologi, dan daftar pustaka harus divalidasi klien/pembimbing/ahli materi.

Topik utama dalam materi:

1. Pengertian kekerasan seksual pada anak.
2. Bentuk-bentuk kekerasan seksual.
3. Faktor risiko.
4. Tanda dan gejala.
5. Dampak fisik, psikologis, dan sosial.
6. Pencegahan dan otonomi tubuh.
7. Karakteristik anak usia dini.
8. Tahapan perkembangan seksual anak.
9. Tujuan dan prinsip pendidikan seksual.
10. Peran guru.
11. Cara merespons pengungkapan.
12. Dukungan psikologis, pelaporan, dan penanganan medis.

Catatan editorial/material yang sudah teridentifikasi:

- terdapat salah ketik dan inkonsistensi istilah;
- sasaran bercampur antara guru, ibu, bidan, dan orang tua;
- beberapa klaim perlu sumber yang jelas;
- daftar pustaka final belum jelas;
- teori perkembangan tertentu perlu validasi ahli;
- developer tidak mengoreksi substansi klinis atau akademik secara sepihak.

### 2.4 Video Materi

URL yang diberikan klien:

- https://drive.google.com/file/d/1kzyS0L2TA4fU4hjJ02D_lQ_gObQvYKsh/view?usp=sharing

Video harus diintegrasikan ke menu materi. Gunakan embed/preview yang kompatibel dan sediakan fallback `Buka di tab baru` jika embed gagal.

### 2.5 E-poster

Status:

- belum dikirim/final;
- siapkan placeholder dan struktur data agar URL/aset dapat diganti tanpa mengubah layout.

---

## 3. Keputusan Produk yang Sudah Disepakati

### 3.1 Bentuk Produk

- Satu aplikasi web.
- Tidak memakai Heyzine.
- Bukan PPT.
- Tidak membuat dua web terpisah.
- Website existing developer disesuaikan dengan konsep konsultasi terbaru.
- File HTML klien hanya referensi.
- File Word menjadi sumber materi.

### 3.2 Autentikasi

Keputusan saat ini:

- pengguna login menggunakan **Google Sign-In**;
- UI menggunakan label sederhana **Login** atau **Masuk**, bukan istilah teknis;
- tidak memakai kode responden;
- tidak memakai PIN;
- tidak ada registrasi manual;
- tidak ada password tambahan;
- email dan nama akun Google digunakan untuk mengenali pengguna;
- Firebase `uid` tetap menjadi primary key internal, bukan email.

Alasan login diperlukan:

- menghubungkan pretest dan posttest pengguna yang sama;
- menyimpan progres materi;
- menentukan tahap yang aktif/terkunci;
- mempertahankan sesi saat pengguna kembali setelah 7/14 hari;
- menyimpan jadwal posttest per pengguna;
- mencegah data pengguna tertukar;
- mendukung akses lintas perangkat selama memakai akun Google yang sama.

Aturan privasi minimum:

- pengguna hanya dapat membaca data miliknya;
- admin/peneliti dapat membaca data semua pengguna;
- email boleh tampil di halaman akun pengguna sendiri dan dashboard admin;
- daftar email pengguna tidak boleh dapat diakses publik atau pengguna lain;
- jelaskan bahwa nama/email digunakan untuk autentikasi dan administrasi penelitian;
- sediakan tombol Logout, terutama untuk perangkat bersama.

### 3.3 Role

Hanya ada dua role pada versi pertama:

1. **Pengguna/Responden**
2. **Peneliti/Admin**

Jangan menambahkan role dosen, editor, operator, atau super-admin kecuali diminta kemudian.

---

## 4. Fitur per Role

## 4.1 Pengguna / Responden

### Menu 1 — Login

Fungsi:

- tombol login;
- Google account chooser;
- membuat/mengambil sesi Firebase;
- jika pengguna baru, buat profil pengguna di Firestore;
- jika pengguna lama, ambil progres terakhir;
- logout.

UX:

- satu tombol utama;
- tidak meminta kode, PIN, atau password baru;
- copy harus mudah dipahami pengguna yang cukup berumur;
- jika pop-up diblokir, gunakan redirect fallback.

### Menu 2 — Beranda

Fungsi:

- menampilkan nama dan email;
- menampilkan progres keseluruhan;
- menampilkan status setiap tahap;
- menampilkan tahap aktif;
- menampilkan tahap terkunci beserta alasannya;
- tombol `Lanjutkan` ke tahap berikutnya;
- menampilkan tanggal posttest tersedia;
- materi tetap dapat diakses ulang sesuai aturan.

Status contoh:

- Belum dimulai
- Aktif
- Selesai
- Terkunci
- Menunggu jadwal

### Menu 3 — Pretest

Fungsi:

- petunjuk singkat;
- satu soal per layar;
- pilihan jawaban;
- indikator nomor soal/progress;
- tombol sebelumnya/berikutnya jika diizinkan;
- validasi jawaban kosong;
- konfirmasi sebelum submit;
- simpan jawaban, waktu mulai, dan waktu selesai;
- hanya satu submission final;
- setelah submit, materi terbuka.

Belum diputuskan:

- apakah skor pretest langsung ditampilkan;
- apakah pengguna boleh kembali ke soal sebelumnya;
- apakah soal/pilihan diacak;
- apakah pretest dan posttest menggunakan soal identik.

### Menu 4 — Materi Pembelajaran

Submenu wajib:

1. **Modul Interaktif**
2. **Video Materi**
3. **E-poster**

#### Modul Interaktif

- pengalaman membaca seperti buku/flipbook;
- desktop dapat menampilkan dua halaman jika tetap terbaca;
- mobile harus satu halaman;
- daftar isi;
- navigasi sebelumnya/berikutnya;
- nomor halaman;
- progres;
- konten interaktif seperlunya;
- jangan memaksa semua materi panjang berada di satu halaman buku;
- materi data-driven, tidak hardcode paragraf panjang di komponen UI.

#### Video Materi

- embed video Google Drive;
- fallback buka tab baru;
- status selesai;
- aturan selesai belum final, jangan mengarang persentase tontonan.

#### E-poster

- tampilkan poster responsif;
- zoom/fullscreen jika memungkinkan;
- fallback buka tab baru;
- status selesai;
- aset masih menunggu klien.

Kriteria materi selesai belum final. Arsitektur harus mendukung konfigurasi, misalnya semua tiga item wajib selesai.

### Menu 5 — Simulasi AI

Konsep:

- halaman pembelajaran khusus, bukan widget customer service mengambang;
- pengguna berperan sebagai guru;
- AI berperan sebagai anak dalam skenario fiktif;
- percakapan terbatas;
- setelah minimum giliran, sistem memberi feedback;
- topik hanya berdasarkan skenario pembelajaran;
- tidak untuk diagnosis, konsultasi kasus nyata, atau pelaporan kasus nyata.

Rencana provider:

- Gemini API free tier, jika tersedia;
- API dipanggil melalui server endpoint;
- API key dilarang berada di frontend;
- batasi input, output, giliran, dan percobaan;
- sediakan state gagal dan retry;
- fallback non-AI hanya digunakan jika disetujui pembimbing karena dapat mengubah intervensi penelitian.

Batas sementara yang dapat dikonfigurasi:

- 2 skenario;
- 3–5 balasan pengguna per skenario;
- maksimal 300–500 karakter per input;
- jawaban AI 1–3 kalimat;
- evaluasi satu kali per attempt.

Data sensitif:

- tampilkan peringatan agar tidak memasukkan nama anak, lokasi, pelaku, atau kasus nyata;
- skenario bersifat fiktif;
- jangan menyimpan transcript kecuali klien/pembimbing menyetujuinya.

### Menu 6 — Menunggu Jadwal Posttest

Status menunggu bukan menu navigasi terpisah. Status ditampilkan pada Beranda dan halaman Posttest.

Fungsi:

- posttest terkunci;
- tampilkan tanggal dan waktu posttest tersedia;
- materi tetap dapat dibaca;
- gunakan waktu server/Firestore Timestamp, bukan jam perangkat;
- jadwal posttest ditentukan admin melalui input tanggal dan waktu per pengguna.

Keputusan:

- jadwal bersifat individual dan diatur admin melalui input tanggal/waktu;
- acuan utama setelah Simulasi AI selesai;
- karena Simulasi AI opsional, pengguna yang melewatinya dapat dijadwalkan setelah seluruh materi wajib selesai;
- posttest belum tersedia selama admin belum menetapkan jadwal;
- durasi penutupan posttest setelah dibuka belum ditentukan.

### Menu 7 — Posttest

Fungsi:

- hanya terbuka setelah waktu yang ditentukan;
- satu soal per layar;
- simpan jawaban dan timestamps;
- hanya satu submission final;
- skor dihitung setelah submission;
- setelah selesai, buka halaman hasil;
- setelah selesai, materi tetap dapat diakses.

### Menu 8 — Hasil Evaluasi

Fungsi:

- nama pengguna;
- email pengguna;
- skor pretest;
- skor posttest;
- perubahan skor;
- jumlah jawaban benar;
- materi/topik yang perlu dipelajari ulang;
- tombol buka materi;
- tombol kembali ke beranda.

Gunakan label netral:

- `Hasil Evaluasi`
- `Skor Pretest`
- `Skor Posttest`
- `Perubahan Skor`
- `Materi yang Perlu Dipelajari Kembali`

Jangan menggunakan `Lonjakan skor` jika nilainya 0 atau negatif.

Formula:

```text
scoreDifference = posttestScore - pretestScore
```

Hasil selisih:

- positif: `Meningkat X poin`
- nol: `Tidak mengalami perubahan`
- negatif: `Menurun X poin`

Belum diputuskan:

- apakah kunci jawaban/soal salah ditampilkan;
- apakah hanya topik terkait yang ditampilkan;
- apakah skor pretest boleh dilihat pengguna.

---

## 4.2 Peneliti / Admin

Untuk scope awal, admin hanya memiliki empat menu utama.

### Menu 1 — Dashboard

- total pengguna;
- pretest selesai;
- materi selesai;
- simulasi selesai;
- sedang menunggu posttest;
- posttest tersedia;
- posttest selesai;
- rata-rata pretest/posttest jika diperlukan.

Hindari dashboard dekoratif dan chart yang tidak dibutuhkan.

### Menu 2 — Data Pengguna

- nama;
- email;
- status pretest;
- status modul/video/e-poster;
- status simulasi;
- tanggal posttest tersedia;
- status posttest;
- aktivitas terakhir;
- lihat detail;
- atur/ubah tanggal dan waktu pembukaan posttest;
- reset progres jika benar-benar dibutuhkan.

### Menu 3 — Hasil Tes

- jawaban pretest per soal;
- jawaban posttest per soal;
- skor pretest;
- skor posttest;
- selisih;
- waktu mulai/selesai;
- filter dan pencarian nama/email.

### Menu 4 — Ekspor Data

- ekspor CSV;
- dapat dibuka di Microsoft Excel;
- data siap diteruskan ke analisis statistik;
- jangan memasukkan data AI sensitif tanpa keputusan eksplisit.

Tidak diperlukan pada fase awal:

- CMS materi lengkap;
- manajemen role dari UI;
- editor soal visual;
- builder skenario AI;
- super-admin;
- notifikasi email/SMS/WhatsApp.

---

## 5. Flowchart Aplikasi

```mermaid
flowchart TD
  A([Buka Website]) --> B{Sudah Login?}
  B -- Tidak --> C[Klik Login]
  C --> D[Pilih Akun Google]
  D --> E[Firebase Authentication]
  B -- Ya --> F[Ambil Profil dan Progres]
  E --> F

  F --> G{Status Pengguna}
  G -- Belum Pretest --> H[Pretest]
  G -- Pretest Selesai --> K[Beranda Progres]
  G -- Menunggu Posttest --> W[Status Masa Tunggu]
  G -- Posttest Tersedia --> P[Posttest]
  G -- Posttest Selesai --> R[Hasil Evaluasi]

  H --> I[Kirim Jawaban Pretest]
  I --> J[Simpan Jawaban dan Timestamp]
  J --> K

  K --> L[Materi Pembelajaran]
  L --> L1[Modul Interaktif]
  L --> L2[Video Materi]
  L --> L3[E-poster]

  L1 --> M{Semua Materi Wajib Selesai?}
  L2 --> M
  L3 --> M
  M -- Tidak --> L
  M -- Ya --> N{Ikuti Simulasi AI?}
  N -- Ya --> N1[Simulasi AI]
  N -- Lewati --> Q

  N1 --> O{Simulasi Selesai?}
  O -- Tidak --> N1
  O -- Ya --> Q[Admin Menetapkan Tanggal dan Waktu Posttest]
  Q --> W

  W --> X{Waktu Posttest Sudah Tiba?}
  X -- Tidak --> Y[Tampilkan Jadwal dan Akses Ulang Materi]
  Y --> W
  X -- Ya --> P

  P --> P1[Kirim Jawaban Posttest]
  P1 --> P2[Simpan Jawaban dan Hitung Skor]
  P2 --> R
  R --> S[Materi Tetap Dapat Diakses]

  J -.-> DB[(Cloud Firestore)]
  F -.-> DB
  P2 -.-> DB
  N1 -.-> API[Server Endpoint Gemini]
  API -.-> GEM[Gemini API]

  AD[Admin Login Google] --> AR{Role Admin Valid?}
  AR -- Ya --> DASH[Dashboard Admin]
  DASH --> USERS[Data Pengguna]
  DASH --> RESULTS[Hasil Tes]
  DASH --> EXPORT[Ekspor CSV]
  AR -- Tidak --> K
```

---

## 6. Proses Bisnis

### 6.1 Registrasi/Login Pengguna

1. Pengguna membuka website.
2. Pengguna menekan tombol Login.
3. Pengguna memilih akun Google.
4. Firebase memverifikasi akun.
5. Sistem memeriksa apakah profil `users/{uid}` sudah ada.
6. Jika belum ada, sistem membuat profil pengguna baru.
7. Jika sudah ada, sistem mengambil progres terakhir.
8. Sistem mengarahkan pengguna ke tahap yang sesuai.

### 6.2 Pretest

1. Pengguna baru diarahkan ke Pretest.
2. Pengguna membaca petunjuk.
3. Sistem mencatat waktu mulai.
4. Pengguna mengerjakan semua soal.
5. Sistem memvalidasi jawaban.
6. Pengguna mengonfirmasi submit.
7. Sistem menyimpan jawaban final dan waktu selesai.
8. Pretest dikunci dari pengulangan.
9. Materi dibuka.

### 6.3 Materi

1. Pengguna membuka halaman Materi.
2. Sistem menampilkan Modul, Video, dan E-poster.
3. Pengguna menyelesaikan tiga media sesuai aturan penyelesaian.
4. Sistem menyimpan status tiap item.
5. Setiap media selesai hanya setelah pengguna mencapai bagian akhir dan menekan konfirmasi selesai.
6. Jika semua item wajib selesai, pengguna dapat memilih menjalankan atau melewati Simulasi AI.
7. Jika belum selesai, pengguna dikembalikan ke daftar materi.

### 6.4 Simulasi AI

1. Pengguna memilih skenario.
2. Sistem menampilkan peringatan tidak memasukkan data/kasus nyata.
3. AI memerankan anak dalam skenario fiktif.
4. Pengguna merespons sebagai guru.
5. Percakapan dibatasi beberapa giliran.
6. Sistem mengirim percakapan ke evaluator AI/rubrik.
7. Sistem menampilkan feedback singkat.
8. Sistem menyimpan transkrip skenario fiktif dan menandai simulasi selesai.
9. Status pengguna berubah menjadi menunggu admin menetapkan jadwal posttest.

### 6.5 Masa Tunggu

1. Admin menetapkan `posttestAvailableAt` untuk pengguna dari tabel Data Pengguna.
2. Jika jadwal belum ditentukan atau waktunya belum tiba, Posttest tetap terkunci.
3. Sistem menampilkan tanggal/waktu pembukaan.
4. Pengguna tetap dapat mengakses materi.
5. Saat pengguna kembali, sistem membandingkan server time dengan jadwal.
6. Jika waktu tiba, Posttest dibuka.

### 6.6 Posttest

1. Pengguna membuka Posttest setelah jadwal tersedia.
2. Sistem mencatat waktu mulai.
3. Pengguna menjawab semua soal.
4. Pengguna mengonfirmasi submit.
5. Sistem menyimpan jawaban final dan waktu selesai.
6. Sistem menghitung skor.
7. Posttest dikunci dari pengulangan.
8. Sistem membuka Hasil Evaluasi.

### 6.7 Hasil

1. Sistem mengambil skor pretest dan posttest.
2. Sistem menghitung perubahan skor.
3. Sistem menampilkan ringkasan hasil.
4. Sistem menampilkan topik untuk dipelajari kembali jika disetujui.
5. Pengguna dapat kembali ke materi.

### 6.8 Admin

1. Admin login menggunakan Google.
2. Sistem memverifikasi role admin pada server/Security Rules.
3. Admin membuka dashboard.
4. Admin melihat progres pengguna.
5. Admin melihat hasil tes.
6. Admin mencari/filter pengguna.
7. Admin mengunduh CSV.
8. Admin dapat reset progres hanya jika fitur ini diaktifkan.

---

## 7. State Machine Pengguna

```mermaid
stateDiagram-v2
  [*] --> unauthenticated
  unauthenticated --> pretest_ready: Login berhasil
  pretest_ready --> pretest_in_progress: Mulai pretest
  pretest_in_progress --> material_active: Submit pretest
  material_active --> simulation_active: Pilih mengikuti simulasi
  material_active --> awaiting_schedule: Lewati simulasi
  simulation_active --> awaiting_schedule: Simulasi selesai
  awaiting_schedule --> waiting_posttest: Admin menetapkan jadwal
  waiting_posttest --> posttest_ready: Waktu server telah tiba
  posttest_ready --> posttest_in_progress: Mulai posttest
  posttest_in_progress --> completed: Submit posttest
  completed --> completed: Akses materi kembali
```

Status yang disarankan:

```ts
type UserStage =
  | 'pretest_ready'
  | 'pretest_in_progress'
  | 'material_active'
  | 'simulation_active'
  | 'awaiting_schedule'
  | 'waiting_posttest'
  | 'posttest_ready'
  | 'posttest_in_progress'
  | 'completed';
```

Jangan hanya mempercayai field `stage` dari client. Status penting harus divalidasi dari timestamps dan submission yang tersimpan.

---

## 8. Rekomendasi Arsitektur Teknis

### 8.1 Stack

Rekomendasi hemat dan tetap maintainable:

- React + Vite + TypeScript, jika proyek existing sudah memakai stack ini;
- React Router;
- Tailwind CSS atau styling existing proyek;
- Firebase Authentication — Google provider;
- Cloud Firestore;
- Firebase Security Rules;
- Vercel untuk deployment;
- Vercel Serverless Function atau Firebase Function untuk Gemini;
- Gemini API free tier untuk simulasi terbatas;
- library page-turn hanya untuk Modul Interaktif jika memang dibutuhkan.

Jangan mengganti framework existing tanpa audit source code.

### 8.2 Koleksi Firestore Awal

```text
users/{uid}
assessments/{uid}/attempts/{attemptId}
progress/{uid}
simulationAttempts/{uid}/attempts/{attemptId}
researchSettings/current
admins/{uid}
```

Contoh `users/{uid}`:

```ts
{
  displayName: string | null,
  email: string,
  photoURL: string | null,
  role: 'respondent' | 'admin',
  createdAt: Timestamp,
  lastActiveAt: Timestamp
}
```

Contoh `progress/{uid}`:

```ts
{
  stage: UserStage,
  pretestCompletedAt: Timestamp | null,
  moduleCompletedAt: Timestamp | null,
  videoCompletedAt: Timestamp | null,
  posterCompletedAt: Timestamp | null,
  allMaterialsCompletedAt: Timestamp | null,
  simulationCompletedAt: Timestamp | null,
  simulationDecision: 'not_decided' | 'completed' | 'skipped',
  posttestAvailableAt: Timestamp | null,
  posttestScheduleUpdatedAt: Timestamp | null,
  posttestScheduleUpdatedBy: string | null,
  posttestCompletedAt: Timestamp | null,
  updatedAt: Timestamp
}
```

Contoh `researchSettings/current`:

```ts
{
  requireModule: true,
  requireVideo: true,
  requirePoster: true,
  simulationOptional: true,
  completionRequiresEndAndConfirmation: true,
  showPretestScore: boolean,
  showPosttestScore: boolean,
  allowAssessmentRetry: false,
  active: boolean
}
```

### 8.3 Aturan Keamanan

Minimum:

- unauthenticated user tidak boleh mengakses data penelitian;
- respondent hanya dapat membaca/menulis data miliknya;
- respondent tidak dapat mengubah skor, timestamps final, role, atau jadwal posttest secara bebas;
- admin dapat membaca data penelitian sesuai role server-side;
- role admin tidak boleh hanya diperiksa di frontend;
- Gemini API key hanya ada di server environment;
- hindari menyimpan data pribadi/kasus anak.

### 8.4 Sumber Waktu

- Gunakan Firestore `serverTimestamp()` untuk completion time.
- `posttestAvailableAt` dihitung di trusted server/function bila memungkinkan.
- Jangan memakai `Date.now()` client sebagai sumber final penguncian.

---

## 9. Direction UI/UX

### 9.1 Prinsip

- profesional;
- mudah dibaca pengguna cukup tua;
- mobile-first;
- Bahasa Indonesia sederhana;
- tombol dan target sentuh minimal 44px;
- font isi minimal 16px;
- kontras jelas;
- tidak banyak animasi;
- tidak menggunakan emoji;
- tidak menggunakan AI slop;
- tidak memakai neon, glow, glassmorphism acak, gradient berlebihan, decorative blobs, atau kartu berlebihan;
- hindari istilah terlalu kasual seperti `gas`, `kece`, atau `uji nyali` kecuali disetujui klien.

### 9.2 Label yang Mudah Dipahami

Gunakan:

- Login
- Beranda
- Pretest
- Materi Pembelajaran
- Modul Interaktif
- Video Materi
- E-poster
- Simulasi AI
- Posttest
- Hasil Evaluasi
- Data Pengguna
- Hasil Tes
- Ekspor Data
- Logout
- Lanjutkan
- Simpan dan Kirim
- Materi Belum Selesai
- Posttest Belum Tersedia

### 9.3 Navigasi Responden

Disarankan maksimal lima item utama:

1. Beranda
2. Pretest
3. Materi
4. Simulasi AI
5. Posttest & Hasil

Menu yang belum aktif tetap terlihat sebagai terkunci agar pengguna memahami urutan.

### 9.4 Navigasi Admin

1. Dashboard
2. Data Pengguna
3. Hasil Tes
4. Ekspor Data

---

## 10. Kondisi Error dan Edge Cases

Wajib ditangani:

- login Google dibatalkan;
- popup login diblokir;
- user login dengan akun Google berbeda;
- sesi expired;
- Firestore offline/gagal;
- double submit pretest/posttest;
- refresh saat tes sedang berjalan;
- tab ditutup di tengah tes;
- waktu posttest belum tiba;
- client clock dimanipulasi;
- Gemini quota habis;
- Gemini timeout;
- output Gemini tidak valid;
- input AI terlalu panjang;
- user memasukkan data kasus nyata;
- video embed gagal;
- e-poster belum tersedia;
- progress tidak lengkap;
- role admin tidak valid;
- pengguna mencoba membuka route terkunci langsung;
- pengguna memakai perangkat bersama dan lupa logout.

Route guard tidak cukup hanya di UI. Data write dan submission harus divalidasi di server/Security Rules.

---

## 11. Keputusan yang Masih Membutuhkan Konfirmasi

Jangan mengarang jawaban untuk poin berikut:

1. Nama final aplikasi.
2. Sasaran final pengguna: guru PAUD saja atau kelompok lain.
3. Jumlah pertanyaan pretest/posttest.
4. Naskah final soal dan kunci jawaban.
5. Pretest dan posttest sama atau berbeda.
6. Skor pretest ditampilkan atau tidak.
7. Jawaban salah/kunci jawaban ditampilkan atau tidak.
8. Apakah posttest memiliki batas waktu penutupan setelah dibuka.
9. Apakah admin boleh mengubah jadwal setelah pengguna melihat jadwal.
10. Apakah pengguna boleh membatalkan keputusan melewati Simulasi AI.
11. Apakah skor/feedback AI dipakai dalam penelitian.
12. Skenario dan rubrik AI final.
13. Aset e-poster final.
14. Kebijakan reset tes/progres.
15. Jumlah putaran revisi.

Gunakan konfigurasi atau placeholder pada area yang belum final.

---

## 12. Batas Scope Versi Hemat

Karena anggaran sekitar Rp1.000.000, prinsip implementasi:

- prioritaskan fitur inti;
- gunakan Firebase free tier;
- gunakan Vercel free tier jika sesuai;
- gunakan Gemini free tier dengan pembatasan;
- audit dan modifikasi proyek existing, bukan redesign/rebuild tanpa alasan;
- maksimal dua skenario AI;
- satu video;
- satu e-poster;
- satu set pretest dan satu set posttest;
- dashboard admin sederhana;
- ekspor CSV sederhana;
- tidak ada CMS lengkap;
- tidak ada aplikasi mobile native;
- tidak ada WhatsApp/SMS/email notification;
- tidak ada analisis statistik otomatis;
- tidak ada AI bebas/customer-service widget;
- biaya domain atau layanan berbayar di luar scope.

Jika scope bertambah, jangan menambahkannya diam-diam. Dokumentasikan sebagai change request.

---

## 13. Rencana Implementasi untuk Codex

### Phase 0 — Audit Existing Project

- inspect package.json;
- identify framework/version;
- inspect routing, components, styles, state, deployment config;
- map existing features against this document;
- preserve working behavior and visual conventions where relevant;
- produce gap analysis before major edits;
- do not rewrite whole project unless technically justified.

### Phase 1 — Foundation

- central app configuration for provisional name;
- Firebase setup;
- Google Authentication;
- auth/session provider;
- role guard;
- respondent and admin layouts;
- error boundary;
- loading and empty states.

### Phase 2 — Respondent Flow

- dashboard/progress home;
- state machine/route guards;
- pretest;
- material overview;
- module reader;
- video;
- e-poster placeholder/integration;
- simulation AI;
- waiting state;
- posttest;
- result page.

### Phase 3 — Admin

- admin role verification;
- dashboard summary;
- user list;
- result details;
- CSV export.

### Phase 4 — Security and Reliability

- Firestore Security Rules;
- trusted timestamps;
- prevent score/state tampering;
- API proxy for Gemini;
- input validation;
- rate limiting where practical;
- direct-route access tests;
- logout/shared-device UX.

### Phase 5 — QA

Validate at:

- 360px
- 390px
- 768px
- 1024px
- 1280px
- 1440px

Run:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Do not claim pass unless commands actually pass.

---

## 14. Acceptance Criteria

Project is acceptable when:

- Google login works;
- sessions persist;
- users cannot read other users' data;
- admin routes are protected;
- pretest must be completed before material;
- material requirements gate simulation;
- simulation completion gates waiting state if configured;
- posttest is locked until server-defined schedule;
- refresh/relogin restores correct stage;
- posttest can be submitted only once;
- result correctly displays pretest, posttest, and difference;
- material remains accessible after completion;
- admin can view users and results;
- admin can export CSV;
- Gemini key is not exposed;
- Gemini failure is handled clearly;
- video has fallback;
- e-poster placeholder does not break flow;
- no dead buttons;
- no horizontal overflow at 360px;
- no emoji in interface;
- no fabricated health claims, citations, or research settings;
- lint, typecheck, tests, and build pass.

---

## 15. Non-Goals

Out of scope unless explicitly approved:

- Heyzine integration;
- Word/PDF viewer as the whole application;
- multi-tenant SaaS;
- native Android/iOS app;
- public participant directory;
- password-based registration;
- participant codes/PIN;
- CMS builder;
- question bank editor;
- automatic SPSS analysis;
- certificate generator;
- chat AI floating widget;
- real-case consultation;
- diagnosis or medical decision support;
- storing child identities or real incident narratives.

---

## 16. Instruction Block for Codex

Use this document as the primary project context. Before editing:

1. Inspect the existing repository.
2. Report the current architecture and implementation gaps.
3. Preserve unrelated working code.
4. Prefer targeted, maintainable changes.
5. Do not silently change the agreed stack, flow, terminology, or scope.
6. Treat all items marked `belum diputuskan` as configurable placeholders, not facts.
7. Do not fabricate questions, health claims, citations, schedules, admin emails, API credentials, or final assets.
8. Keep secrets in server environment variables.
9. Validate all protected transitions on trusted data, not only UI state.
10. Implement professional, accessible, mobile-first UI without emoji or AI-generated visual clutter.
11. End every significant change with actual validation.
12. Report files changed, decisions made, tests run, unresolved placeholders, and documentation impact.

---

## 17. Current Documentation Status

Documentation sync: **partially clear**.

Clear:

- one web application;
- existing website is updated;
- HTML is a feature/interaction reference;
- Word is content source;
- login uses Google;
- two roles;
- sequential user flow;
- three material formats;
- AI simulation is a page, not floating CS chat;
- waiting period precedes posttest;
- results and admin data are required;
- material remains accessible after posttest.

Not clear:

- final title;
- final research rules;
- final assessment instrument;
- instrumen tes final;
- rubrik dan skenario AI final;
- pemakaian skor AI dalam penelitian;
- final e-poster;
- aturan penutupan/perubahan jadwal posttest.
