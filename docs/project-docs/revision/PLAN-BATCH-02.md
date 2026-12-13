# Rencana batch 02 — Instrumen dan kelanjutan alur demo TAMARA

Status: disetujui pengguna melalui pesan “setuju”; implementasi kode tersedia. Lihat [laporan batch 02](IMPLEMENTATION-BATCH-02.md) untuk hasil, tinjauan source dan keterbatasan. Runtime/visual QA belum dilakukan sesuai instruksi pengguna. Basis: branch `design/client-bold-v3` beserta perubahan lokal existing. Menggunakan `design-thinking` dan `ui-ux-pro-max` sesuai instruksi pengguna. Bagian masalah dan scope berikut menyimpan baseline rencana sebelum implementasi.

## Masalah yang ditemukan

- `TestPage.vue` masih mengambil tiga soal pilihan ganda fixture dari `learningContent.questions`. Belum mendukung bagian sikap maupun skor sikap.
- `LearningState.pre/post` hanya angka; admin/CSV belum membedakan hasil pengetahuan dan sikap atau menyimpan submission terstruktur.
- E-poster hanya placeholder tanpa penyelesaian, sehingga peserta baru belum bisa mencapai pilihan simulasi setelah tiga media.
- Login masih demo. Firebase SDK, Firestore dan trusted API belum tersedia di repo. Firebase MCP belum memiliki active project untuk workspace. Batch ini tetap memakai layanan presentasi existing; integrasi backend menjadi fase terpisah setelah target project ditentukan.

## Scope yang diusulkan

1. **Instrumen development J06/J15:** gunakan persis 10 soal pengetahuan dan 10 pernyataan sikap beserta kunci/skoring dari `POSTEST.md` untuk pretest/posttest sesuai persetujuan pengguna terdahulu. Urutan sumber dipertahankan, tanpa randomisasi. Penanda `(U)` tidak ditampilkan pada responden.
2. **UX pengisian:** satu soal/pernyataan per layar, dua bagian bernama Pengetahuan dan Sikap, progres, pilihan besar, navigasi kembali, validasi jawaban lengkap dan dialog kirim final. Penanda development tetap jelas. Tidak membocorkan kunci atau mengubah kebijakan visibilitas skor responden existing.
3. **Submission lokal terstruktur:** simpan versi instrumen, jawaban, waktu submit lokal, jumlah benar/skor pengetahuan 0–100 dan skor sikap 10–40 secara terpisah melalui service/store existing. Dua skor tidak digabungkan. Cegah kirim ulang di layanan demo; tidak mengklaim otorisasi atau timestamp server. Angka pre/post existing tetap sebagai skor pengetahuan untuk kompatibilitas alur lama; sampel lama tidak diberi hasil sikap rekaan.
4. **E-poster dummy J11/J12:** tampilkan placeholder desain berlabel development tanpa mengarang materi medis. Konfirmasi manual bahwa peserta sudah meninjau dummy memungkinkan penyelesaian media pada demo. Tidak ada completion otomatis saat membuka halaman; konfirmasi dummy tidak menjadi bukti membaca aset final. Siapkan penggantian sumber e-poster melalui layanan konten.
5. **Admin J16:** tampilkan pengetahuan dan sikap terpisah, jawaban/waktu submit yang tersedia, dan kolom CSV yang sesuai. Data fixture lama yang tidak memiliki submission menampilkan status tidak tersedia.
6. Sinkronkan dokumentasi batch dan status job berdasarkan bukti source. Sesuai instruksi pengguna, tidak menjalankan tests, typecheck, lint, build, dev server, atau browser. Tidak menandai job `DONE` tanpa validasi yang diminta backlog.

## Peta perubahan minimal

| File | Perubahan yang direncanakan |
| --- | --- |
| `src/services/assessments.ts` (baru) | Instrumen development bertipe, validasi/skoring dari sumber, tipe submission. |
| `src/services/learning.ts` | Hubungkan instrumen dan konten dummy; tambahkan submission terstruktur pada state demo dan aksi layanan. |
| `src/stores/learning.ts` | Aksi draft/submit melalui layanan dan status media demo. |
| `src/views/v3/TestPage.vue` | Dua bagian, satu item per layar, submit lengkap dan penanganan state. |
| `src/views/v3/MediaPage.vue` | Pratinjau e-poster dummy dan konfirmasi eksplisit dalam mode demo. |
| `src/views/v3/AdminPage.vue` | Hasil terpisah, detail jawaban/waktu lokal dan ekspor konsisten. |
| `src/theme/client.css` | Penyesuaian komponen tes/poster dengan token existing; minimum touch target 44px. |
| `docs/project-docs/revision/JOBS.md` dan laporan batch | Catatan implementasi, sumber, batas data demo dan pekerjaan backend berikutnya. |

## Batas fase

Tidak menambah library, tidak mengganti Ionic Vue/iframe/shell, tidak mengganti ikon TAMARA yang sedang direview. Tidak membuat proyek Firebase, melakukan deployment, mengaktifkan Gemini, atau mengganti mock menjadi backend produksi pada fase ini. Progress masih memori sesuai layanan existing; refresh penuh belum dijanjikan mempertahankan draft/submission.

## Dasar desain dan review

Kebutuhan pengguna yang dituju: mengetahui bagian yang sedang dijawab dan dapat meninjau jawaban sebelum kirim. Ini sintesis brief, bukan hasil riset pengguna baru. Reuse kartu, tipografi, warna, dan pola konfirmasi existing agar perbaikan tidak memperluas redesign.

Tinjauan kode yang direncanakan: penilaian pengetahuan dari kunci sumber, reverse scoring sikap nomor 3/7, semua jawaban wajib sebelum submit, akun/jenis tes tidak berubah saat dialog terbuka, submission duplikat ditolak, posttest memeriksa syarat, dan fixture lama tidak mendapat skor sikap palsu. Runtime/visual QA tetap belum dilaksanakan sesuai instruksi pengguna.
