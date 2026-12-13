# Audit video dan tombol TAMARA — 12 Desember 2026

Scope: mengganti placeholder/iframe video pada `/app/materials/video` dengan dua MP4 klien di `src/assets`, serta meratakan tombol submit/konfirmasi ke kanan sepanjang alur. Implementasi memakai design-thinking dan ui-ux-pro-max dengan mempertahankan token dan komponen existing.

## Keputusan desain

- **Empathize / Define:** temuan langsung pengguna: pemutar tersembunyi di balik placeholder dan konfirmasi berada di kiri; kini tersedia dua video. Peserta perlu menemukan kedua materi dan satu tindakan penyelesaian yang jelas.
- **Ideate:** dua kolom mengurangi tinggi halaman desktop tetapi mengecilkan video; tab membutuhkan aksi tambahan dan menyembunyikan materi kedua. Dipilih kartu bertumpuk bernomor dengan judul/durasi, agar kedua pemutar langsung tersedia dan tetap lebar pada ponsel. Ini hipotesis desain, belum hasil uji pengguna.
- **Implement:** urutan Lindungi Diri (2:58), lalu Lindungi Si Kecil (3:53). Durasi dibulatkan dari metadata file; keduanya H.264, 1920×1080. Native controls, playsinline, preload metadata, tanpa autoplay. Ada pesan gagal, muat ulang dan tautan langsung ke MP4. Hanya satu pemutar bersuara dalam halaman; pemutar dijeda saat meninggalkan halaman/pergantian akun.
- Konfirmasi bersama berada setelah kedua kartu. Checkbox dan dialog menyebut **kedua video**; status tetap konfirmasi manual, bukan pelacakan menonton sampai akhir. Status video yang sudah tersimpan sebelumnya tidak direset oleh perubahan UI ini.
- **Test:** ditunda sesuai instruksi pengguna. Tidak mengklaim kelayakan visual/perangkat atau keberhasilan playback berdasarkan source saja.

## Konvensi tindakan

Submit/konfirmasi berada di sisi kanan bawah kontainer terkait, bukan posisi fixed pada layar. Pembatalan mendahului tindakan utama dalam DOM. Baris dapat membungkus dengan tindakan utama tetap rata kanan; teks panjang dapat membungkus. Tautan navigasi dan kontrol pemutar tetap sesuai fungsi masing-masing.

Cakupan: login modal/fallback, pretest/posttest, tiga konfirmasi media, simulasi mulai/kirim/selesai/lewati, jadwal admin dan ekspor, PrimaryButton bersama (termasuk formulir auth/material/kuesioner lama), formulir admin materi/kuesioner (Batal sebelum Simpan), logout, dialog konfirmasi Ionic, dan konfirmasi halaman akhir flipbook. Pengecualian sesuai koreksi pengguna: tombol Login utama di welcome-panel tetap lebar penuh seperti sebelumnya.

## Source dan batas validasi

- Katalog media: `src/services/learning-content.ts`; pemutar/lifecycle: `src/views/v3/MediaPage.vue`.
- Konvensi bersama: `src/theme/global.css`, `src/theme/client.css`, `src/components/auth/PrimaryButton.vue`; wrapper tindakan pada halaman terkait; bridge/style flipbook untuk tombol akhir iframe.
- Tidak menambah dependency, endpoint, migrasi atau konfigurasi environment. MP4 disajikan sebagai aset aplikasi oleh Vite; sumber video bukan URL Google Drive lagi. File lokal sekitar 26 MB dan 36 MB; preload hanya metadata.
- Tinjauan source, metadata MP4 dan diff; formatting pada file yang diubah. Tests, typecheck, lint, build, browser, dan pengecekan perangkat tidak dijalankan. Subtitle/transkrip tidak tersedia bersama kedua aset dan tidak direkayasa.

Dokumentasi sinkron: JOBS, setup, README, indeks dan changelog diperbarui; laporan batch lama tetap merupakan catatan historis.
