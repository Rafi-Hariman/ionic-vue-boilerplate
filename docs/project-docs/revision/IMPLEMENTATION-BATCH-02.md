# Revisi batch 02 — Instrumen dan kelanjutan alur demo TAMARA

Tanggal: 12 Desember 2026. Branch: `design/client-bold-v3`, termasuk perubahan lokal existing. [Rencana batch 02](PLAN-BATCH-02.md) disetujui pengguna melalui pesan “setuju”. Status: implementasi kode tersedia; validasi runtime dan visual belum dilakukan. Job terkait tetap `IN_PROGRESS` karena persyaratan backend dan QA belum terpenuhi.

## Keputusan dan pendekatan desain

- Menggunakan skill `design-thinking` dan `ui-ux-pro-max` sesuai instruksi pengguna. Kebutuhan yang dituju: responden memahami bagian yang sedang dijawab, dapat memeriksa jawaban sebelum kirim, dan mengetahui bahwa e-poster masih dummy. Ini sintesis brief dan source, bukan hasil riset atau usability testing baru.
- Mempertahankan satu item per layar, dua bagian bernama Pengetahuan dan Sikap, opsi besar, navigasi kembali, fokus judul setelah berpindah soal, serta konfirmasi final. Reuse komponen, token, dan pola konfirmasi existing; tidak menambah library atau mengganti arsitektur.
- Instrumen development mengikuti `POSTEST.md`: urutan, pertanyaan, pilihan dan skoring sumber. Instrumen yang sama digunakan untuk pretest dan posttest sesuai persetujuan pengguna terdahulu. Penanda `(U)` dihapus pada tampilan responden.
- Skor responden tetap mengikuti kebijakan existing `appConfig.showScoreToRespondent: false`. Tampilan pertanyaan tidak menerima kunci maupun penanda reverse. Kunci dan perhitungan masih ada di bundle frontend demo; belum menjadi perlindungan instrumen produksi.
- E-poster tetap dummy berlabel development. Konfirmasi manual hanya menyelesaikan langkah demo, bukan bukti membaca aset final.

## Peta perubahan

| File | Perubahan |
| --- | --- |
| `src/services/assessments.ts` | Instrumen 10 pengetahuan + 10 sikap, validasi jawaban, tipe submission, dan skoring demo. Menggantikan tiga soal fixture aktif. |
| `src/services/learning.ts` | Instrumen dan konten poster melalui layanan existing, draft berversi, submission terstruktur, aksi draft/submit dan penanda tinjauan dummy. |
| `src/stores/learning.ts` | Delegasi draft/submit ke service, prasyarat pretest pada kelengkapan media, dan pembersihan data saat load gagal. |
| `src/views/v3/TestPage.vue` | Dua bagian, satu item per layar, progres jawaban, lanjut draft, navigasi kembali, konfirmasi final, error dan penguncian saat submit. |
| `src/views/v3/MediaPage.vue` | Susunan e-poster dummy, checkbox setelah pratinjau, konfirmasi eksplisit, error/retry, serta perlindungan konteks dialog media. |
| `src/components/v3/AssessmentResult.vue` | Komponen detail hasil admin melalui props; skor terpisah, waktu lokal, versi, jawaban, status kosong dan fixture lama. |
| `src/views/v3/AdminPage.vue` | Ringkasan pengetahuan/sikap, detail submission, perbandingan versi yang sama, serta CSV dengan skor/jawaban/waktu terpisah. |
| `src/theme/client.css` | Styling bagian instrumen, detail hasil dan susunan poster dummy menggunakan token existing; summary jawaban memiliki target minimum 44px. |

## Instrumen dan kontrak data lokal

Versi aktif: `tamara-development-knowledge-attitude-v1`, dengan `developmentOnly: true`. Pertanyaan berindeks 0–19; nilai jawaban berindeks 0–3. Indeks 0–9 untuk pengetahuan, 10–19 untuk sikap. Urutan tetap tanpa randomisasi.

- Pengetahuan: kunci sesuai sumber **B, C, D, A, D, B, A, C, C, A**. Benar bernilai satu, salah nol. `knowledgeScore = knowledgeCorrect / 10 × 100`.
- Sikap: pilihan SS, S, TS, STS. Favorable bernilai 4, 3, 2, 1; pernyataan nomor 3 dan 7 dibalik menjadi 1, 2, 3, 4. Total rentang **10–40**.
- Kedua skor disimpan terpisah dan tidak dijumlahkan. `pre/post` tetap alias skor pengetahuan untuk kompatibilitas alur existing.

Setiap `LearningState.submissions.pretest/posttest` bernilai `null` sebelum submit atau berisi:

| Field | Isi |
| --- | --- |
| `instrumentVersion`, `type` | Versi instrumen dan jenis pretest/posttest. |
| `answers` | Salinan 20 jawaban menurut indeks item dan pilihan. |
| `submittedAt` | ISO timestamp dari perangkat ketika submit. Bukan waktu server. |
| `knowledgeCorrect`, `knowledgeTotal`, `knowledgeScore` | Jumlah benar, total 10, dan skor 0–100. |
| `attitudeScore`, `attitudeMin`, `attitudeMax` | Skor sikap, batas 10 dan 40. |

Layanan mewajibkan tepat 20 jawaban valid, menolak draft berbeda versi dan pengiriman ulang. Draft/submit posttest memeriksa pretest, kelengkapan tiga media, keputusan simulasi dan jadwal berdasarkan jam perangkat. Aksi `save` generik mempertahankan skor, submission dan draft yang dicatat layanan agar pembaruan presentasi lain tidak menimpanya. Ini pembatas perilaku demo, bukan otorisasi atau jaminan integritas server.

Dialog menangkap akun dan jenis tes/media, memeriksa konteks setelah konfirmasi, dan ditutup ketika halaman ditinggalkan atau konteks berubah. Kontrol pengiriman dinonaktifkan selama proses untuk menghindari dialog berulang.

## E-poster dummy

Konten dummy disediakan melalui `learningContent.poster`; isinya hanya label area susunan desain tanpa materi medis rekaan. Checkbox menyatakan bahwa peserta sudah meninjau dummy hingga akhir dan memahami materi final belum tersedia. Tombol kemudian meminta konfirmasi kedua sebelum completion demo dicatat.

Tidak ada completion otomatis saat halaman dibuka maupun klaim deteksi scroll akhir. Penyelesaian ini menyimpan `posterCompletion: 'demo-placeholder'`, ditampilkan dalam detail admin dan CSV. Fixture lama yang sudah memiliki flag poster tetap tidak diberi penanda tinjauan baru. Aset final dan aturan validasinya tetap menunggu fase berikutnya.

## Admin dan CSV

Admin menampilkan pengetahuan pre/post dan sikap pre/post secara terpisah. Detail berisi jumlah benar, versi, waktu perangkat yang ditampilkan dalam WIB, serta 20 jawaban saat versinya cocok. Selisih pengetahuan dan sikap hanya muncul jika kedua submission memiliki versi yang sama; selisih nol berlabel “Tidak mengalami perubahan (0)”.

Fixture lama mempertahankan angka existing, dengan penjelasan bahwa jawaban, jumlah benar, skor sikap dan waktu submit tidak tersedia. Tidak dilakukan migrasi rekaan atau perbandingan dengan instrumen baru.

File `tamara-data-development.csv` memiliki 62 kolom:

- Delapan kolom dasar: nama, email, modul, video, poster, bukti poster, simulasi, jadwal ISO.
- Masing-masing 27 kolom pretest/posttest: status data (`development`, `fixture-lama`, `belum-submit`), versi, skor pengetahuan, jumlah benar, total soal pengetahuan, skor sikap, waktu submit ISO perangkat, serta 20 teks jawaban.
- Detail fixture lama dikosongkan; teks jawaban hanya dipetakan untuk versi instrumen aktif. Jadwal/waktu submit mempertahankan zona pada ISO, bukan seluruhnya diformat WIB dalam CSV. BOM UTF-8, CRLF dan escaping CSV/formula existing dipertahankan. Transkrip tidak disertakan.

## Tinjauan sumber dan batas validasi

- Ditinjau langsung terhadap `POSTEST.md`: 10 pertanyaan dan opsi pengetahuan, 10 pernyataan sikap, kunci, item reverse 3/7, rentang skor dan penghilangan penanda peneliti pada UI.
- Ditinjau pada source: kewajiban semua jawaban, penolakan duplikat, pemisahan skor, pembatasan posttest, perlindungan konteks dialog, data kosong/fixture lama, serta kesesuaian urutan header dan nilai CSV.
- Format source dirapikan menggunakan Prettier. Sesuai instruksi pengguna, **tidak menjalankan tests, typecheck, lint, build, dev server, browser, screenshot atau rekaman**. Tidak mengklaim kode lolos eksekusi, tampilan mobile, aksesibilitas atau download CSV sudah teruji.
- Progress, draft, submission dan completion tetap **in-memory demo**, hilang ketika full reload. Tidak ada persistensi, Firebase Auth/Firestore, trusted API, timestamp server, maupun Gemini dalam batch ini.
- Tes existing masih memuat asumsi UI/fixture lama dan perlu penyesuaian pada fase QA. Tidak diubah atau dijalankan pada batch ini.
- Integrasi backend dan validasi visual/runtime merupakan pekerjaan terpisah. Tidak ada job ditandai `DONE` hanya berdasarkan tinjauan source.

## Sinkronisasi dokumentasi

Status aktual dicatat pada `JOBS.md`; rencana batch, changelog, indeks dan tautan laporan batch 01 diperbarui. Laporan batch 01 tetap menjadi catatan historis; batas tiga soal dan e-poster di laporan tersebut digantikan oleh implementasi batch ini.
