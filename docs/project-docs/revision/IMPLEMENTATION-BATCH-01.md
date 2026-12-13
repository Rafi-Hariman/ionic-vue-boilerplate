# Revisi batch 01 — Shell, guided journey, flipbook, dan copy login

Tanggal: 12 Desember 2026. Baseline: `design/client-bold-v3`, termasuk perubahan lokal yang sudah ada. Scope: batch pertama yang disetujui pengguna. Status: implementasi kode tersedia; QA eksekusi dan visual belum dilakukan. Tidak menandai seluruh job backlog DONE.

Kelanjutan: [batch 02](IMPLEMENTATION-BATCH-02.md) telah mengganti tiga soal fixture dengan instrumen 20 item dan menambahkan konfirmasi e-poster dummy untuk kelanjutan demo. Keterangan instrumen/poster di bawah mencatat kondisi saat batch 01 selesai.

## Keputusan dan metode

- Nama aplikasi adalah **TAMARA**, sesuai koreksi pengguna. Branding login, nama pada shell/footer, judul browser, dan metadata homescreen menggunakan nama ini; “Modul Interaktif” tetap dapat digunakan sebagai nama jenis materi.
- Gunakan `design-thinking` dan `ui-ux-pro-max` untuk pekerjaan desain/implementasi ini.
- Kebutuhan responden: mengetahui posisi dan tindakan selanjutnya tanpa mencari menu. Kebutuhan admin: menemukan peserta yang perlu dijadwalkan. Ini sintesis spesifikasi dan source, bukan hasil wawancara pengguna.
- Pertanyaan desain: bagaimana mempertahankan karakter buku prototype dan membuat urutan pembelajaran mudah diikuti?
- Pilihan yang diterapkan: navigasi kontekstual dan tahapan bernomor; reuse iframe prototype; token admin clean dengan identitas bersama. Tidak menambah library atau mengganti framework.
- Prototype kode ini perlu menjawab: apakah pengguna dapat menemukan langkah berikutnya, kembali dari aktivitas, membaca buku di mobile, dan memahami konfirmasi selesai? Belum ada usability testing.
- Rekomendasi generik pencarian design-system skill tidak mengganti acuan klien. Warna ungu `#5B3FA6` diambil dari `.cover` prototype, bukan dibuat dari rekomendasi skill. Permukaan admin `#F6F7F9`, divider, radius dan shadow mengacu token branch main.

## Perubahan

| File                                                   | Perubahan dan alasan                                                                                                                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/layout/RespondentShell.vue`            | Outlet Ionic tanpa sidebar/tab bar responden. Shell admin tetap memakai struktur existing.                                                                                      |
| `src/components/layout/SideMenu.vue`, `BottomTabs.vue` | Border memakai token agar mengikuti tema role.                                                                                                                                  |
| `src/components/v3/PageFrame.vue`                      | Tombol kembali kontekstual dan akses keluar; tetap membungkus halaman dengan IonPage/IonContent.                                                                                |
| `src/router/index.ts`                                  | `/app/stages` dialihkan ke Beranda; judul login Indonesia. URL aktivitas lain dipertahankan.                                                                                    |
| `src/views/v3/LearningPage.vue`                        | Beranda dengan satu CTA utama, progress, tahapan, alasan penguncian dan jadwal WIB. Iframe dikeluarkan dari Beranda. Jam tampilan diperbarui selama halaman aktif.              |
| `src/views/v3/MediaPage.vue`                           | Modul memakai iframe existing setelah pretest; akhir buku membuka konfirmasi di parent. Video tetap konfirmasi manual.                                                          |
| `src/services/learning.ts`                             | Label kartu Modul/Video dan metadata lima misi mengikuti viewer yang sekarang digunakan. Fixture empat unit tidak dihapus.                                                      |
| `src/components/v3/FlipbookEmbed.vue`                  | Event versi 1, total halaman tervalidasi, lifecycle/generation guard, timeout/retry, event progress dan request completion.                                                     |
| `public/flipbook/bridge.js`                            | Handshake memeriksa source dan origin parent, pesan berversi, mempertahankan scroll/restore, tombol akhir meminta konfirmasi parent. DOM/CSS/animasi buku tidak dibangun ulang. |
| `src/theme/variables.css`                              | Token ungu prototype dan token role admin, termasuk overlay modal admin.                                                                                                        |
| `src/theme/client.css`                                 | Layout guided journey, affordance tahap aktif, focus existing, reduced-motion tombol, styling admin.                                                                            |
| `src/views/v3/AdminPage.vue`                           | Hero dekoratif dihapus sesuai batch yang disetujui; statistik mendahului tindakan prioritas. Modal menggunakan scope tema admin.                                                |
| `src/views/auth/LoginPage.vue`, `src/services/auth.ts` | Copy login/demo dan validasi email presentasi dalam Bahasa Indonesia.                                                                                                           |

## Kontrak iframe

Iframe tetap `sandbox="allow-scripts"`, sehingga origin iframe opaque. Parent mengirim handshake ke contentWindow iframe dengan target `*` karena keterbatasan origin opaque dan mentransfer MessagePort privat. Iframe memeriksa `event.source === parent`, versi handshake dan `event.origin` terhadap `parentOrigin` yang ditetapkan parent. Ini pembatas komunikasi embed, bukan bukti pembacaan atau otorisasi server.

Semua pesan kanal memiliki `version: 1`:

| Arah            | Event               | Data                                                      |
| --------------- | ------------------- | --------------------------------------------------------- |
| Parent → iframe | `restore`           | `progress` atau null                                      |
| Parent → iframe | `navigate`          | `page` berbasis 1                                         |
| Iframe → parent | `ready`             | `total` dari jumlah halaman buku                          |
| Iframe → parent | `progress`          | `page`, `total`, `visited`, `missions`                    |
| Iframe → parent | `last-page-reached` | `page`, `total`; sinyal informasional                     |
| Iframe → parent | `request-complete`  | Meminta dialog parent; tidak menyelesaikan media langsung |
| Iframe → parent | `scroll`            | `delta` sisa setelah scroll internal                      |

Parent memvalidasi progress terhadap schema dan total handshake, mengaktifkan konfirmasi setelah halaman akhir tercatat dalam visited, dan menyimpan completion melalui store pembelajaran existing setelah pengguna menyetujui dialog. Tidak mengharuskan lima misi selesai untuk completion media; misi tetap aktivitas buku, mengikuti aturan akhir + konfirmasi. Akun/token/hasil tes tidak dikirim ke iframe.

## Validasi dan keterbatasan

- Tinjauan source/diff: alur pretest → modul, pembatasan konfirmasi, pergantian akun saat dialog terbuka, cleanup MessagePort/RAF/timer, navigasi kembali, dan token tema role.
- Sesuai instruksi pengguna, tidak menjalankan test, typecheck, lint, build, dev server, browser, screenshot atau rekaman animasi. Format file dirapikan tanpa menjalankan aplikasi.
- Tidak mengklaim mobile, fidelity animasi, aksesibilitas, routing Ionic atau keamanan produksi sudah teruji. Ukuran QA berikutnya: 360, 390, 768, 1024, 1280, 1440px; keyboard, reduced motion, zoom, nested scroll, back, reload, reconnect.
- Login masih demo email; belum Firebase Google Auth. Progress dan completion V3 masih memori sehingga hilang setelah full reload. Restore iframe berlaku selama sesi aplikasi masih tersimpan di memori.
- Instrumen 10 pengetahuan + 10 sikap belum diterapkan di batch ini; tiga soal fixture existing masih dipakai. Gemini, trusted API, Firestore dan otorisasi server termasuk batch berikutnya.
- E-poster tetap placeholder dan belum dapat diselesaikan. Akibatnya alur akun baru belum dapat mencapai simulasi/posttest melalui tiga media lengkap sampai mekanisme dummy/final e-poster dikerjakan.
- Tes E2E existing masih berasumsi copy Inggris, lima tab, dan iframe di Beranda. Perlu pembaruan pada fase QA; belum diubah atau dijalankan pada batch ini.

## Dokumentasi

Changelog dan laporan validasi V3 diberi catatan revisi aktif. Dokumen foundation lainnya masih menyimpan konteks historis Supabase/tab responden; arah revisi mengacu spesifikasi dalam folder revision dan keputusan pengguna terbaru. Backlog tidak diubah menjadi DONE tanpa bukti validasi yang disyaratkan.
