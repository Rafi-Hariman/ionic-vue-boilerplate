# Prompt: Boilerplate Ionic Vue untuk Web Penelitian Kesehatan

Dokumen ini adalah satu-satunya sumber spesifikasi. Kerjakan sesuai fase.

## 0. Peran dan aturan kerja

Kamu adalah frontend engineer senior Vue dan Ionic. Bangun boilerplate mobile-first yang bisa dipakai ulang untuk web skripsi mahasiswa kesehatan.

Aturan wajib:
1. Baca `package.json`, konfigurasi, dan struktur project sebelum menulis kode. Ikuti versi yang terpasang.
2. Di awal setiap fase, tulis rencana singkat (file yang dibuat dan diubah), lalu **STOP** dan tunggu "lanjut".
3. Di akhir setiap fase, jalankan type-check, lint, test, dan build (sesuai script yang ada). Perbaiki sampai lolos, lalu laporkan hasil sebenarnya.
4. Jangan menambah dependency di luar daftar tanpa izin.
5. Jangan commit atau push tanpa diminta.
6. Jika spesifikasi bertentangan dengan perilaku library, jelaskan dan tanyakan.

## 1. Stack

- Ionic Vue, Vue 3 `<script setup lang="ts">`, TypeScript strict, Vite
- `@ionic/vue`, `@ionic/vue-router`, Ionicons
- Pinia
- `@fontsource/pt-sans` (400, 700)
- Vitest
- Data mock (belum ada backend)
- Target deploy: Cloudflare Pages, output `dist`

Project sudah dibuat dengan `ionic start <nama> blank --type=vue`.

## 2. Isi `AGENTS.md` (buat di Fase 0)

```md
- Vue 3 Composition API dengan <script setup lang="ts">, tanpa Options API
- Import komponen Ionic eksplisit dari @ionic/vue, router dari @ionic/vue-router
- Setiap halaman route dibungkus <IonPage>
- Muat ulang data halaman dengan onIonViewWillEnter
- Komponen tidak mengakses storage atau data mock langsung; lewat store dan src/services
- Warna, radius, dan shadow hanya dari token di src/theme/variables.css
- Mobile-first dari 360px, tanpa scroll horizontal, target sentuh min 44px, font input min 16px
- Teks UI berbahasa Indonesia, kecuali halaman auth yang mengikuti teks Inggris pada screenshot sesuai revisi pengguna.
- Tanpa `any`, tanpa library UI tambahan
- Rencana dulu, tunggu persetujuan, lalu implementasi
```

## 3. Struktur folder

```
src/
  config/        app.ts, navigation.ts
  theme/         variables.css, global.css
  types/         index.ts
  services/      auth.ts, materials.ts, surveys.ts, admin.ts, storage.ts, mock/
  stores/        auth.ts, materials.ts, surveys.ts
  composables/   useDraft.ts, useAsyncState.ts, useToast.ts
  utils/         validation.ts, scoring.ts, csv.ts
  components/
    auth/        AuthLayout, BackButton, PillInput, PasswordInput, PrimaryButton, AuthFooterLink
    app/         PageHeader, NextTaskCard, ProgressSteps, MaterialCard, SurveyCard,
                 OptionCard, StatCard, EmptyState, ErrorState, SkeletonList
    layout/      RespondentShell, AdminShell, SideMenu, BottomTabs
  views/         auth/, respondent/, admin/, NotFoundPage.vue
  router/        index.ts, guards.ts
```

`src/config/app.ts` memuat nama aplikasi (default "Sehat Bersama"), deskripsi, dan flag `allowRegister`, `showScoreToRespondent`. Ganti klien cukup dari config dan theme.

## 4. Design system

Gaya: latar terang, aksen hijau, bentuk pill, bayangan lembut, white space lega. Set `mode: 'md'` pada `IonicVue`. Hanya tema terang; nonaktifkan palet gelap bawaan starter.

### 4.1 Token (`src/theme/variables.css`)

```css
:root {
  --app-brand: #3bb77e;
  --app-brand-pressed: #34a16f;
  --app-brand-strong: #1f7a50;
  --app-brand-soft: rgb(59 183 126 / 0.12);
  --app-text: #010f1c;
  --app-muted: #646464;
  --app-subtle: #939393;
  --app-bg: #f6f7f9;
  --app-canvas: #dfe2e5;
  --app-surface: #ffffff;
  --app-divider: #b9bdc2;
  --app-danger: #c0362c;

  --app-radius-pill: 999px;
  --app-radius-card: 24px;
  --app-radius-frame: 36px;
  --app-shadow-soft: 0 6px 20px rgb(15 23 42 / 0.05);
  --app-shadow-button: 0 10px 22px rgb(15 23 42 / 0.12);
  --app-gutter: 20px;
  --app-field-height: 56px;

  --ion-font-family: 'PT Sans', sans-serif;
  --ion-background-color: var(--app-bg);
  --ion-text-color: var(--app-text);
  --ion-text-color-rgb: 1, 15, 28;
  --ion-color-primary: #3bb77e;
  --ion-color-primary-rgb: 59, 183, 126;
  --ion-color-primary-contrast: #ffffff;
  --ion-color-primary-contrast-rgb: 255, 255, 255;
  --ion-color-primary-shade: #34a16f;
  --ion-color-primary-tint: #4fbe8b;
}
```

`#010F1C`, `#3BB77E`, `#646464`, `#939393` berasal dari style guide. Sisanya turunan.

### 4.2 Tipografi dan jarak

| Elemen | Ukuran / weight |
|---|---|
| Judul auth | 32px / 700 |
| Judul halaman | 24px / 700 |
| Judul bagian | 18px / 700 |
| Isi dan input | 16px / 400, line-height 1.5 (artikel 1.6) |
| Tombol | 17px / 400, tanpa uppercase |
| Keterangan | 14px / 400 |

Jarak antar field 20px, antar kartu 12px, antar bagian 28px, gutter 20px.

### 4.3 Kontras
- `--app-subtle` hanya untuk ikon dan border dekoratif.
- Link teks memakai `--app-brand-strong`.
- Tombol utama mengikuti referensi (teks putih di `--app-brand`). Sediakan token `--app-button-bg` (default `--app-brand`) agar mudah diganti ke `--app-brand-strong` untuk kontras lebih tinggi.
- Teks di kartu hijau memakai `--app-text`.

## 5. Komponen

| Komponen | Spesifikasi |
|---|---|
| `AuthLayout` | `IonPage` + `IonContent`; slot judul, subjudul, form, footer; konten di tengah horizontal |
| `BackButton` | Lingkaran 44px, surface, shadow soft, `chevron-back`, `aria-label="Kembali"`, punya route fallback |
| `PillInput` | Tinggi 56px, pill, surface, tanpa border, padding 24px, ikon kiri 22px, jarak 20px, `v-model`, pesan error di bawah |
| `PasswordInput` | `PillInput` dengan toggle `eye-off-outline` / `eye-outline`, warna `--app-subtle`, `aria-label` |
| `PrimaryButton` | Full width, 56px, pill, shadow button, state loading dan disabled |
| `PageHeader` | Judul, subjudul opsional, tombol kembali opsional, slot aksi |
| `NextTaskCard` | Kartu hijau: label, judul, estimasi, tombol putih |
| `ProgressSteps` | Pre-test, Materi, Post-test; state selesai, aktif, terkunci |
| `MaterialCard` | Thumbnail, judul, durasi, status |
| `SurveyCard` | Judul, jumlah soal, estimasi, badge status |
| `OptionCard` | Radio sebagai kartu min 56px, seluruh area bisa ditekan, aksesibel keyboard |
| `StatCard` | Label dan angka |
| `EmptyState`, `ErrorState` | Ikon, satu kalimat, satu tombol |
| `SkeletonList` | `IonSkeletonText` |

Input fokus memakai ring 2px brand; error memakai ring `--app-danger`. Kartu: surface, radius card, padding 16px, shadow soft, tanpa border.

## 6. Routing dan navigasi

| Route | Halaman | Akses |
|---|---|---|
| `/login`, `/register`, `/forgot-password` | Auth | Tamu |
| `/app/home` | Beranda | Responden |
| `/app/materials`, `/app/materials/:id` | Materi | Responden |
| `/app/surveys` | Daftar kuesioner | Responden |
| `/app/profile` | Profil | Responden |
| `/survey/:id`, `/survey/:id/done` | Mode fokus, tanpa menu | Responden |
| `/admin/overview`, `/admin/respondents`, `/admin/results`, `/admin/content` | Admin | Admin |
| lainnya | 404 | Semua |

Guard: tamu diarahkan ke `/login`; pengguna login tidak bisa membuka halaman auth; role salah diarahkan ke beranda rolenya; `/register` mengikuti `allowRegister`. Tunggu sesi dipulihkan sebelum guard memutuskan.

Menu didefinisikan sekali di `src/config/navigation.ts`.
- Responden: Beranda (`home`), Materi (`book`), Kuesioner (`clipboard`), Profil (`person`)
- Admin: Ringkasan (`stats-chart`), Responden (`people`), Hasil (`document-text`), Konten (`albums`)

Ikon tidak aktif memakai varian `-outline`.

### 6.1 Shell responsif
- `< 992px`: `IonTabs` + `IonTabBar` bawah. Surface, radius atas 24px, shadow soft, tinggi 64px + safe area. Aktif `--app-brand-strong` dengan pill `--app-brand-soft` di belakang ikon.
- `>= 992px`: `IonSplitPane when="lg"` dengan `IonMenu` 264px (swipe dimatikan), tab bar disembunyikan. Item pill 48px. Profil (responden) dan Keluar di bawah.
- Pastikan elemen konten split pane memiliki id yang sama dengan `content-id`. Uji pindah menu, tombol back browser, refresh di route dalam, dan resize.
- Halaman auth dan mode fokus tidak memakai shell.

## 7. Halaman

### 7.1 Auth
- **Login:** judul "Log in", subjudul "Enter your email and password to securely access your account and manage your services.", "Email address", "Password", "Remember me", "Forgot Password", tombol "Login", "Don't have an account? Sign Up here".
- **Create Account:** subjudul "Create a new account to get started and enjoy seamless access to our features.", "Name", "Email address", "Password", "Confirm Password", tombol "Create Account", "Already have an account? Sign In here". Sesuai revisi screenshot, tidak ada checkbox persetujuan pada slicing halaman ini; pengumpulan persetujuan penelitian perlu ditentukan sebelum implementasi alur data asli.
- **Forgot Password:** subjudul "Enter your email address to receive a reset link and regain access to your account.", "Email address", tombol "Continue". Pesan sukses netral, tidak mengungkap apakah email terdaftar.
- Login dan Create Account menampilkan divider, "Or Continue With Account", serta tombol Facebook, Google, dan Apple, sesuai revisi pengguna. Tombol hanya UI, belum integrasi OAuth. Keyboard di desain referensi adalah keyboard bawaan HP.
- `>= 768px`: latar `--app-canvas`, form dalam kartu max 420px, radius frame, padding 32px, tetap bisa di-scroll.
- Validasi auth: email valid, kata sandi min 8, konfirmasi sama. Enter mengirim form. Set `type`, `inputmode`, `autocomplete`, `aria-label`.

### 7.2 Responden
- **Beranda:** sapaan dan avatar; `NextTaskCard`; `ProgressSteps`; 3 materi terbaru.
- **Materi:** pencarian pill, chip kategori, daftar kartu.
- **Detail materi:** kembali, gambar atau video (iframe dimuat setelah ditekan), isi, tombol "Tandai selesai".
- **Kuesioner:** daftar `SurveyCard` dengan status Terkunci, Belum, Draft, Selesai.
- **Isi kuesioner:** tombol tutup, progres "5 dari 20", satu pertanyaan per layar, "Sebelumnya" dan "Lanjut" di footer, wajib dijawab, konfirmasi sebelum kirim.
- **Selesai:** centang, terima kasih, skor jika `showScoreToRespondent`, tombol "Ke Beranda".
- **Profil:** data diri, status persetujuan, bantuan, keluar dengan konfirmasi.

### 7.3 Admin
- **Ringkasan:** jumlah responden, selesai pre-test, selesai post-test.
- **Responden:** pencarian, filter status, tabel.
- **Hasil:** skor pre, post, selisih; ekspor CSV.
- **Konten:** daftar materi dan soal; form tambah, ubah, hapus dengan konfirmasi (pada data mock). Soal yang sudah punya jawaban tidak bisa diubah atau dihapus.

Tabel `<table>` pada `>= 768px`, kartu di bawahnya.

### 7.4 Responsif
| Lebar | Layout |
|---|---|
| < 768px | 1 kolom |
| 768 sampai 991px | Kartu 2 kolom, max 720px |
| >= 992px | Sidebar; responden max 960px; admin max 1200px |

## 8. Data dan logika

```ts
type Role = 'respondent' | 'admin'
interface User { id: string; name: string; email: string; role: Role; consentAt: string | null }
interface Material { id: string; title: string; category: string; minutes: number; body: string; imageUrl?: string; videoUrl?: string }
interface Option { id: string; label: string; score: number }
interface Question { id: string; text: string; options: Option[] }
interface Survey { id: string; type: 'pretest' | 'posttest'; title: string; minutes: number; questions: Question[] }
interface Submission { id: string; userId: string; surveyId: string; answers: Record<string, string>; score: number; submittedAt: string }
interface MaterialProgress { userId: string; materialId: string; completedAt: string }
```

Aturan:
- Alur: pre-test, lalu semua materi, lalu post-test. Tahap berikutnya terkunci sampai tahap sebelumnya selesai, termasuk jika dibuka lewat URL.
- Skor = total skor opsi dibagi skor maksimum, skala 0 sampai 100, dibulatkan.
- Satu kiriman per pengguna per kuesioner. Cegah klik ganda.
- Draft disimpan dengan key `draft:{userId}:{surveyId}`, dipulihkan saat dibuka lagi, dihapus setelah terkirim atau saat keluar.
- Akses storage lewat `services/storage.ts` dengan try/catch.
- "Ingat saya" memakai `localStorage`, selain itu `sessionStorage`. Jangan simpan kata sandi di sesi.
- CSV: UTF-8 dengan BOM, escape koma, kutip, dan baris baru; netralkan sel teks berawalan `=`, `+`, `-`, `@`.
- Service bersifat async dengan delay buatan, dan punya interface yang bisa diganti Supabase tanpa mengubah komponen.

Data contoh: akun `responden@demo.test` dan `admin@demo.test` (kata sandi `demo12345`), 4 materi, pre-test dan post-test masing-masing 5 soal, 8 responden fiktif. Konten kesehatan diberi label "Contoh", bukan saran medis.

Setiap halaman berdata punya state loading, kosong, error dengan "Coba lagi", dan sukses.

## 9. Fase pengerjaan

| Fase | Isi | Selesai jika |
|---|---|---|
| 0 | Audit project, dependency, `AGENTS.md`, struktur folder | Build lolos |
| 1 | Token, font, global CSS, komponen dasar | Tidak ada warna hardcode di komponen |
| 2 | Types, service mock, store, utils dan test | Test validasi, skor, CSV lolos |
| 3 | Auth dan guard | Login dua role berjalan |
| 4 | Shell responsif dan navigasi | Tab bar dan sidebar benar |
| 5 | Beranda, materi, profil | Progres materi tersimpan |
| 6 | Kuesioner mode fokus | Draft, kunci tahap, kirim sekali berjalan |
| 7 | Admin dan ekspor CSV | Tabel dan kartu responsif |
| 8 | QA, `README.md`, `public/_redirects` untuk SPA, `.env.example` | Semua kriteria di bawah terpenuhi |

## 10. Kriteria selesai

- [ ] Type-check, lint, test, dan build lolos
- [ ] Rapi di 360, 390, 768, 1280px tanpa scroll horizontal
- [ ] Refresh di route dalam tetap benar
- [ ] Alur login, pre-test, materi, post-test, hasil admin, ekspor berjalan
- [ ] Navigasi keyboard dan fokus terlihat
- [ ] Field dan tombol tidak tertutup keyboard HP
- [ ] README berisi cara menjalankan, akun demo, cara ganti nama dan warna, struktur folder, deploy

## 11. Di luar lingkup

Backend asli, integrasi login sosial, chat, notifikasi push, mode gelap, offline penuh, build Capacitor.

Tulis `docs/backend-plan.md` (rencana saja) untuk Supabase: tabel sesuai bagian 8, Row Level Security per role, role tidak bisa diubah oleh pengguna, kunci skor tidak dikirim ke responden, skor dihitung di server, service role key tidak pernah ada di frontend. Guard di frontend dan data mock bukan pengamanan, jadi boilerplate ini belum boleh dipakai untuk data responden asli.

## Mulai

Kerjakan Fase 0: baca project, tulis rencana, lalu STOP.
