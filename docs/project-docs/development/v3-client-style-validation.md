# Konversi gaya client V3

> **Kelanjutan batch 03:** default demo kini persisten di browser. Integrasi Firebase Google, Firestore/Vercel API dan Gemini tersedia pada source, belum diaktifkan atau diverifikasi runtime. [Laporan batch 03](../revision/IMPLEMENTATION-BATCH-03.md) dan [setup backend](../revision/BACKEND-SETUP.md) menjelaskan kondisi aktual. Klaim hasil pengujian di laporan historis berikut bukan bukti kelulusan revisi batch 01–03.

> **Revisi aktif — 12 Desember 2026:** navigasi responden sekarang kontekstual tanpa sidebar/bottom tabs; `/app/stages` dialihkan ke Beranda. Flipbook dipindahkan dari Beranda ke halaman Modul dan memakai konfirmasi selesai di parent. Login berbahasa Indonesia dan tetap jelas berstatus demo. Admin memakai permukaan clean dengan statistik sebelum tindakan prioritas. Bagian laporan V3 di bawah merupakan catatan historis, bukan spesifikasi navigasi aktif. Rincian implementasi dan batasan: [batch pertama revisi](../revision/IMPLEMENTATION-BATCH-01.md). Pengujian batch ini tidak dijalankan sesuai instruksi pengguna.

> **Kelanjutan batch 02:** instrumen aktif memakai 10 pengetahuan + 10 sikap dari dokumen klien. Konfirmasi tinjauan e-poster dummy dapat melanjutkan demo. Detail submission admin dan CSV tersedia pada source; data tetap dalam memori. Lihat [laporan batch 02](../revision/IMPLEMENTATION-BATCH-02.md). Catatan fixture dan e-poster di bawah menyimpan kondisi historis sebelum revisi; runtime/visual QA batch 02 belum dijalankan.


Branch: `design/client-bold-v3`. Lingkup: antarmuka Ionic Vue yang clickable, tanpa backend/OAuth/AI nyata. Mode terang memakai krem `#FFF6E5`, indigo `#1B1F4B`, kartu putih ber-outline dan shadow offset. Font Fredoka/Nunito disimpan lokal di `public/fonts`, beserta lisensi OFL.

## Keputusan yang diterapkan

- Lima tab responden: Beranda, Tahapan, Materi, Hasil, Akun. Semua submenu tersedia sebagai route terpisah. Sidebar desktop menyediakan tautan eksplisit.
- Login mengikuti komposisi editorial opsi 2, satu CTA Google indigo. Klik membuka input email untuk memilih identitas dummy, kemudian redirect; bukan popup atau autentikasi Google asli.
- `admin@gmail.com` mengaktifkan area admin dummy. Email lain menjadi responden. Ini allowlist presentasi di service, bukan otorisasi produksi.
- Empat menu utama admin: Dashboard, Data Pengguna, Hasil Tes, Ekspor Data. Kode Konten lama tetap tersedia di `/admin/content` untuk menjaga pekerjaan sebelumnya.
- Semua halaman V3 dibungkus IonPage melalui PageFrame, memakai lifecycle Ionic, service/store, dan token tema. Tidak ada UI library atau dependency paket baru.

## Rute aktif

| Menu             | URL                     |
| ---------------- | ----------------------- |
| Login            | `/login`                |
| Beranda          | `/app/home`             |
| Tahapan          | `/app/stages`           |
| Pretest          | `/app/pretest`          |
| Materi           | `/app/materials`        |
| Modul interaktif | `/app/materials/module` |
| Video            | `/app/materials/video`  |
| E-poster         | `/app/materials/poster` |
| Simulasi AI      | `/app/simulation`       |
| Posttest         | `/app/posttest`         |
| Hasil            | `/app/results`          |
| Akun             | `/app/account`          |
| Dashboard admin  | `/admin/overview`       |
| Data Pengguna    | `/admin/respondents`    |
| Hasil Tes        | `/admin/results`        |
| Ekspor           | `/admin/export`         |

## Design thinking per menu

Kebutuhan bersumber dari spesifikasi V3 dan feedback visual client; belum ada wawancara atau usability testing nyata. Alternatif untuk navigasi adalah tiga versus lima tab; lima dipilih pengguna setelah pembahasan. Alternatif halaman padat versus progressive disclosure diselesaikan dengan satu tindakan utama, detail peserta dalam modal, dan satu soal per langkah.

| Menu          | Hipotesis kebutuhan dan keputusan                                   | Pemulihan / tugas validasi                                                           |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Login         | Satu tindakan masuk; panel editorial dan pemilih email setelah klik | Email invalid, gagal storage, keyboard dan role redirect                             |
| Beranda       | Mengetahui langkah berikutnya tanpa menafsirkan seluruh alur        | Progres nol dan CTA sesuai tahap; dekorasi disembunyikan di ponsel kecil             |
| Tahapan       | Mengetahui alasan terkunci                                          | Daftar berurutan dan tautan prasyarat; temukan posttest tanpa bantuan                |
| Materi        | Mengenali tiga media wajib dan statusnya                            | Label status, pretest belum selesai, kembali dari media                              |
| Modul         | Membaca potongan yang pendek dan kembali ke unit                    | Daftar isi dan tombol terlihat; semua unit dibuka sebelum konfirmasi                 |
| Video         | Memutar atau membuka sumber saat embed gagal                        | Fallback tab baru; konfirmasi menonton akhir oleh pengguna                           |
| E-poster      | Mengetahui materi yang belum tersedia                               | Placeholder tidak memberikan status selesai; kembali ke materi                       |
| Simulasi      | Berlatih tanpa data nyata atau memilih melewati                     | Peringatan privasi, input kosong/panjang, konfirmasi lewati; respons terstruktur     |
| Posttest      | Memahami syarat dan waktu buka                                      | Alasan terkunci, jadwal belum ada, WIB, jam frontend diperbarui saat halaman terbuka |
| Hasil         | Mengetahui rangkaian selesai tanpa diagnosis/kompetisi              | Hasil belum tersedia; skor mengikuti konfigurasi; materi tetap dapat dibuka          |
| Akun          | Mengenali identitas dan keluar pada perangkat bersama               | Email sendiri, penjelasan data, konfirmasi keluar                                    |
| Dashboard     | Memindai kesiapan peserta                                           | Angka nol, peserta siap, tautan tindakan                                             |
| Data Pengguna | Menemukan peserta dan mengatur jadwal                               | Cari/filter kosong; prasyarat, input tanggal invalid; larangan ubah posttest selesai |
| Hasil Tes     | Membaca pre/post tanpa tabel melebar                                | Kartu mobile, kolom desktop, skor nol dan belum ada                                  |
| Ekspor        | Mengetahui isi data sebelum unduh                                   | CSV UTF-8/BOM, escape formula, kosong, status unduhan; tanpa transkrip               |

## Batas presentasi

- Session login dummy memakai service storage template yang sudah ada. Progres V3, jawaban, percakapan, dan jadwal disimpan di memori proses browser dan hilang ketika halaman direload. Tidak ada sinkronisasi lintas perangkat.
- Akun `rina@example.test` membuka profil fiktif siap dijadwalkan; `dewi@example.test` membuka profil fiktif selesai. Alamat lain mulai dari awal. Ini data presentasi, bukan data penelitian.
- E-poster belum disediakan; alur peserta baru berhenti secara benar pada prasyarat tersebut. Tidak ada tombol yang mengklaim aset placeholder selesai.
- Isi modul ringkas belum merupakan materi akademik final. Soal diberi label development sesuai spesifikasi. Respons chat terstruktur, bukan penilaian AI.
- Embed Drive tidak menyediakan deteksi akhir video pada lapisan ini; penyelesaian memakai konfirmasi pengguna. Pemutaran sumber eksternal bergantung izin sumber.
- Jadwal menggunakan waktu perangkat untuk prototype, bukan jam server. Waktu input admin ditafsirkan sebagai WIB.
- Suite E2E template lama masih mengasumsikan login password, empat tab, serta storage progres lama; bukan bukti regresi untuk alur V3 yang berubah. Pengujian baru: `tests/e2e/client-v3.spec.ts`.

## Verifikasi

Hasil eksekusi 12 Desember 2026:

- `npm run build`: lulus; peringatan existing chunk utama >500kB dan config Vite `__dirname` tetap ada.
- `npm run test:unit`: 34 test lulus.
- `npx playwright test tests/e2e/client-v3.spec.ts --workers=1`: 4 test lulus. Mencakup pretest, pembaca modul, e-poster belum tersedia, tab, admin schedule readiness, CSV download, email allowlist, keyboard login, serta posttest setelah jadwal admin dan akses ulang materi.
- Browser diuji pada 360/390/768/1280px; screenshot login, Beranda, dan admin ditinjau. Tidak ada overflow dokumen pada viewport yang diuji. Belum pengujian pengguna nyata atau sertifikasi WCAG.
- ESLint source dan pengujian V3: lulus. `npm run lint` penuh terhenti oleh empat unused variable pada file existing `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; file tersebut tidak diubah.
- Typecheck E2E dan format TypeScript/Vue diperiksa terpisah.

Screenshot Playwright berada pada `test-results/client-*.png` (artefak lokal, diabaikan Git). Suite E2E template lama belum dimigrasikan atau dijalankan sebagai klaim kelulusan V3.


### Komunikasi buku di Beranda

`FlipbookEmbed.vue` membuka MessageChannel ke iframe sandbox `public/flipbook/index.html`. Parent mengirim `restore` dan `navigate`; iframe mengirim `ready`, `progress`, dan `scroll`. Port hanya diterima iframe dari `window.parent`; payload progres divalidasi service Vue. Iframe tetap hanya memiliki `allow-scripts` (origin opaque), sehingga transfer port awal memakai targetOrigin `*`, tanpa data akun. Listener dan port ditutup saat halaman Ionic ditinggalkan atau komponen dilepas.

`src/stores/flipbook.ts` dan `src/services/flipbook.ts` menyimpan posisi halaman, halaman dikunjungi, misi selesai, serta maksimal 200 log posisi/misi per akun di memori. Data bertahan selama aplikasi terbuka dan terpisah antar akun; refresh menghapusnya. Saat iframe dimuat ulang, posisi dan lencana dipulihkan, sedangkan jawaban latihan/input nama tetap lokal di iframe. Isi input bebas tidak dikirim ke Vue. Progres ini terpisah dari penyelesaian modul pada alur riset; membaca buku di Beranda tidak melewati prasyarat pretest.

Guliran vertikal mengonsumsi ruang isi halaman buku terlebih dahulu. Sisa delta diteruskan ke scroll element IonContent lewat port dan digabung per animation frame. Gesture horizontal dan pinch zoom tidak dicegat. Mode standalone tetap memakai scroll browser biasa ketika tidak ada port.
