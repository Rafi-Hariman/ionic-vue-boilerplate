# Audit Adopsi Gaya Client untuk Modul Interaktif V3

## Status

Dokumen audit awal. Arah telah disetujui dan implementasi frontend tercatat di [laporan konversi](v3-client-style-validation.md); keputusan terbuka di bawah merupakan catatan saat audit, bukan status implementasi terkini.

Branch kerja: design/client-bold-v3. Tujuannya menjaga desain asli template pada main.

## Ringkasan

Gaya visual dari prototipe client dapat diterapkan ke Ionic Vue tanpa mengganti stack dan tanpa menyalin aplikasi React atau file HTML tunggal. Kekuatan template yang perlu dipertahankan ialah shell responsif Ionic, komponen bersama, batas service/store, token tema, dan pola halaman mobile-first. Yang perlu berubah ialah sistem visual, pengelompokan navigasi, dan halaman V3 yang belum tersedia sebagai route terpisah.

Gunakan tiga sumber dengan fungsi berbeda:

- File client modul-interaktif-web/samples.html adalah acuan visual: latar krem, teks indigo gelap, permukaan putih, tipografi Fredoka dan Nunito, garis tebal, bayangan offset, serta aksen warna ekspresif.
- Implementasi React V3 di modul-interaktif-web/src/app/v3 dan src/pages/v3 menjadi acuan alur dan state: tahap terkunci, penyelesaian tiap media, pilihan ikut/lewati simulasi, jadwal posttest per pengguna, hasil, dan empat menu admin.
- Ionic Vue boilerplate tetap menjadi sumber arsitektur dan perilaku framework. Jangan memindahkan router, state, service, atau komponen React.

## Ruang lingkup dan bukti

Audit mencakup login, seluruh menu responden, seluruh menu admin, rute yang ada, shell, komponen, token, serta aturan produk di PROJECT_CONTEXT_MODUL_INTERAKTIF_V3.md. Skill design-thinking dipakai untuk menyusun kebutuhan, hipotesis, POV, dan pertanyaan HMW; ui-ux-pro-max dipakai untuk memeriksa navigasi, aksesibilitas, responsivitas, serta pola interaksi.

Ini audit kode dan prototipe, bukan hasil wawancara atau uji pengguna. Hipotesis empati di bawah perlu divalidasi dengan pengguna sasaran dan tidak boleh dikutip sebagai temuan riset.

## Temuan utama

### Arsitektur dan cakupan menu template

- Template menggunakan Vue 3 Composition API, Ionic Vue, Pinia, router Ionic, service, dan store. Itu sesuai untuk konversi dan sebaiknya dipertahankan.
- AppShell.vue memakai IonTabs pada layar kecil dan IonSplitPane mulai 992px; SideMenu.vue dan BottomTabs.vue memakai satu konfigurasi navigasi. Ini fondasi responsif yang baik.
- Navigasi responden saat ini hanya Beranda, Materi, Kuesioner, dan Profil. Halaman Kuesioner menggabungkan pretest dan posttest. Route saat ini: /app/home, /app/materials, /app/surveys, /app/profile, /survey/:id, dan /survey/:id/done.
- Materi saat ini berupa daftar konten generik dengan halaman detail; video dapat menjadi bagian dari detail, tetapi tidak ada route khusus untuk Modul Interaktif, Video Materi, atau E-poster. Tidak ada route Simulasi AI, Posttest tersendiri, atau Hasil Evaluasi.
- Admin saat ini memiliki Ringkasan, Responden, Hasil, dan Konten. Ringkasan hanya menampilkan agregat umum. Admin V3 memerlukan Dashboard, Data Pengguna, Hasil Tes, dan Ekspor Data; pengelolaan konten bukan menu utama dalam cakupan V3.
- Login dan signup template masih memakai email/password lokal. SocialAccountOptions.vue menampilkan Facebook, Google, dan Apple yang saat ini hanya merespons bahwa provider belum tersedia. UI satu tombol Google pada Login dan signup belum didukung OAuth.
- Service dan database template bersifat mock berbasis browser storage. Tidak ada autentikasi Google, backend, jam server, atau data penelitian produksi pada template.

### Kesesuaian sumber visual

Prototipe client menampilkan bahasa visual yang mudah dikenali: krem hangat, indigo tua, putih, Fredoka untuk judul, Nunito untuk teks, kontur gelap tebal, bayangan keras bergeser, kartu membulat, dan aksen coral, teal, kuning, serta ungu. Prototipe juga menggunakan ilustrasi maskot, animasi berulang, kartu flip, dan buku 3D.

Yang layak dibawa ialah palet, pasangan tipografi, garis dan bayangan khas, kartu beraksen, serta rasa hangat dan ekspresif. Efek flip dan buku dapat dipakai secara terbatas pada pembaca modul setelah diuji untuk aksesibilitas dan performa. Maskot atau logo tidak perlu direka karena nama dan identitas produk belum final.

Jangan menyalin struktur HTML/CSS/JavaScript monolitik, teks, soal, skenario, atau asumsi prototype lama. Terapkan visual melalui theme token dan komponen Ionic. Gunakan Ionicons yang sudah ada; hindari emoji sebagai ikon dan ketergantungan pada hover saja.

## Design thinking

### Empathize — hipotesis bersumber dari spesifikasi

- Responden, termasuk pengguna yang tidak terbiasa dengan aplikasi pembelajaran, perlu mengetahui urutan, alasan tahap terkunci, tindakan berikutnya, serta apakah pekerjaan tersimpan.
- Materi sensitif memerlukan suasana yang ramah tanpa mengurangi keseriusan atau membuat ilustrasi terasa kekanak-kanakan bagi guru PAUD.
- Peneliti perlu memindai status kesiapan jadwal dan hasil tanpa harus membuka setiap profil.

### Define

POV responden: Pendidik yang mengikuti beberapa tahap belajar membutuhkan petunjuk progres dan tindakan berikutnya yang mudah dikenali agar dapat melanjutkan sesi dengan yakin dari ponsel.

POV admin: Peneliti yang mengelola peserta membutuhkan status kesiapan dan hasil yang dapat dipindai serta ditindaklanjuti dengan aman agar jadwal posttest tidak melanggar prasyarat.

HMW: Bagaimana membawa karakter visual client ke layar kecil tanpa membuat pembacaan, pengisian tes, dan status penelitian menjadi ramai?

HMW: Bagaimana menunjukkan semua menu yang diminta sambil menjaga navigasi ponsel tetap ringkas dan setiap tahap tetap dapat ditemukan?

HMW: Bagaimana membuat satu CTA Google terlihat siap produk tanpa mengesankan OAuth sudah aktif ketika autentikasi saat ini masih mock?

### Ideate dan keputusan yang direkomendasikan

- Pertahankan shell Ionic. Susun menu responden ke dalam lima tab ponsel: Beranda, Tahapan, Materi, Hasil, Akun. Tahapan menampilkan Pretest, Simulasi AI, dan Posttest dengan status serta alasan akses; submenu media tetap ada di Materi. Route halaman tetap terpisah agar deep link dan back navigation jelas. Sidebar desktop menampilkan seluruh tautan secara eksplisit.
- Menu admin tetap empat item: Dashboard, Data Pengguna, Hasil Tes, Ekspor Data. Pada ponsel gunakan kartu/list; pada desktop gunakan tabel yang dapat dibaca tanpa membuat konten ponsel melebar.
- Terapkan warna, font, outline, dan shadow sebagai token tema terpusat. Kartu tidak harus semuanya berwarna atau miring; gunakan aksen untuk hierarki dan status.
- Gunakan animasi hanya untuk umpan balik yang bermakna. Hormati prefers-reduced-motion dan jangan membuat informasi bergantung pada gerakan atau warna saja.
- Untuk login, pertahankan komposisi Editorial welcome (opsi 2): sambutan editorial dan panel masuk terpisah di desktop, satu kolom di ponsel. Terapkan visual client pada panel dan latarnya, tanpa logo/nama yang belum diputuskan, dan satu tindakan Google sesuai keputusan pengguna sebelumnya.

## Audit menu dan usulan UX

Rute usulan berikut belum tersedia sebagai implementasi. Rute saat ini dicantumkan dalam temuan utama.

| Menu                 | Rute usulan           | Kebutuhan dan penerapan gaya/UX                                                                                                                                                                                                                          | State yang perlu tercakup                                                                                                  |
| -------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Login                | /login                | Komposisi opsi 2, satu CTA Google, identitas netral. Aksen client memberi karakter; hierarki tetap mengarah ke satu tindakan. Jangan tampilkan teks preview/test mode pada halaman auth.                                                                 | Memuat, gagal masuk, provider tidak tersedia, dan akun dibatalkan.                                                         |
| Tahapan (hub mobile) | /app/stages           | Halaman hub navigasi, bukan tahap bisnis baru. Menampilkan Pretest, Simulasi AI, dan Posttest dengan status, prasyarat, serta tautan ke halaman masing-masing.                                                                                           | Akses terkunci, jadwal belum ditentukan, tersedia, dan tahap selesai.                                                      |
| Beranda              | /app/home             | Sapaan, progres keseluruhan, satu kartu tindakan utama, status setiap tahap, dan penjelasan prasyarat. Aksen kartu menandai tahap; jangan menampilkan semua detail sekaligus.                                                                            | Pengguna baru, tes berlangsung, materi sebagian, menunggu jadwal, posttest tersedia, selesai, gagal memuat.                |
| Pretest              | /app/pretest          | Mode fokus satu soal per layar, pilihan dengan kontur tebal dan status terpilih yang jelas, progres, navigasi, konfirmasi akhir. Teks soal harus terbaca dan tidak tenggelam oleh aksen dekoratif.                                                       | Belum mulai, draft, penyimpanan, gagal/retry, soal kosong, konfirmasi, terkirim. Instrumen development diberi label jelas. |
| Materi               | /app/materials        | Indeks tiga media wajib berupa kartu/list dengan progres individual dan status akses. Kartu dapat memakai aksen berbeda tanpa menjadikan warna satu-satunya pembeda.                                                                                     | Terkunci sebelum pretest, siap, sedang dibaca, sebagian selesai, seluruhnya selesai, kosong/gagal.                         |
| Modul Interaktif     | /app/materials/module | Pembaca unit dengan daftar isi, nomor/progres, sebelumnya/berikutnya, dan kontrol terlihat. Nuansa buku client dapat hadir sebagai permukaan kertas dan tepi halaman; satu halaman pada ponsel, dua halaman pada desktop hanya bila keterbacaan terjaga. | Unit dibuka/selesai, konten panjang, kembali ke unit, akhir tercapai, konfirmasi selesai, gagal menyimpan.                 |
| Video Materi         | /app/materials/video  | Pemutar responsif, deskripsi, fallback membuka sumber, dan CTA konfirmasi setelah mencapai akhir. Jangan menganggap halaman dibuka atau tab sumber terbuka sebagai selesai.                                                                              | Memuat, gagal/tautan eksternal, belum selesai, mencapai akhir, konfirmasi dan kegagalan simpan.                            |
| E-poster             | /app/materials/poster | Poster besar yang tetap dapat dibaca, kontrol perbesar/tutup berlabel, fallback ke sumber. Aksen berasal dari poster; aset placeholder tidak boleh menandai selesai.                                                                                     | Aset belum tersedia, gagal, perbesar, mencapai akhir, konfirmasi dan penyimpanan.                                          |
| Simulasi AI          | /app/simulation       | Kartu pilihan skenario, peringatan data fiktif sebelum chat, balon percakapan konsisten, ringkasan feedback, tombol lewati dengan konfirmasi. Jangan menyebut provider atau kecerdasan nyata bila memakai respons mock.                                  | Belum memilih, ikut, lewati, input kosong/panjang, menunggu, error/retry, feedback, selesai.                               |
| Posttest             | /app/posttest         | Halaman menjelaskan prasyarat dan jadwal WIB sebelum tombol mulai; mode tes mengikuti pola pretest. Tahap terkunci perlu alasan dan tautan kembali ke materi.                                                                                            | Belum memenuhi prasyarat, jadwal belum ditentukan, jadwal mendatang, tersedia, draft, pengiriman final.                    |
| Hasil                | /app/results          | Ringkasan hasil netral, skor pre/post dan selisih dengan tipografi tegas tetapi tidak bernuansa diagnosis/kompetisi; tautan kembali ke materi.                                                                                                           | Belum ada hasil, skor disembunyikan, skor nol, selisih nol/negatif/positif, materi rekomendasi.                            |
| Akun                 | /app/account          | Identitas akun, informasi penggunaan data/persetujuan, bantuan, dan logout yang mudah ditemukan. Nuansa visual sama tetapi dekorasi lebih tenang.                                                                                                        | Profil tersedia/kosong, persetujuan belum tercatat, gagal memuat, logout.                                                  |
| Dashboard admin      | /admin/dashboard      | Ringkasan metrik V3: pengguna, media selesai, keputusan simulasi, status jadwal, posttest tersedia/selesai. Kartu ringkas dengan label; tanpa chart dekoratif yang tidak membantu keputusan.                                                             | Loading, kosong, error/retry, angka nol, agregat demo.                                                                     |
| Data Pengguna        | /admin/users          | Desktop memakai tabel kolom terpilih; ponsel memakai kartu dengan nama/status/aksi. Cari/filter, lihat detail, jadwal tanggal-waktu Asia/Jakarta, alasan belum siap. Hindari tabel lebar yang memaksa scroll horizontal.                                 | Belum memenuhi prasyarat, siap belum dijadwalkan, jadwal mendatang, jadwal tersedia, simpan/error, hasil pencarian kosong. |
| Hasil Tes admin      | /admin/results        | Pencarian/filter peserta, ringkasan pre/post, detail jawaban dan waktu. Gunakan panel detail yang dapat dibuka, bukan menjejalkan seluruh jawaban ke daftar utama.                                                                                       | Belum ada tes, pretest saja, keduanya selesai, skor nol, gagal memuat, tidak ada hasil filter.                             |
| Ekspor Data          | /admin/export         | Jelaskan cakupan dan kolom sebelum unduh; tampilkan proses, jumlah, sukses/gagal. Sertakan hanya data yang disepakati dan jangan menyertakan transkrip simulasi tanpa keputusan eksplisit.                                                               | Data kosong, menyiapkan, berhasil, gagal/retry, pembatasan jumlah/izin.                                                    |

## Sistem visual untuk tahap berikutnya

Nilai sumber berikut adalah observasi dari file client, bukan token final. Terapkan melalui src/theme/variables.css; jangan hardcode nilai per komponen.

| Peran token       | Arah dari referensi       | Catatan penerapan                                                                                                |
| ----------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Latar             | Krem hangat               | Menjaga permukaan app tidak terlalu klinis; cek kontras teks dan keadaan modal.                                  |
| Teks utama/border | Indigo gelap              | Outline tebal menjadi ciri; turunkan ketebalan pada kontrol padat agar UI tidak bising.                          |
| Permukaan         | Putih                     | Kartu utama dengan outline dan shadow offset; gunakan pada elemen yang perlu dikelompokkan.                      |
| Judul/body        | Fredoka / Nunito          | Perlu aset font lokal atau solusi bundling yang disetujui; jangan bergantung pada font CDN untuk tampilan utama. |
| Aksen             | Coral, teal, kuning, ungu | Token semantik untuk tahap/status/ilustrasi. Pastikan teks status dan kontrol memenuhi kontras.                  |
| Status            | Warna plus label/ikon     | Selesai, aktif, terkunci, dan menunggu selalu dibedakan melalui teks/ikon, tidak hanya hue.                      |
| Fokus             | Outline aksesibel         | Focus ring terlihat di atas kartu tebal dan tidak tertutup oleh shadow.                                          |

Pertahankan batas desain Ionic yang ada: minimum viewport 360px, input 16px, target sentuh 44px, safe area, focus keyboard, reduced motion, serta theme token. Perhitungan kontras menunjukkan hijau tombol template #3BB77E dengan teks putih hanya 2.54:1, di bawah 4.5:1 untuk teks normal. Karena pengguna sebelumnya meminta tombol hijau dipertahankan, sementara referensi client memakai CTA indigo/krem, pilihan warna CTA perlu disepakati: pertahankan bentuk hijau dengan token hijau lebih gelap, atau ikuti warna tombol dari desain client.

## Risiko dan keputusan terbuka

1. **CTA Google belum mempunyai alur autentikasi.** Menampilkan tombol yang sekadar mengatakan provider tidak tersedia akan terasa rusak; menghubungkan OAuth mengubah scope auth/backend. Rekomendasi untuk fase visual adalah prototype klik yang jelas menggunakan akun demo yang sudah ada, tanpa menyatakan bahwa itu Google Sign-In. Minta persetujuan sebelum menentukan perilaku ini.
2. **Navigasi ponsel memiliki banyak tujuan.** Usulan lima tab mengelompokkan Pretest, Simulasi AI, dan Posttest di Tahapan, sementara tautan desktop menampilkan menu lebih eksplisit. Perlu persetujuan atas pengelompokan ini.
3. **Gaya client berasal dari prototype lama.** Efek flip, animasi, dan copy lama perlu diseleksi berdasarkan V3 dan keterbacaan, bukan dipindahkan otomatis.
4. **Nama/ikon brand belum diputuskan.** Jangan mengunci Penjaga Senyum, membuat logo baru, atau menambahkan maskot tanpa arahan client.
5. **Cakupan admin berubah.** Konten tidak termasuk empat menu admin V3. Sebelum implementasi, tentukan apakah route CMS lama disembunyikan dari navigasi atau dihapus pada branch ini.
6. **Template belum auth/backend produksi.** Audit visual tidak mengubah keterbatasan mock login, local storage, data contoh, atau otorisasi frontend.

## Urutan implementasi yang diusulkan

Persetujuan dibutuhkan sebelum memulai implementasi, sesuai aturan kerja repository.

1. Fondasi visual: token tema, font, komponen dasar, shell, navigasi dan login opsi 2. Pastikan desain tetap nyaman di 360px dan desktop.
2. Alur responden: Beranda, Tahapan, Pretest, indeks Materi, Modul, Video, E-poster, Simulasi AI, Posttest, Hasil, Akun. Pertahankan service/store template dan jangan mengintegrasikan backend baru.
3. Admin: Dashboard, Data Pengguna, Hasil Tes, Ekspor Data. Responsif dan state mock tetap transparan di dokumentasi atau status yang sesuai.
4. Validasi: lint, unit, E2E, build; viewport ponsel dan desktop; keyboard/focus, reduced motion, kontras, error/empty states, deep-link dan back navigation.
5. Sinkronisasi dokumentasi berdasarkan perubahan yang benar-benar diimplementasikan.

## URL untuk peninjauan

- Mockup V3 yang sudah ada: /mockup/index.html
- Pembanding login tiga opsi: /mockup/login-options.html
- Opsi login editorial nomor dua: /mockup/login-option-2.html
- Route Ionic di tabel atas adalah rencana dan belum dapat dibuka. Sebagian route template saat ini hanya menyediakan menu generik yang disebut pada bagian temuan.

## Validasi audit

Pemeriksaan dilakukan melalui pembacaan route, shell, halaman, store/service, token, spesifikasi V3, prototipe client, serta halaman React V3. Tidak ada perubahan aplikasi sehingga lint, unit test, E2E, dan build tidak dijalankan untuk audit ini. Uji usability dengan responden belum dilakukan.

Dokumentasi sync: rencana UI/UX, status, dan changelog perlu mengikuti arah baru; guideline framework tetap berlaku.
