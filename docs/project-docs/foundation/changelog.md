# Changelog

## 1. Description

Catatan perubahan historis yang diketahui dari versi paket, commit Git, dan dokumentasi repository.

## 2. Important

Belum ada Git tag atau release formal. Entri di bawah adalah rekonstruksi dari repository, bukan daftar release yang telah dipublikasikan.

## 3. Table of Contents

- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Unreleased](#7-unreleased)
- [8. Success Metrics](#8-success-metrics)
- [9. Related Documents](#9-related-documents)
- [10. Open Questions](#10-open-questions)

## 4. Scope

Mencatat perubahan tingkat repository yang dapat ditelusuri dari Git atau artefak proyek.

## 5. Goals

- Menyediakan jejak perubahan yang ringkas.
- Membedakan pekerjaan yang diketahui dari release resmi.

## 6. Non Goals

- Menggantikan commit history.
- Mengklaim release production tanpa tag atau bukti deployment.

## 7. Unreleased

### 13 Desember 2026 — tabel hasil admin dan ekspor XLSX

- Menata konsistensi tipografi dan proporsi kolom pada tabel hasil, dengan kartu peserta yang tetap digunakan pada layar kecil.
- Mengganti ekspor CSV dengan workbook XLSX berisi lembar rekap peserta dan jawaban evaluasi, metadata tanggal WIB, header, filter, lebar kolom, serta gaya spreadsheet. Memuat data progres, waktu, skor dan jawaban yang tersedia tanpa transkrip simulasi.
- Tidak menjalankan tes, build, lint, server, atau browser sesuai instruksi pengguna. Validasi manual masih menunggu.

### 13 Desember 2026 — Dashboard admin TAMARA

- Mengadaptasi dashboard LMS DropX menjadi dashboard TAMARA berbasis progres peserta dan menyederhanakan navigasi admin menjadi Dashboard dan Hasil. Fitur Hasil mencakup pencarian/filter, detail, jadwal post-test WIB, dan ekspor CSV.
- Memperbaiki grid batang progres dan menyelaraskan modal detail peserta dengan tema admin. Pratinjau demo desktop/mobile, ekspor, dan alur konfirmasi jadwal diperiksa melalui browser.
- 96 unit test, build/typecheck, lint terarah, format file Vue/config terkait, dan git diff --check lulus. Runtime Firebase live belum divalidasi; build tetap memberi peringatan Vite config dan chunk besar. Lihat [laporan integrasi](../revision/FIREBASE-INTEGRATION.md#pembaruan-ui-admin--13-desember-2026).

### 13 Desember 2026 — pemeriksaan integrasi

- Sesi Firebase memantau perubahan akun dan menolak respons profil akun sebelumnya; state pengguna dibersihkan saat identitas berubah.
- Pemeriksaan handler mencakup perjalanan pretest hingga posttest untuk simulasi selesai/lewati, pagination admin dan pencabutan hak akses.
- Memperbaiki container Ionic tabs yang menutupi tombol Keluar admin pada mobile. Sebanyak 60 unit test dan satu perjalanan browser demo peserta/admin hingga ekspor CSV lulus; build, typecheck dan lint file perubahan lulus. Aktivasi cloud belum dilakukan; lihat [laporan integrasi](../revision/FIREBASE-INTEGRATION.md).

### 13 Desember 2026 — Service Firebase dan Vercel reusable

- Menambahkan HTTP client GET/POST/PUT/DELETE dengan token otomatis, timeout/cancellation, snapshot payload, pemeriksaan pergantian sesi dan error terstruktur. Service cloud dipisah untuk profil, evaluasi, progres/media, simulasi, peserta dan jadwal.
- Vercel Function mendukung resource GET/POST/PUT dan kompatibilitas POST action lama; auth, parsing, repository serta transaksi domain dipisahkan. DELETE belum membuka penghapusan data penelitian. CRUD boilerplate lama ditandai demo saja dan ditolak pada mode Firebase.
- Tidak menambah dependency, koleksi, migrasi atau environment. Contoh penggunaan dan batas validasi: [panduan service](../../../src/services/README.md), [laporan](../revision/SERVICE-LAYER.md).

### 12 Desember 2026 — Audit video dan posisi tombol

- Dua MP4 klien lokal ditampilkan langsung sebagai kartu video bertumpuk; placeholder/iframe Google Drive dihapus. Satu konfirmasi manual mencakup kedua video. Pemutar lain dijeda saat video dimulai dan saat meninggalkan halaman.
- Tombol submit/konfirmasi diratakan ke kanan pada login, evaluasi, materi, simulasi, admin, komponen formulir lama, serta dialog Ionic dan konfirmasi dalam flipbook.
- Tinjauan source dan metadata aset saja, tanpa tests/typecheck/lint/build/browser. Lihat [catatan audit](../revision/AUDIT-VIDEO-ACTIONS.md).

### 12 Desember 2026 — Batch 03 persistensi dan integrasi

- Menyiapkan Firebase Google Auth, Firestore melalui Vercel trusted API, role admin berbasis UID, transaksi evaluasi/progres dan timestamp server. Default demo kini persisten di browser.
- Menambahkan adapter Gemini server untuk tiga giliran fiktif, refleksi dan transkrip, batas input/percobaan, timeout, lease serta idempotensi; tidak mengganti kegagalan provider dengan respons contoh.
- Admin: enam ringkasan status, detail/transkrip, konfirmasi jadwal WIB/audit, pagination dan CSV terproteksi. UI menangani simpan/pemuatan asinkron, error dan pergantian akun.
- Dependency Firebase client/Admin, environment/rules/Vercel config, script provision admin dan panduan setup ditambahkan. Tidak ada aktivasi cloud/deployment atau tests/typecheck/lint/build/browser pada batch ini. Lihat [laporan batch 03](../revision/IMPLEMENTATION-BATCH-03.md) dan [setup](../revision/BACKEND-SETUP.md).

### 12 Desember 2026 — Batch 02 instrumen dan alur demo

- Pretest/posttest memakai 10 soal pengetahuan dan 10 pernyataan sikap dari dokumen klien, satu item per layar, draft berversi dan konfirmasi final. Skor pengetahuan 0–100 dan sikap 10–40 disimpan terpisah melalui layanan demo.
- Admin menampilkan submission, jawaban, waktu perangkat, skor terpisah serta ekspor CSV; fixture lama ditandai tanpa mengarang detail yang tidak tersedia.
- E-poster dummy dapat dikonfirmasi manual untuk kelanjutan demo, dengan penanda `demo-placeholder`; belum merupakan penyelesaian aset final.
- Data tetap dalam memori. Tinjauan source dan formatting saja, tanpa tests/typecheck/lint/build/browser sesuai instruksi pengguna. Detail: [laporan batch 02](../revision/IMPLEMENTATION-BATCH-02.md).

### 13 Desember 2026 — Logo TAMARA Jejak dari Buku

- Menggunakan desain Jejak dari Buku pada login, navigasi responden, sidebar, dan favicon. Menghapus galeri konsep beserta aset preview yang terkait.
- Pemeriksaan struktur file dan referensi logo saja. Tidak menjalankan server atau tes.

### 12 Desember 2026 — Nama aplikasi TAMARA

- Menyesuaikan nama aplikasi menjadi TAMARA pada konfigurasi bersama, branding login, halaman fondasi, judul browser, dan metadata homescreen sesuai koreksi pengguna.
- Ditinjau melalui source/diff; tidak menjalankan tes, build, atau browser sesuai arahan pengguna.

### 12 Desember 2026 — Batch pertama revisi guided journey

- Shell responden tanpa sidebar/bottom tabs, tahapan dipusatkan di Beranda, dan URL Tahapan lama dialihkan ke Beranda.
- Flipbook asli melalui iframe di halaman Modul: handshake/event versi 1, validasi origin parent/source/schema, komunikasi scroll/progress, restore, timeout/retry, konfirmasi akhir oleh parent.
- Login berbahasa Indonesia dengan penanda demo; autentikasi Firebase belum diintegrasikan pada batch ini.
- Admin memakai token permukaan clean berdasarkan main, statistik dan tindakan prioritas tanpa hero.
- Validasi terbatas pada tinjauan kode; tidak menjalankan test/build/browser sesuai instruksi pengguna. Detail: [laporan batch pertama](../revision/IMPLEMENTATION-BATCH-01.md).

### Added

- Komunikasi dua arah iframe buku–Vue melalui MessageChannel: navigasi dari Vue, posisi halaman, halaman dikunjungi, misi selesai, dan log sementara per akun. Sisa guliran mouse/sentuhan di batas isi buku diteruskan ke IonContent.

- Buku HTML interaktif dari `samples.html` diekstrak ke `public/flipbook/` dan ditampilkan melalui iframe sandbox di Beranda responden; ilustrasi, navigasi, dan aktivitas berjalan lokal di memori, tanpa API atau sinkronisasi progres Ionic.

- Implementasi antarmuka Ionic V3 pada branch design/client-bold-v3: lima tab responden, seluruh submenu, login editorial opsi 2, dan empat menu admin.
- Token indigo/krem, font Fredoka/Nunito lokal dengan lisensi OFL, kartu outline/shadow offset, serta layout mobile dan desktop.
- Login dummy email dengan allowlist admin@gmail.com; progres, tes, percakapan terstruktur, jadwal WIB dan ekspor CSV presentasi melalui service/store.
- Pengujian browser alur V3 serta pengujian isolasi sesi dan prasyarat jadwal; batas implementasi ada di development/v3-client-style-validation.md.

- Audit adopsi gaya visual client, temuan arsitektur/menu Ionic saat ini, hipotesis design-thinking, rute usulan, risiko, dan urutan implementasi ditulis di development/v3-client-style-adoption-audit.md.
- Tiga alternatif komposisi login/signup frontend saja—Quiet focus, Editorial welcome, dan Soft panel—serta halaman pembanding di `public/mockup/login-options.html`.
- Mockup HTML interaktif V3 di `public/mockup/`: login/signup satu tombol Google, seluruh menu peserta dan empat menu admin, responsif mobile/desktop; tanpa API, OAuth, storage atau AI nyata.
- Rencana UI/UX V3 di `development/v3-ui-ux-plan.md` diperbarui sesuai klarifikasi mockup saja; mencakup design thinking per menu dan cara presentasi.
- Bootstrap dokumentasi proyek Tier 1 di `docs/project-docs/`.
- Registry pedoman teknis untuk API/service boundary, storage, UI/UX, dan testing.
- Alur kuesioner dengan draft recovery dan konfirmasi pengiriman dari commit `603d0e6` (5 Desember 2026).

### Changed

- Arah rencana UI V3 pada branch design/client-bold-v3 dialihkan dari clean minimalist ke gaya visual client, dengan komposisi login opsi 2 dan alur V3/mobile-first tetap dipertahankan. Implementasi frontend kini tersedia; backend/OAuth/AI nyata tetap di luar cakupan.
- Login/signup menghilangkan simbol buku sementara, jarak vertikal berlebih, dan keterangan desain; mempertahankan satu tombol Google, bahasa Inggris, PT Sans, dan aksen hijau template.
- Navigasi mode fokus dan shell responsif didokumentasikan sebagai perilaku frontend yang berjalan.

### Fixed

- Perbaikan navigasi dan alur kuesioner sebagaimana dicatat pada commit `603d0e6`.

### Deprecated

- None recorded.

### Removed

- None recorded.

### Security

- Batch 03 menambahkan otorisasi server dan rules lokal untuk mode Firebase; default tetap demo. Resource/rules live tidak diubah, dan keberhasilan isolasi/keamanan runtime belum diverifikasi.

## 8. Success Metrics

Setiap entri baru dapat ditautkan ke commit, tag, atau bukti release yang dapat diverifikasi.

## 9. Related Documents

- [Project Status](status.md)
- [Architecture](architecture.md)
- [JOBS specification](../../../JOBS.md)

## 10. Open Questions

- TBD: format release dan cadence yang akan digunakan.
- TBD: apakah versi `0.0.1` akan diberi Git tag atau release page.
