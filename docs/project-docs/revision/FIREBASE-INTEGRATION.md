> Catatan status: implementasi lokal Firebase aktif melalui .env.local. Laporan ini membedakan pemeriksaan read-only dari workflow yang menulis data.

# Integrasi TAMARA — 13 Desember 2026

Pengguna mengizinkan integrasi dan pemeriksaan setiap tahap tanpa persetujuan ulang. Laporan ini membedakan implementasi lokal dari aktivasi cloud. Kontrak penggunaan service tetap dimiliki oleh [src/services/README.md](../../../../src/services/README.md); konfigurasi dimiliki [BACKEND-SETUP.md](BACKEND-SETUP.md).

## Pembaruan UI admin — 13 Desember 2026

- Dashboard dan Hasil memakai struktur clean yang mengadaptasi referensi DropX, dengan ringkasan, progres tahapan berbasis data peserta, pencarian/filter, detail, jadwal, dan ekspor CSV. Navigasi admin hanya memuat Dashboard dan Hasil.
- Pratinjau browser pada data demo berhasil diuji pada desktop 1440 px dan ponsel 390 px. Tidak ada overflow horizontal pada lebar 360, 390, atau 768 px.
- Uji browser mendapati dan memperbaiki batang progres yang semula lebarnya nol. Modal detail peserta diselaraskan dengan palet admin.
- Ekspor mengunduh tamara-data-development.csv. Konfirmasi dan penyimpanan jadwal WIB untuk peserta yang memenuhi syarat berhasil di mode demo.
- Build produksi, typecheck klien/server, ESLint pada file implementasi terkait, pemeriksaan format file Vue/config terkait, git diff --check, serta 96 unit test pada 18 file lulus.
- Validasi ini menggunakan mode demo. Login Google/cloud, data Firestore langsung, pembatasan role pada runtime produksi, serta deployment belum diverifikasi dalam pembaruan UI ini. Build masih memberi peringatan konfigurasi Vite native dan ukuran chunk besar.

## Penyempurnaan tabel dan ekspor admin — 13 Desember 2026

- Tipografi tabel Hasil diselaraskan dan lebar kolom ditetapkan agar skor, identitas, jadwal, status, dan aksi lebih mudah dipindai. Tampilan mobile tetap memakai kartu per peserta.
- Ekspor kini menghasilkan XLSX dengan lembar Rekap peserta dan Jawaban evaluasi, tanggal ekspor WIB, header, filter, lebar kolom, warna baris, dan baris judul beku. Data mencakup identitas, progres dan waktu penyelesaian, jadwal, skor, versi instrumen, waktu submission, serta jawaban yang tersedia. Transkrip simulasi tetap tidak disertakan.
- Pemeriksaan tes, build, lint, browser, dan server tidak dijalankan sesuai instruksi pengguna. Validasi manual pengguna masih diperlukan.

## Cakupan source

| Alur | Integrasi |
| --- | --- |
| Login peserta/admin | Firebase Google, sinkronisasi profil melalui API, role dari allowlist UID server |
| Sesi | Observer perubahan identitas membersihkan state dan mengarahkan ulang; respons profil dari akun sebelumnya ditolak |
| Beranda, tahapan, materi, akun, hasil | Store pembelajaran mengambil envelope milik UID token |
| Pretest/posttest | Mulai, simpan setiap jawaban, submit final dan hitung skor di server |
| Modul | Posisi halaman, misi dan konfirmasi akhir melalui service |
| Video/poster | Konfirmasi eksplisit tersimpan; poster tetap dummy sesuai keputusan produk |
| Simulasi | Tiga giliran, lease, batas percobaan, idempotensi, transkrip dan pilihan selesai/lewati |
| Dashboard/hasil admin | Daftar peserta dengan pagination, detail hasil, progres dan transkrip |
| Jadwal | Validasi kesiapan, role admin, WIB, konflik perubahan dan audit transaksi |
| Ekspor | Memuat ulang seluruh halaman melalui API admin sebelum workbook XLSX dibuat |

CMS dan survey boilerplate lama bukan menu bisnis V3; guard cloud menutup rute tersebut. Tidak ditambahkan kebijakan hapus/reset data penelitian.

## Bukti pemeriksaan

- 77 tes lulus dalam 17 file. Cakupan termasuk sorotan tahap aktif Beranda, jadwal posttest dan hasil saat URL memuat parameter preview, komponen chat dengan HTTP terkontrol serta transaksi simulasi dengan penyimpanan dalam memori.
- Build produksi, typecheck frontend/server/E2E, dan lint terarah pada file integrasi lulus.
- npm run check:firebase berhasil membaca metadata Authentication dan Firestore secara read-only.
- Tanpa token, GET learning, POST profile, POST simulation/turns dan PUT simulation/decision di localhost mengembalikan JSON dengan HTTP 401.
- Pengguna melaporkan login hingga posttest berhasil dan progres tersimpan dalam pengujian browser lokal.
- Empat panggilan langsung melalui `server/gemini.ts` ke `gemini-3.5-flash-lite` mengembalikan HTTP 200. Dua respons menanggapi pilihan tempat duduk dan menggambar, permintaan resep kue menghasilkan `redirect`, lalu giliran ketiga yang relevan menghasilkan `reflect`. Seluruh pesan fiktif dan pengujian ini tidak menulis ke Firestore.
- ESLint seluruh repo masih melaporkan 49 temuan di luar file integrasi yang diperiksa.

## Aktivasi yang masih diperlukan

.env.local sudah tersedia dan menunjuk ke project Firebase yang sama untuk client/server. Credential Admin SDK lokal dibaca melalui GOOGLE_APPLICATION_CREDENTIALS, sementara secret tetap tidak dicetak. Alur lengkap chat dari browser melalui sesi Firebase hingga penyimpanan dan pembacaan ulang transkrip Gemini nyata belum diverifikasi dalam satu sesi. Tidak ada deploy atau perubahan data peserta oleh agen dalam pemeriksaan ini.

Referensi API sesi: documents/firebase.google.com/docs/reference/js/auth.auth (authStateReady dan onAuthStateChanged), diambil melalui Firebase Developer Knowledge.
