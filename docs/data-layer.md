# Data mock, store, dan alur halaman

Pinia didaftarkan di `src/main.ts`. Komponen mengakses data melalui store atau service; hanya `src/services/storage.ts` yang mengakses Web Storage. Kontrak service diekspor sebagai interface di masing-masing modul agar implementasi backend kelak dapat diganti tanpa mengubah kontrak pemanggil.

## Akun dan data demo

- Responden: `responden@demo.test`, kata sandi `demo12345`.
- Admin: `admin@demo.test`, kata sandi `demo12345`.
- Delapan responden fiktif, empat materi berlabel Contoh, dan dua kuesioner dengan masing-masing lima soal. Data awal belum memiliki kiriman atau progres. Persetujuan bernilai `null`; pengumpulan persetujuan penelitian belum diimplementasikan.
- Form login dan registrasi terhubung ke store auth pada Fase 3. Pemulihan kata sandi memanggil service mock dan tidak mengirim email.

## Auth dan routing (Fase 3)

`src/config/app.ts` memiliki nama, deskripsi, `allowRegister`, dan `showScoreToRespondent`. Menonaktifkan `allowRegister` menyembunyikan tautan Sign Up dan mengarahkan akses langsung `/register` ke login. `showScoreToRespondent` dipakai ketika halaman hasil dibuat pada fase kuesioner.

Guard di `src/router/guards.ts` menunggu pemulihan sesi sebelum memutuskan akses. Tamu diarahkan ke login, pengguna masuk diarahkan dari halaman auth ke beranda role, dan akses role lain dikembalikan ke beranda sendiri. Namespace `/app` dan `/survey` khusus responden, `/admin` khusus admin. `/home` adalah alias menuju `/app/home`. Route yang belum tersedia menampilkan 404 setelah pemeriksaan role.

Beranda responden tersedia pada `/app/home`; `/admin/overview` masih menampilkan halaman tujuan login minimal hingga fase admin. Jika pemulihan sesi gagal, `/session-error` menampilkan error dan tombol Coba lagi; kegagalan tidak dianggap sebagai sesi tamu. Form membersihkan kata sandi saat meninggalkan halaman. Registrasi berhasil kembali ke login dan tidak otomatis masuk.

## Shell dan navigasi (Fase 4)

Menu kedua role didefinisikan sekali di `src/config/navigation.ts`, termasuk URL serta ikon aktif dan outline. Route `/app` dan `/admin` memuat masing-masing `RespondentShell` dan `AdminShell`, keduanya memakai `AppShell` dengan nested `IonRouterOutlet` di dalam `IonTabs`.

Di bawah 992px, navigasi memakai `BottomTabs` dengan tinggi 64px ditambah safe area bawah. Mulai 992px, `IonSplitPane when="lg"` menampilkan `SideMenu` 264px dan menyembunyikan tab bawah. ID pembungkus konten `IonTabs` sama dengan `content-id` pada split pane dan menu. Pembungkus berposisi relatif menahan posisi absolut bawaan tabs agar tidak menutupi sidebar. Swipe menu dimatikan. Profil responden dan tombol Keluar terletak di bagian bawah sidebar; keluar tetap meminta konfirmasi dan menghapus draft melalui store auth. Pada ponsel, tombol keluar tersedia pada profil responden dan ringkasan admin.

Halaman menu yang kontennya belum diimplementasikan menampilkan penjelasan sementara melalui `NavigationPage`. Kuesioner dan admin tetap menjadi cakupan fase 6–7. Halaman auth, pemulihan sesi, 404, dan namespace mode fokus `/survey` berada di luar shell. Lebar konten maksimal 720px pada tablet, 960px untuk responden desktop, dan 1200px untuk admin desktop.

## Halaman responden (Fase 5)

`src/views/respondent/` memuat beranda, daftar materi, detail materi, dan profil. Beranda menampilkan avatar inisial menuju profil, langkah berikutnya berdasarkan progres, tiga materi terakhir dalam urutan daftar, dan tahapan pre-test–materi–post-test. CTA kuesioner menuju `/app/surveys`; pengerjaan pre/post-test melalui UI baru tersedia pada Fase 6. Akun demo awal belum bisa membuka materi karena belum menyelesaikan pre-test.

`useRespondentData` memuat store materi dan kuesioner bersama, menyediakan state loading/error dan progres. Halaman berdata dimuat ulang melalui `onIonViewWillEnter`. Daftar materi memiliki pencarian judul/topik tanpa membedakan huruf besar-kecil, filter kategori, serta state kosong dan reset filter. Kartu tersusun satu kolom di ponsel dan dua kolom mulai 768px.

Detail `/app/materials/:id` memanggil `materialsService.get` agar pemeriksaan pre-test tetap berlaku pada URL langsung. Isi materi dirender sebagai teks, bukan HTML. Gambar ditampilkan bila tersedia; iframe video baru dibuat setelah tombol Putar ditekan dan dilepas saat halaman ditinggalkan. URL video yang didukung adalah HTTPS embed YouTube (`/embed/ID`) atau Vimeo (`player.vimeo.com/video/ID`); YouTube dirender melalui domain `www.youtube-nocookie.com`. Materi demo bawaan belum memiliki gambar/video. Tombol Tandai selesai menulis progres lewat store, menahan klik ganda, menampilkan kegagalan penyimpanan, dan nonaktif setelah sukses. Progres tetap ada setelah refresh dan keluar akun.

Profil membaca identitas dari store auth, menampilkan status persetujuan sesuai `consentAt`, informasi bantuan, serta keluar berkonfirmasi di mobile. Profil tidak mengumpulkan atau mengubah persetujuan penelitian.

## Penyimpanan dan sesi

Semua key diawali `sehat-bersama:`. Database mock versi 1 disimpan di `mock-db` pada localStorage. Sesi hanya menyimpan `userId`, pada localStorage untuk Remember me atau sessionStorage untuk sesi biasa. Role dipulihkan dari data pengguna. Registrasi membuat responden tanpa otomatis login; kredensial mock menggunakan digest SHA-256 dengan ID pengguna, bukan kata sandi polos. Ini bukan mekanisme autentikasi produksi.

Draft menggunakan key `draft:{userId}:{surveyId}` di localStorage. Draft divalidasi sebelum disimpan dan ketika dipulihkan, dihapus setelah kiriman, dan seluruh draft aplikasi dihapus saat keluar atau berganti akun. Kegagalan akses storage dan JSON rusak dilaporkan sebagai error; data tidak diam-diam direset. Sesi tetap dianggap belum pulih apabila pemulihan gagal, sehingga dapat dicoba kembali.

Untuk memulai demo dari awal, hapus key berawalan `sehat-bersama:` melalui browser DevTools. Tindakan ini menghapus akun registrasi mock, progres, draft, dan kiriman pada browser tersebut.

## Aturan service

Service async memakai delay buatan 150 ms. Pre-test membuka detail dan penyelesaian materi; semua materi harus selesai sebelum post-test terbuka. Penyelesaian materi idempoten. Kiriman kuesioner memvalidasi semua jawaban dan menghitung ulang skor, bukan menerima skor dari pemanggil. Perubahan atau penghapusan kuesioner yang sudah memiliki kiriman ditolak; untuk demo terdapat satu kuesioner per jenis tahap.

Store menahan klik kirim ganda dan mengabaikan hasil pemuatan lama setelah reset atau pemuatan baru. Perubahan pengguna membersihkan state materi dan kuesioner. Service menolak kiriman kedua untuk pasangan pengguna dan kuesioner. Pemeriksaan dan penulisan mock berlangsung tanpa await di antaranya dalam satu tab; Web Storage tidak menyediakan transaksi lintas tab. Backend nantinya wajib memakai transaksi serta unique constraint untuk kiriman.

Admin membaca ringkasan dan hasil, serta dapat menyimpan atau menghapus materi dan kuesioner melalui `adminService`. Service ini memeriksa role sesi mock. Jawaban dan skor mock tersedia di browser: pemeriksaan role maupun kunci tahap di frontend bukan pengamanan untuk data nyata. Jangan gunakan boilerplate mock ini untuk data responden asli.

## Util dan pemeriksaan

`validation.ts` memvalidasi form; `scoring.ts` menghitung skor bulat 0–100 dan menolak jawaban tidak lengkap atau skor tidak valid; `csv.ts` menghasilkan CSV UTF-8 dengan BOM, escaping, dan netralisasi formula pada sel teks. Nilai numerik negatif tetap numerik agar selisih skor dapat diekspor.

Jalankan `npm run test:unit`, `npm run lint`, dan `npm run build`. Jika server Ionic sudah berjalan, gunakan `PLAYWRIGHT_BASE_URL=http://localhost:8100 npm run test:e2e` agar Playwright memakai server tersebut. Tanpa variabel itu, Playwright menjalankan server test sendiri pada port 5173.
