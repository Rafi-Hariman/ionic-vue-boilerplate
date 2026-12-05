# Rencana backend Supabase

Dokumen desain untuk integrasi berikutnya; belum ada SDK, migrasi, proyek Supabase, endpoint, atau policy yang diterapkan. Kontrak mock dijelaskan di [data-layer.md](data-layer.md). Backend asli berada di luar implementasi boilerplate ini.

## Model data yang direncanakan

| Tabel | Data dan batasan utama |
| --- | --- |
| `profiles` | `id` UUID merujuk `auth.users`, nama, email tampilan, role `respondent/admin`, `consent_at` nullable. Email login bersumber dari Auth. |
| `materials` | ID, judul, kategori, menit positif, isi, URL gambar/video opsional, urutan. |
| `surveys` | ID, tahap `pretest/posttest`, judul, menit positif. Satu tahap aktif per penelitian; model versi diperlukan sebelum mengganti soal yang telah dijawab. |
| `questions` | ID, survey ID, teks, urutan. |
| `options` | ID, question ID, label, urutan. Respons responden tidak memuat skor. |
| `private.option_scores` | Option ID dan skor nonnegatif; schema tidak diekspos Data API. Hanya proses penilaian dan admin berwenang dapat mengaksesnya. |
| `submissions` | ID, user ID, survey ID/versi, skor 0–100 dari server, timestamp server; unique `(user_id, survey_id)`. |
| `submission_answers` | Submission ID, question ID, option ID; satu jawaban per soal, relasi memastikan opsi milik soal pada versi yang dikirim. Dipetakan ke `answers` pada kontrak frontend. |
| `material_progress` | User ID, material ID, timestamp server; unique `(user_id, material_id)`. |

Foreign key dan validasi database melengkapi validasi input. Nama schema di atas adalah usulan, bukan tabel yang sudah tersedia. Pengumpulan persetujuan membutuhkan alur tersendiri dengan versi informasi penelitian, waktu persetujuan, dan aturan penarikan; `consent_at` sendiri belum cukup untuk membuktikan persetujuan yang sah.

## Otorisasi

Aktifkan RLS pada semua tabel yang diekspos, tetapkan grants minimum secara eksplisit, dan tolak akses anonim ke data penelitian. RLS membatasi baris; grants kolom, proyeksi respons, serta schema private melindungi kolom rahasia.

| Data/aksi | Responden | Admin |
| --- | --- | --- |
| Profil | Membaca profil sendiri; hanya field profil yang diizinkan dapat diubah | Membaca daftar responden untuk penelitian yang dikelola |
| Materi dan pertanyaan | Membaca konten yang sudah terbuka menurut tahap | CRUD konten; soal dengan kiriman terkunci |
| Skor opsi/kunci | Tidak memiliki akses | Hanya melalui layanan admin yang diotorisasi |
| Progres | Membaca sendiri; menandai selesai melalui operasi tervalidasi | Membaca progres dalam lingkup penelitian |
| Kiriman/jawaban | Mengirim satu kali melalui operasi server; membaca hasil sendiri sesuai kebijakan tampilan skor | Membaca hasil dan mengekspor dalam lingkup penelitian |

Jangan izinkan pengguna menulis `role`, user ID pemilik, skor, atau timestamp otoritatif. Pembuatan profil melalui proses terpercaya selalu menetapkan role responden. Peningkatan role hanya melalui operasi administratif terpercaya; role tidak diambil dari metadata yang bisa diubah pengguna. Pilihan implementasi ialah tabel keanggotaan yang terlindungi atau custom claims terpercaya. Menyembunyikan tombol admin dan guard frontend hanya membantu navigasi.

Untuk beberapa penelitian, tambahkan `study_id`, keanggotaan admin, dan scope pada seluruh policy/query/ekspor sebelum membuka akses. Boilerplate sekarang hanya memodelkan satu penelitian; jangan menganggap role admin otomatis boleh membaca semua studi pada integrasi mendatang.

## Pengiriman dan penilaian server

Sediakan RPC transaksi atau endpoint server yang menerima survey ID/versi dan pasangan question–option saja. Ambil user ID dari sesi terverifikasi. Operasi memeriksa role, kepemilikan, pre-test, seluruh progres materi sebelum post-test, kelengkapan jawaban, keanggotaan opsi, serta belum adanya kiriman. Hitung skor `round(total skor pilihan / total skor maksimum per soal × 100)` dengan penyebut positif, lalu tulis kiriman/jawaban dalam satu transaksi. Unique constraint menangani permintaan ganda, retry, dan balapan antarperangkat. Jangan menerima skor hasil hitung browser.

Perubahan soal dan pengiriman harus memakai protokol penguncian transaksi yang sama pada survey agar pengecekan “belum ada kiriman” tidak berlomba dengan kiriman baru. Setelah kiriman pertama, tolak perubahan/penghapusan seluruh struktur soal dan skor. Backend juga memvalidasi transisi tahap pada akses URL langsung dan mutasi.

Kembalikan DTO khusus responden tanpa `Option.score` maupun kunci tersembunyi dalam JSON/bundle. Kontrak `Survey` mock saat ini membawa skor sehingga perlu dipisah menjadi DTO responden dan DTO admin saat integrasi. `showScoreToRespondent=false` harus ditegakkan pada respons server juga, bukan hanya rendering UI. Kredensial mock dan database browser tidak dimigrasikan menjadi autentikasi produksi.

## Kunci, sesi, dan verifikasi

Frontend kelak hanya memakai project URL dan publishable key yang sesuai, bersama sesi Supabase Auth. Secret/service role key berada di server saja, tidak pernah di `VITE_*`, repository, log, atau bundle. Kunci server yang melewati RLS tidak menggantikan pemeriksaan user, role, dan lingkup penelitian pada endpoint. Draft saat ini lokal dan dihapus saat logout; kebijakan penyimpanan data sensitif, retensi, ekspor, audit akses, dan penghapusan harus ditentukan sebelum penggunaan nyata.

Sebelum integrasi dinyatakan siap, uji dengan akun anonim, dua responden berbeda, dan admin: penolakan baca silang, perubahan role/skor, bypass tahap, akses kunci, kiriman ganda paralel, balapan perubahan soal, hasil tersembunyi, dan ekspor di luar lingkup. Uji query/RPC terhadap database nyata setelah migrasi; pengujian mock tidak membuktikan RLS bekerja.

## Referensi

Dokumentasi resmi ditinjau pada 5 Desember 2026. Verifikasi ulang saat implementasi:

- [Supabase changelog](https://supabase.com/changelog.md)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [API keys](https://supabase.com/docs/guides/api/api-keys)
