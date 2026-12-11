# Rencana UI/UX Modul Interaktif V3

## 1. Description

Rencana konversi antarmuka Ionic Vue ke gaya visual client yang lebih bold, dengan tetap mempertahankan design-thinking, mobile-first, dan arsitektur template. Arah visual berasal dari modul-interaktif-web/samples.html; alur dan state V3 dirujuk dari implementasi React. Audit menu dan usulan migrasi ada di audit adopsi gaya client. Implementasi frontend tersedia pada branch design/client-bold-v3; lihat v3-client-style-validation.md untuk keputusan final dan batas presentasi.

## 2. Important

- Kebutuhan produk dimiliki [konteks V3](../project-context/PROJECT_CONTEXT_MODUL_INTERAKTIF_V3.md), terutama Bagian 0 saat ada konflik internal.
- Pengguna memilih gaya client untuk branch terpisah agar desain asli template pada main tetap utuh.
- samples.html adalah referensi visual; React V3 adalah referensi alur. Keduanya tidak dipindahkan mentah.
- Terapkan `ui-ux-pro-max` dan `/Users/bsi-2-2200019/.codex/skills/design-thinking/SKILL.md` setiap merancang menu. Jangan mengganti stack, font, atau ikon berdasarkan rekomendasi generik skill.
- Asumsi kebutuhan belum diuji melalui wawancara atau usability testing responden.
- Runtime sekarang adalah mock browser. OAuth, sinkronisasi, waktu server, otorisasi produksi, dan Gemini nyata memerlukan integrasi terpisah; demo tidak boleh diklaim memenuhi hal tersebut.

## 3. Table of Contents

- Scope
- Goals
- Non Goals
- Dasar design thinking
- Sistem visual dan navigasi
- Rancangan setiap menu
- Tahapan implementasi
- Validasi
- Keputusan sebelum implementasi

## 4. Scope

Seluruh menu responden/admin yang diminta V3, interaksi, status tahap, serta pengujian frontend. Pembaruan guideline, spesifikasi, status dan changelog mengikuti perubahan yang benar-benar dilakukan.

## 5. Goals

- Menerapkan warna, tipografi, outline, bayangan, dan aksen dari referensi client lewat token dan komponen Ionic.
- Mempertahankan navigasi yang jelas, mobile-first, keterbacaan, dan state V3.
- Memberi responden alasan tahap terkunci, tindakan berikutnya, serta feedback penyimpanan yang jelas.
- Membantu admin memindai kesiapan peserta, mengatur jadwal, memeriksa hasil, dan mengekspor data.
- Menjaga halaman auth memakai komposisi opsi 2 dan satu CTA Google, tanpa mengarang brand final.

## 6. Non Goals

CMS materi/soal, role tambahan, sertifikat, notifikasi, klaim efektivitas belajar, instrumen penelitian final, serta perubahan kebijakan yang belum diputuskan. Tidak menambahkan UI library.

## 7. Dasar design thinking

### Empathize

Sumber: kebutuhan V3 mengenai keterbacaan bagi pengguna cukup berumur, urutan belajar, akun bersama, penyimpanan, dan tugas admin; screenshot implementasi pembanding; kode template.

Hipotesis yang perlu diuji: responden membutuhkan kepastian bahwa jawaban aman, penjelasan penguncian, dan cara kembali ke materi. Admin membutuhkan informasi kesiapan yang dapat dipindai tanpa membuka detail semua peserta. Ini bukan kutipan atau hasil wawancara.

### Define

- POV responden: pendidik yang menjalani rangkaian belajar perlu mengetahui posisi, tindakan berikutnya dan status pekerjaannya agar dapat melanjutkan dengan yakin saat kembali ke aplikasi.
- POV admin: peneliti perlu mengetahui peserta yang sudah memenuhi syarat dan hasilnya agar dapat menjadwalkan posttest tanpa menyalahi urutan penelitian.
- HMW: bagaimana membuat langkah berikutnya jelas tanpa membanjiri layar kecil?
- HMW: bagaimana menyampaikan jawaban belum tersimpan tanpa membuat pilihan terasa macet?
- HMW: bagaimana admin membedakan peserta belum siap, belum dijadwalkan, dan sudah dijadwalkan?

### Ideate dan pilihan rancangan

Pertimbangkan daftar tahap, kartu tahap, dan wizard tunggal. Usulan: daftar perjalanan ringkas plus satu tindakan utama pada Beranda, navigasi tahap tetap tersedia, mode fokus untuk tes. Ini mempertahankan orientasi dan akses ulang tanpa menampilkan semua instruksi sekaligus.

Untuk admin, pertimbangkan tabel padat dan daftar kartu. Usulan: tabel pada desktop; kartu berlabel pada mobile agar tidak perlu menggeser horizontal.

### Prototype, Test, Implement

Setiap menu wajib memiliki catatan: kebutuhan pengguna dan sumbernya, hipotesis kesulitan, alternatif singkat, keputusan interaksi, state kegagalan/pemulihan, serta tugas validasi. Pertanyaan prototype utama: dapatkah pengguna menemukan tindakan berikutnya dan membedakan tersimpan, tertunda, serta terkunci tanpa bantuan?

Pengujian otomatis memverifikasi perilaku aplikasi. Uji dengan pengguna nyata tetap terpisah dan tidak diklaim selesai melalui Playwright.

## 8. Sistem visual dan navigasi

- Acuan visual: latar krem, teks/border indigo, kartu putih, tipografi Fredoka/Nunito, outline dan shadow offset, serta aksen coral/teal/kuning/ungu dari client.
- Nilai akhir harus ditetapkan sebagai token pada src/theme/variables.css; jangan hardcode warna, radius, dan shadow per komponen. Nilai warna sumber masih perlu dicek kontrasnya.
- Pertahankan Ionicons, body/input minimal 16px, target sentuh minimal 44px, safe area, focus ring, dan reduced motion.
- Mulai 360px; pertahankan IonTabs di bawah 992px dan IonSplitPane pada desktop.
- Usulan tab responden mobile: Beranda, Tahapan, Materi, Hasil, Akun. Tahapan menghubungkan Pretest, Simulasi AI, dan Posttest; Materi menampilkan Modul Interaktif, Video, dan E-poster. Sidebar desktop menampilkan semua menu secara eksplisit.
- Admin: Dashboard, Data Pengguna, Hasil Tes, Ekspor Data. Tabel desktop beralih menjadi kartu/list pada ponsel.
- Setiap tahap terkunci memiliki alasan dan tautan ke prasyarat. Satu aksi utama per layar; informasi tidak hanya dibedakan melalui warna atau animasi.
- Login memakai komposisi Editorial welcome opsi 2. Warna CTA perlu diselaraskan dengan referensi client setelah keputusan atas warna hijau template.

## 9. Rancangan setiap menu

Matriks kebutuhan, rute usulan, tampilan, dan state seluruh menu responden/admin tercatat di [audit adopsi gaya client](v3-client-style-adoption-audit.md). Setiap menu yang didesain wajib memuat kebutuhan dan sumber, hipotesis, alternatif, keputusan interaksi, recovery state, serta tugas validasi.

## 10. Tahapan implementasi

1. Fondasi visual: token tema, font, komponen dasar, shell, navigasi dan login opsi 2.
2. Menu responden: Beranda, Tahapan, Pretest, Materi, Modul, Video, E-poster, Simulasi AI, Posttest, Hasil, Akun.
3. Menu admin: Dashboard, Data Pengguna, Hasil Tes, Ekspor Data.
4. Validasi: lint, unit, E2E, build, viewport ponsel/desktop, keyboard, reduced motion, kontras, error/empty states, deep link dan back navigation.

Urutan ini rencana, bukan persetujuan otomatis untuk mengubah kode. Tidak ada backend baru pada lingkup konversi visual ini; OAuth nyata dan data produksi memerlukan keputusan terpisah.

## 11. Validasi

- Perilaku: dua jalur AI ikut/lewati, prasyarat media, menunggu jadwal, posttest sekali, materi tetap tersedia.
- Recovery: draft dipulihkan, kegagalan penyimpanan tidak menampilkan sukses palsu, retry, akun berganti, route terkunci.
- Browser: 360/390/768/1280px, ponsel landscape, keyboard, reduced motion, teks diperbesar, footer tidak menutup isi, tanpa overflow horizontal.
- Quality gate: npm run lint, npm run test:unit, npm run test:e2e, npm run build.
- Tugas usability untuk peserta: lanjutkan sesi terputus, cari alasan terkunci, lewati AI, temukan jadwal; admin: cari peserta siap dan jadwalkan. Belum dijalankan dengan pengguna nyata.

## 12. Keputusan implementasi

Pengguna menyetujui lima tab, CTA indigo client, fokus mode terang, dan login dummy dengan email admin@gmail.com. Nama/ikon brand final belum ditentukan. Runtime V3 dan batas presentasinya dimiliki [laporan konversi](v3-client-style-validation.md). Menu Konten lama dipertahankan melalui route tanpa menjadi menu utama V3. Backend, OAuth nyata, AI nyata, dan data penelitian tetap di luar lingkup.

## 13. Cara meninjau prototype dan rute

- Prototype HTML terdahulu tetap tersedia di /mockup/index.html; ia bukan target aplikasi Ionic.
- Pembanding login tersedia di /mockup/login-options.html dan komposisi Editorial welcome di /mockup/login-option-2.html.
- Rute Ionic V3 sudah aktif; lihat tabel route pada laporan konversi.
- Halaman auth tidak boleh menampilkan label preview/test/demo atau status internal.

Hasil pemeriksaan teknis prototype lama: validasi mockup V3 (v3-mockup-validation.md).
