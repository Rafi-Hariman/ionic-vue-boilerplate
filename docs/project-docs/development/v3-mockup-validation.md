# Validasi mockup V3

Tanggal: 11 Desember 2026. Scope: HTML/CSS/JavaScript di `public/mockup/`, bukan integrasi aplikasi produksi.

## Bukti pemeriksaan

- Chrome melalui Playwright: 18 layar pada 360, 390, 768 dan 1280px (72 kombinasi); satu H1 per layar, tanpa horizontal overflow atau JavaScript page error pada pemeriksaan tersebut.
- Alur klik: Google → pretest tiga soal dummy → konfirmasi → empat unit modul contoh → konfirmasi akhir video/poster → tiga balasan simulasi tetap → feedback contoh → menunggu jadwal → kondisi posttest tersedia → posttest → hasil.
- Simulasi: batal melewati dan konfirmasi melewati diperiksa.
- Admin: pencarian tanpa hasil, hapus pencarian, dialog jadwal, konfirmasi jadwal, unduhan CSV contoh diperiksa.
- Login, Beranda mobile, dan Dashboard desktop ditinjau visual menggunakan screenshot browser.
- Tiga rancangan login/signup diperiksa di Chrome melalui Playwright pada 360/390/768/1280px (16 kombinasi); setiap layar memiliki satu tombol Google, tanpa overflow atau page error. Layar auth tidak menampilkan keterangan demo/preview/test. Signup tersedia pada ketiga variasi.
- Halaman pembanding berisi tepat tiga alternatif; navigasi signup/signin dan focus ring keyboard ditinjau.
- `node --check public/mockup/mockup.js` lulus.
- `npm run build` lulus. Peringatan existing: konfigurasi Vite `__dirname` untuk native loader mendatang dan bundle aplikasi utama >500 kB.
- Token mockup dibandingkan dengan `src/theme/variables.css`; snapshot identik.

## Batas validasi

Belum ada usability testing dengan guru/peneliti nyata. Pemeriksaan ini bukan audit aksesibilitas menyeluruh. Tidak menguji autentikasi, backend, penyimpanan data, waktu server, video nyata atau model AI karena fitur tersebut memang tidak dihubungkan pada mockup.

Tombol Google mempertahankan hijau dan teks putih dari template sesuai permintaan pengguna. Pasangan warna ini belum memenuhi target kontras 4.5:1 untuk teks normal; perubahan warna belum dilakukan agar bentuk yang diminta tetap sama. Tombol utama di menu lain memakai teks gelap pada hijau agar lebih terbaca.

Untuk presentasi: buka `http://localhost:8100/mockup/index.html` pada server lokal yang aktif. Bila menjalankan server pada port lain, gunakan path yang sama.
