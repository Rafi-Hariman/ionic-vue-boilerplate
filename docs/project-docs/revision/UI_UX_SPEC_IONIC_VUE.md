# UI/UX SPECIFICATION V1 — Modul Interaktif Ionic Vue

> **Dokumen pendamping** `PROJECT_CONTEXT_IONIC_VUE_V4.md`. Fokus khusus pada desain, navigasi, pengalaman responden, dashboard admin, flipbook, mobile-first, dan validasi visual. Dokumen ini **tidak mengganti aturan bisnis V4**.
>
> **Status:** arah UX utama sudah disepakati dalam percakapan; detail token visual, aset, dan hasil implementasi tetap harus diverifikasi terhadap prototype HTML asli dan repository Ionic Vue. Jangan menganggap screenshot sebagai spesifikasi pixel-perfect yang lengkap.

## 1. Design thesis

**Satu aplikasi, satu identitas visual, dua mode ekspresi, tiga konteks aktivitas.**

- **Responden:** *guided learning journey*, visual bold dan ekspresif mengikuti prototype HTML klien. Navigasi berorientasi tahap, bukan dashboard aplikasi.
- **Aktivitas fokus:** pretest, posttest, flipbook, video, poster, dan simulasi memakai layout khusus dengan distraksi minimal.
- **Admin:** dashboard **clean, task-first**, menonjolkan statistik, daftar responden, pengaturan jadwal, dan hasil.
- Dashboard admin mengikuti struktur referensi LMS DropX yang tersedia di repository, dengan statistik dan visualisasi yang dihitung dari data TAMARA.

**Jangan menyamakan design-system consistency dengan keharusan semua halaman memakai layout yang sama.** Konsistensi berada pada warna, font, ikon, tombol, status, spacing, dan perilaku. Komposisi menyesuaikan tugas.

### Mengapa arah ini dipilih

1. Klien secara eksplisit lebih menyukai desain **ungu bold** dari prototype HTML dibandingkan dashboard minimalis.
2. Screenshot prototype memperlihatkan pengalaman belajar yang mudah dipahami: perjalanan bernomor, satu soal per layar, pilihan media bergambar, buku sebagai objek visual utama.
3. Percobaan memaksakan gaya bold pada dashboard admin menghasilkan hero/ilustrasi yang mendahului data penting dan mengurangi efisiensi.
4. Percobaan bottom navigation global di mobile responden terasa tidak menyatu dan bertabrakan dengan sifat alur sekuensial.
5. Percobaan migrasi ulang flipbook ke framework dilaporkan menurunkan fidelitas animasi dan visual; iframe prototype telah diuji komunikasi scroll/data dan dilaporkan lancar.

**Kesimpulan desain yang disepakati:** bold untuk pengalaman responden, clean untuk admin, dan navigasi kontekstual untuk aktivitas fokus. Bukan membuat semua halaman admin ungu bold.

## 2. Hierarki referensi visual

| Referensi | Dipakai untuk | Jangan disalin |
|---|---|---|
| `Penjaga Senyum_ Pelatihan Guru Melindungi Si Kecil.html` | Identitas responden, tahapan, quiz, kartu media, flipbook, video, hasil, animasi | Auth/storage/API prototype, konten kasual yang belum disetujui, fixed desktop layout ke mobile |
| Screenshot prototype: sampul buku ungu | Sampul, ring binder, hard shadow, maskot, nomor halaman, CTA membuka buku | Nama final `Penjaga Senyum`, teks kampanye yang belum disetujui |
| Screenshot prototype: tiga kartu Buku Ajaib/Video Seru/Poster Kece | Pilihan media bergambar dan hierarki CTA | Label terlalu kasual jika klien menginginkan formal |
| Screenshot prototype: pretest satu soal | Progress, satu keputusan per layar, tombol besar, minim distraksi | Soal/kunci dummy prototype sebagai instrumen penelitian |
| Screenshot prototype: video | Player besar, tombol kembali, fallback tab baru, konfirmasi selesai | Timer 20 detik sebagai bukti menonton sampai akhir |
| Screenshot desain clean “Sehat Bersama” | Struktur admin, sidebar desktop, statistik, tabel, mobile navigation | Isi template, nama aplikasi, fitur yang tidak ada di scope |
| Dashboard LMS DropX di repository | Hierarki kartu statistik, panel grafik, proporsi dan pengelompokan konten admin | Data kursus, revenue, rating, dan label LMS yang tidak dimiliki TAMARA |
| PDF implementasi sebelumnya `pdf24_converted.pdf` | Bukti alur yang sudah pernah dibuat dan area yang perlu diperbaiki | Tampilan reader statis sebagai standar akhir, copy placeholder sebagai konten final |

### Prinsip fidelity

**Untuk responden, prototype adalah implementation reference, bukan sekadar moodboard.** Saat migrasi, jangan meminta agent “buat mirip” dari ingatan. Pertahankan elemen konkret, ambil screenshot baseline, lalu bandingkan hasil pada viewport dan state yang sama.

## 3. Visual identity & design tokens

### 3.1 Arah visual responden

- Kanvas **krem hangat**.
- **Ungu bold** sebagai identitas buku dan aksen utama.
- **Navy gelap** untuk teks, outline, dan bayangan offset.
- **Kuning** untuk CTA dan label aksen.
- **Korall/merah** dan warna pendukung untuk ilustrasi/status secara selektif.
- Font display **rounded dan tebal** seperti prototype, tetapi body text panjang harus lebih netral dan mudah dibaca.
- Outline tegas, bayangan keras yang bergeser, bentuk buku dengan ring binder, ilustrasi edukatif yang konsisten.
- Tidak perlu gradient, glow, glassmorphism, dekorasi blob acak, atau emoji.

**Jangan mengarang nilai HEX, font family, border width, offset shadow, atau animasi final dari screenshot.** Ekstrak nilai aktual dari CSS dan aset prototype saat audit. Simpan di design tokens terpusat.

Contoh nama token (bukan nilai final):

```css
:root {
  --color-canvas: /* extract from prototype */;
  --color-purple: /* extract from prototype */;
  --color-navy: /* extract from prototype */;
  --color-yellow: /* extract from prototype */;
  --color-surface: /* extract from prototype */;
  --color-text: /* extract from prototype */;
  --color-border: /* extract from prototype */;
  --font-display: /* actual prototype font */;
  --font-body: /* readable body font */;
  --shadow-offset: /* actual prototype shadow */;
}
```

### 3.2 Arah visual admin

- Background putih/abu-abu sangat terang.
- Navigasi/sidebar sederhana, active state jelas.
- Typography, ikon, dan warna identitas tetap berasal dari sistem bersama, **tetapi dekorasi jauh lebih sedikit**.
- Kartu statistik ringkas, tabel terbaca, filter/pencarian, aksi jadwal.
- Tidak menggunakan headline marketing, hero ilustratif besar, maskot dominan, kartu miring, atau hard shadow pada setiap panel.
- Dashboard harus mengutamakan **scanability**: apa yang terjadi, siapa yang perlu ditindaklanjuti, dan tindakan berikutnya.

### 3.3 Aturan bersama

- Bahasa Indonesia mudah dipahami orang dewasa, termasuk pengguna yang cukup tua.
- Teks isi utama minimal sekitar 16px; metadata tidak boleh terlalu kecil.
- Touch target minimal 44×44 CSS px.
- Kontras teks dan fokus keyboard terlihat jelas.
- Status tidak hanya dibedakan oleh warna; gunakan teks `Aktif`, `Terkunci`, `Selesai`, `Menunggu jadwal`.
- Spacing, radius, dan komponen dasar konsisten; hindari card untuk semua hal.
- `prefers-reduced-motion` harus dihormati.
- Jangan pakai emoji untuk ikon. Gunakan ikon konsisten dari library existing bila ada.
- Copy tidak menggunakan slang seperti `gas`, `kece`, `uji nyali` sebagai label final kecuali klien menyetujuinya. Nama menu yang disepakati: `Login`, `Beranda`, `Pretest`, `Materi Pembelajaran`, `Modul Interaktif`, `Video Materi`, `E-poster`, `Simulasi AI`, `Posttest`, `Hasil Evaluasi`.

## 4. Information architecture & navigasi

### 4.1 Responden: guided journey, tanpa bottom bar global

```mermaid
flowchart TD
  L[Login] --> H[Beranda: Perjalanan Belajar]
  H --> P[Pretest]
  P --> M[Materi Pembelajaran]
  M --> B[Modul Interaktif]
  M --> V[Video Materi]
  M --> E[E-poster]
  B --> C{Tiga media selesai?}
  V --> C
  E --> C
  C -- Ya --> A{Simulasi AI?}
  A -- Ikuti --> AI[Simulasi AI]
  A -- Lewati --> W[Menunggu jadwal admin]
  AI --> W
  W --> PT[Posttest sesuai jadwal]
  PT --> R[Hasil Evaluasi]
  R --> M
```

**Navigasi yang terlihat:**

- Beranda: daftar tahapan + **satu CTA utama** `Lanjutkan`.
- Halaman aktivitas: header kecil, tombol `Kembali`, judul aktivitas, progress relevan.
- Pretest/posttest: tidak ada menu lain yang bersaing dengan pertanyaan.
- Flipbook: tombol `Sebelumnya`, `Berikutnya`, `Daftar isi`, nomor halaman, `Kembali ke materi`.
- Materi: tiga pilihan media dengan thumbnail dan status selesai.
- Menunggu posttest: status dan tanggal jelas, tombol `Baca materi kembali`.
- Hasil: tombol `Buka materi` dan `Kembali ke beranda`.

**Jangan** membuat lima bottom tabs (`Beranda`, `Tahapan`, `Materi`, `Hasil`, `Akun`) untuk responden. Tahapan adalah isi Beranda; hasil belum relevan sebelum posttest; akun cukup pada menu header atau aksi Logout.

### 4.2 Admin: navigasi operasional

- Desktop menggunakan sidebar dengan dua menu, `Dashboard` dan `Hasil`. Ekspor XLSX tersedia sebagai aksi pada halaman Hasil. Aksi Keluar tetap di bagian bawah sidebar.
- Header admin bersama menampilkan breadcrumb menuju Dashboard, nama halaman aktif, dan identitas akun. Pada layar mobile, header juga menyediakan aksi Keluar.
- Halaman admin hanya menampilkan judul dan aksi yang relevan untuk halaman tersebut. Jangan mengulang identitas akun, label ruang admin, deskripsi generik, atau tombol Keluar di setiap halaman.
- Dashboard memulai konten dengan statistik dan tindakan prioritas; header ringkas menjaga ruang vertikal untuk data.
- Breadcrumb dan kontrol akun harus muat tanpa scroll horizontal pada lebar 360px.
- Mobile menggunakan navigasi ringkas yang tidak menutupi tabel/aksi. Tabel responsif dapat memakai stacked rows/detail view, bukan mengecilkan semua kolom menjadi tidak terbaca.

## 5. Spesifikasi per layar responden

### 5.1 Login

**Tujuan:** pengguna masuk melalui Google dan memahami mengapa login diperlukan.

- Identitas visual bold boleh muncul di landing/login, tetapi tombol `Login` harus menjadi CTA yang paling mudah ditemukan.
- Tidak ada form email/password, PIN, atau kode responden.
- Penjelasan singkat bahwa nama/email dipakai untuk menyimpan progres, jadwal, dan hasil.
- Hindari headline bahasa Inggris yang mendominasi instruksi.
- State: belum login, menghubungkan, batal, gagal, berhasil.
- Pada perangkat bersama, tombol Logout mudah ditemukan setelah login.

### 5.2 Beranda / Perjalanan Belajar

**Tujuan:** pengguna langsung tahu posisi dan langkah berikutnya.

- Visual prototype: tahapan bernomor, status terkunci/selesai, ilustrasi/identitas yang relevan.
- Satu CTA utama: `Mulai Pretest`, `Lanjutkan Materi`, `Buka Simulasi`, `Lihat Jadwal Posttest`, `Mulai Posttest`, atau `Lihat Hasil`, sesuai state.
- Jangan menumpuk banyak headline besar, slogan, dan kartu yang bersaing.
- Jangan mengubah Beranda menjadi dashboard statistik generik.
- Jika tahap terkunci, jelaskan **mengapa** dan apa yang harus dilakukan.
- Setelah posttest, materi tetap dapat dibuka.

### 5.3 Pretest & Posttest

**Tujuan:** satu pertanyaan, satu keputusan per layar.

- Progress bar dan `Soal X dari Y`.
- Pertanyaan besar dan mudah dibaca; opsi jawaban berupa target klik/tap yang jelas.
- Tombol sebelumnya/berikutnya sesuai aturan instrumen.
- Jawaban terpilih jelas melalui border/background + teks, bukan warna saja.
- Konfirmasi sebelum pengiriman final.
- Autosave draft boleh ada, tetapi jangan menampilkan `Tersimpan` sebelum server mengonfirmasi.
- Tidak ada sidebar/bottom bar global, hero dekoratif, atau distraksi.
- Soal dummy harus diberi label **development-only** dan tidak boleh dipakai untuk pengumpulan data nyata.
- Skor pretest dan kunci jawaban tidak ditampilkan sampai keputusan pembimbing jelas.

### 5.4 Pilihan Materi

**Tujuan:** membedakan jenis media dengan cepat.

- Tiga kartu media utama: **Modul Interaktif**, **Video Materi**, **E-poster**.
- Masing-masing memiliki ilustrasi/thumbnail relevan, deskripsi satu kalimat, status, dan tombol `Buka`.
- Prototype menunjukkan tiga kartu sejajar di desktop; mobile satu kolom atau layout yang tetap nyaman disentuh.
- Simulasi AI ditampilkan sebagai aktivitas **opsional terpisah**, bukan media wajib keempat.
- Tidak memakai daftar teks polos yang terlihat seperti menu pengaturan.
- Setelah semua media wajib selesai, tampilkan pilihan `Ikuti Simulasi AI` / `Lewati` dengan konsekuensi jelas.

### 5.5 Modul Interaktif / Flipbook

**Tujuan:** mempertahankan pengalaman buku asli yang disukai klien.

**Desktop reference:** sampul ungu besar, maskot, ring binder kiri, outline navy, offset shadow, tombol `Buka bukunya`, navigasi `Sebelumnya`/`Berikutnya`, `Daftar isi`, indikator `1/17` pada contoh prototype. **Jumlah halaman final mengikuti konten, jangan hardcode 17.**

**Iframe strategy:**

- Gunakan HTML/CSS/JS asli prototype dalam iframe terisolasi sebagai kandidat utama.
- Parent Ionic Vue mengendalikan auth, route, progres, konfirmasi selesai, dan backend.
- Iframe mengendalikan animasi buku, navigasi halaman, daftar isi, ilustrasi, dan render.
- `postMessage` hanya untuk event terbatas; validasi origin, source, schema, dan urutan event.
- Jangan memasukkan token Firebase, API key, email, atau data penelitian ke iframe.
- `LAST_PAGE_REACHED` hanya sinyal UI, **bukan bukti kuat** pengguna benar-benar membaca.
- Setelah akhir, tampilkan konfirmasi selesai; server menyimpan status sesuai aturan.

**Mobile:**

- Jangan mengecilkan spread desktop sampai teks tidak terbaca.
- Satu halaman per tampilan, kontrol mudah disentuh, tanpa horizontal overflow.
- Jika perlu, adaptasi CSS/layout internal iframe khusus breakpoint mobile sambil menjaga visual identity.
- Uji scroll parent/iframe, swipe, orientation, back, reload, fullscreen, reduced motion, dan restore halaman.
- Jika iframe tidak memenuhi kriteria mobile, dokumentasikan gap sebelum meminta port native Vue.

### 5.6 Video Materi

- Player besar dan jelas; judul dan tombol kembali.
- Tombol `Buka di tab baru` jika embed gagal.
- Setelah video mencapai akhir **jika event dapat diverifikasi**, tampilkan `Tandai selesai` dan dialog konfirmasi.
- **Jangan** menyalin timer 20 detik prototype sebagai bukti video selesai.
- Jika player Google Drive tidak menyediakan event akhir yang dapat dipercaya, tampilkan batasan dan minta keputusan metode penyelesaian; jangan klaim otomatis terlacak.

### 5.7 E-poster

- Poster terlihat utuh dan terbaca; dukung zoom/fullscreen atau buka di tab baru.
- Tombol selesai setelah akhir tampilan + konfirmasi sesuai aturan.
- Aset final belum diterima; placeholder jelas dan tidak menandai selesai otomatis.

### 5.8 Simulasi AI opsional

- Halaman tersendiri, bukan floating CS chat.
- Dua pilihan jelas: `Ikuti simulasi` atau `Lewati simulasi`.
- Jika melewati: dialog konfirmasi, status `Dilewati`, lanjut menunggu jadwal admin.
- Jika mengikuti: konteks skenario fiktif, percakapan, indikator giliran, feedback terstruktur (`Kekuatan`, `Hal yang dapat diperbaiki`), transkrip yang tersimpan.
- Peringatan jangan memasukkan kasus nyata/identitas anak.
- State: siap, berlangsung, memproses, selesai, API gagal, kuota habis, retry.
- Jika AI gagal, jangan diam-diam mengganti intervensi dengan simulasi non-AI tanpa persetujuan pembimbing.

### 5.9 Menunggu jadwal posttest

- Bila admin belum mengatur: `Jadwal posttest belum ditentukan`.
- Bila sudah: tanggal dan jam **WIB** yang jelas.
- Posttest tetap terkunci sampai waktu server tiba.
- Materi dapat diakses ulang selama menunggu.
- Jangan membuat countdown dramatis yang menjadi distraksi.

### 5.10 Hasil Evaluasi

- Visual tetap berkarakter, tetapi angka dan label menjadi fokus.
- Skor Pretest, Skor Posttest, `Perubahan Skor`, jumlah jawaban benar.
- Perubahan 0 = `Tidak mengalami perubahan`, bukan `Lonjakan`.
- Jika ada topik untuk dipelajari kembali, tampilkan tanpa membocorkan kunci jawaban yang belum disetujui.
- CTA `Buka Materi` dan `Kembali ke Beranda`.
- Hasil pengguna lain tidak boleh terlihat.

## 6. Spesifikasi per layar admin

### 6.1 Dashboard

- Adaptasi struktur dashboard LMS DropX yang tersedia di repository untuk konteks TAMARA, tanpa menyalin data atau label LMS contoh.
- Gunakan metrik peserta aktual dari backend. Tampilkan ringkasan penyelesaian pre-test, materi, keputusan simulasi, dan post-test, disertai visual progres tahap dan distribusi status.
- Hindari angka kursus, revenue, rating, atau tren rekaan. Saat dataset kosong, tampilkan state kosong yang jelas.
- Pertahankan dashboard yang ringkas dan berorientasi data, tanpa hero promosi atau ilustrasi yang menggeser informasi utama.

### 6.2 Hasil

- Halaman Hasil memuat daftar peserta, pencarian, filter status, skor pre/post, jadwal, dan aksi detail atau pengaturan jadwal.
- Nomor urut berlanjut antarhalaman. Tabel menampilkan 10 peserta per halaman secara default, dengan pilihan 25 atau 50. Mengubah pencarian, filter, atau jumlah baris mengembalikan daftar ke halaman pertama. Ekspor tetap mencakup seluruh peserta.
- Ikon pensil membuka pengaturan jadwal. Ikon mata membuka detail saat jadwal terkunci. Identitas dan jadwal tampil di atas bagian yang dapat dibuka untuk meninjau tes, perubahan skor, progres, dan transkrip yang tersedia.
- Tombol Tutup dan Simpan atau Perbarui tetap di bawah saat isi digulir. Setelah konfirmasi dan penyimpanan berhasil, modal menutup otomatis dan notifikasi muncul. Jika gagal, modal tetap terbuka dengan pesan di dekat isian.
- Tombol `Ekspor XLSX` berada di halaman ini. Tidak ada menu Ekspor Data terpisah.
- Admin dapat mengatur atau mengubah jadwal peserta yang memenuhi syarat. Jadwal tidak dapat diubah setelah peserta mulai atau menyelesaikan post-test.
- Dialog tanggal/jam menampilkan zona `WIB (Asia/Jakarta)`, validasi, konfirmasi, serta state berhasil/gagal.
- Penyelesaian dan perubahan skor pre/post ditampilkan sesuai data dan versi instrumen yang tersedia. Skor pengetahuan dan sikap tetap terpisah.
- Mobile menampilkan data sebagai baris kartu yang terbaca dan tidak memaksa seluruh kolom tabel desktop tampil sempit.
- Ekspor XLSX memuat data yang tersedia dari backend, termasuk versi instrumen, status skor, jawaban, jadwal, progres, serta waktu dan sumber waktu bila tersedia. Transkrip simulasi tidak dimasukkan.

## 7. Responsive behavior dan Ionic Vue

**Framework existing: Ionic Vue.** Audit `package.json`, Ionic components, Vue Router, global styles, dan breakpoint existing sebelum mengubah UI. Jangan migrasi ke React/Next.js.

| Ukuran uji | Fokus |
|---|---|
| 360px | layar kecil, tombol, teks, safe-area, tidak overflow |
| 390px | ponsel umum, satu halaman buku, navigasi konteks |
| 768px | tablet portrait, kartu media dan flipbook |
| 1024px | tablet landscape / desktop kecil |
| 1280px | desktop dashboard dan buku |
| 1440px | desktop besar, proporsi dan whitespace |

- Gunakan layout responsif yang sesuai Ionic Vue, bukan sekadar mengecilkan ukuran desktop.
- Jangan mengaktifkan bottom tabs global untuk responden hanya karena Ionic menyediakan komponen tabs.
- Pertimbangkan `ion-content`, safe-area, keyboard mobile, back navigation, dan scroll restoration sesuai struktur existing.
- Hindari dua scroll container bersaing (parent Ionic dan iframe) tanpa pengujian.
- Untuk modal/konfirmasi, gunakan komponen dialog yang konsisten dan aksesibel.
- Pastikan `Logout` mudah ditemukan, terutama pada perangkat bersama.

## 8. Visual regression dan acceptance gates

### 8.1 Baseline prototype

Ambil screenshot asli dan implementasi pada viewport yang sama untuk:

1. Beranda perjalanan belajar.
2. Pretest awal, jawaban terpilih, konfirmasi final.
3. Menu tiga media.
4. Sampul flipbook tertutup.
5. Buku terbuka / halaman tengah.
6. Animasi membalik halaman (rekam video pendek, tidak cukup screenshot statis).
7. Daftar isi dan navigasi halaman.
8. Halaman akhir dan konfirmasi selesai.
9. Video dan fallback.
10. Simulasi AI percakapan dan feedback.
11. Hasil Evaluasi.
12. Admin dashboard clean dan tabel jadwal.

Bandingkan **warna, font, DOM composition, border, shadow, ukuran, posisi, animasi, interaksi**, bukan hanya “terlihat mirip”.

### 8.2 Acceptance UX responden

- Pengguna tahu langkah berikutnya dari Beranda tanpa membuka banyak menu.
- Tidak ada bottom nav global.
- Semua tahap terkunci memiliki alasan jelas.
- Pretest/posttest fokus satu soal.
- Tiga media mudah dibedakan secara visual.
- Flipbook desktop mempertahankan karakter prototype dan mobile tetap terbaca.
- Simulasi AI jelas opsional.
- Status menunggu jadwal tidak membingungkan.
- Materi dapat diakses kembali setelah selesai.
- Tidak ada konten tertutup fixed navigation atau horizontal overflow.

### 8.3 Acceptance UX admin

- Statistik dan tindakan utama terlihat sebelum dekorasi.
- Jadwal dapat ditetapkan tanpa mencari menu tersembunyi.
- Tabel/filter mudah dipindai di desktop dan mobile.
- Tidak ada hero promosi.
- Role dan data aman sesuai konteks proyek.

### 8.4 Accessibility & copy QA

- Keyboard focus, semantic labels, status ARIA, dialog focus management.
- Kontras, zoom 200%, reduced motion, tap target.
- Bahasa Indonesia konsisten, tanpa emoji, jargon, slang yang tidak disetujui.
- Ilustrasi dekoratif tidak menggantikan informasi penting.
- Konten sensitif memakai visual edukatif non-eksplisit dan tidak mengklaim diagnosis.

## 9. Change-control dan larangan untuk Codex

1. **Jangan redesign seluruh proyek.** Audit implementasi dan ubah lapisan presentasi yang memang bermasalah.
2. **Jangan mengganti framework.** Tetap Ionic Vue.
3. **Jangan mengganti flipbook dengan library baru tanpa bukti kegagalan iframe dan persetujuan.**
4. **Jangan rewrite CSS prototype menjadi Tailwind secara otomatis.** Pertahankan CSS/animasi asli jika diperlukan untuk fidelity.
5. **Jangan mengubah business logic Firebase/Vercel saat tugasnya visual**, kecuali ada bug yang terbukti dan disetujui.
6. **Jangan memaksakan gaya bold ke admin atau clean dashboard ke responden.**
7. **Jangan menambah bottom navigation global responden.**
8. **Jangan mengarang font, HEX, animasi, ilustrasi, soal, materi, atau kunci jawaban.** Audit sumber asli.
9. **Jangan menghapus fitur karena sulit diadaptasi mobile.** Catat kendala, berikan alternatif, minta keputusan.
10. **Jangan klaim visual fidelity berhasil tanpa screenshot/video comparison.**
11. Lakukan perubahan bertahap per layar dan validasi regresi.
12. Jangan mengubah teks materi kesehatan tanpa persetujuan klien/pembimbing.

## 10. Tahapan kerja UI/UX untuk Codex

### Phase A — Audit tanpa modifikasi

- Baca `PROJECT_CONTEXT_IONIC_VUE_V4.md` dan dokumen ini.
- Audit repo Ionic Vue, styles, route layouts, komponen existing, aset, prototype HTML, dan iframe experiment.
- Buat inventaris komponen yang dapat dipertahankan.
- Petakan selisih desain per layar dan prioritasnya.
- Ambil baseline screenshot prototype dan existing.

### Phase B — Design tokens & shell

- Ekstrak token asli prototype, jangan mengarang.
- Tentukan komponen bersama yang relevan (button, status, dialog, typography).
- Pisahkan `RespondentLayout` (guided) dan `AdminLayout` (clean) tanpa mengganti router/architecture secara luas.

### Phase C — Responden fidelity

- Prioritaskan Beranda, Pretest, Menu Materi, Flipbook, Video, Simulasi, Posttest, Hasil.
- Pertahankan behavior existing dan validasi visual per layar.
- Khusus flipbook, uji iframe desktop dahulu, lalu mobile.

### Phase D — Admin clean

- Kembalikan dashboard admin ke hierarki operasional.
- Perbaiki tabel, filter, jadwal, dan mobile tanpa elemen promosi.

### Phase E — QA

- Uji viewport dan interaksi nyata.
- Jalankan lint/typecheck/test/build sesuai scripts repo.
- Laporkan screenshot before/after, perubahan file, regressions, keterbatasan, dan keputusan yang masih terbuka.

## 11. Keputusan yang belum final

- Nama aplikasi dan identitas institusi yang diizinkan.
- Nilai token CSS persis dari prototype (harus diekstrak, bukan ditebak).
- Aset/ilustrasi yang boleh dipakai ulang dan hak penggunaan.
- Detail layout flipbook mobile yang paling usable.
- Apakah iframe telah lulus uji mobile, lifecycle, dan completion pada repo saat ini.
- Konten e-poster final dan instrumen tes final.
- Kebijakan tampilan skor pretest, soal salah, dan kunci jawaban.
- Kriteria akhir video jika pemutar eksternal tidak menyediakan event playback.

## 12. Prompt pembuka untuk agent

```text
Read PROJECT_CONTEXT_IONIC_VUE_V4.md and UI_UX_SPEC_IONIC_VUE_V1.md fully.

This task is UI/UX audit and fidelity planning for an EXISTING Ionic Vue app.
Do not edit code yet.

The respondent experience must follow the client's original HTML prototype:
bold cream/purple/navy/yellow identity, guided learning journey, contextual
navigation, focused learning activities, and no global bottom navigation.

The admin experience must be clean and operational: sidebar, statistics,
tables, filters, posttest scheduling, and export. Do not copy the respondent
hero/maskot-heavy layout into admin.

Treat the original HTML flipbook as the fidelity baseline. Inspect the current
iframe experiment first; do not rewrite the book into Vue or change animation
libraries without a documented reason and approval.

Inspect the repository, actual assets, styles, and rendered screens. Report:
1. Verified stack and relevant files.
2. Baseline screenshot inventory.
3. Per-screen UI/UX gap against the chosen references.
4. Flipbook iframe fidelity and mobile risks.
5. Minimal-change implementation plan and files to modify.
6. Tests/screenshots required to validate success.
7. Unresolved decisions requiring approval.

Preserve working business logic and existing project conventions.
Wait for approval before implementing significant changes.
```

---

**Documentation sync:** Dokumen ini adalah **UI/UX companion** untuk Project Context V4, bukan pengganti. Jika ada pertentangan business logic, gunakan V4. Jika ada perubahan desain yang memengaruhi flow/fitur, minta persetujuan sebelum mengubahnya.
