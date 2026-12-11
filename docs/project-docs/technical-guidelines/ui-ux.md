# UI/UX Guideline

## 1. Summary

Aturan implementasi UI Ionic Vue yang menjaga konsistensi tema, layout responsif, aksesibilitas dasar, dan perilaku halaman.

## 2. Scope

Mencakup view, component, shell, token tema, copy UI, breakpoint, touch target, dan lifecycle pemuatan data. Tidak mencakup redesign visual yang belum diminta.

## 3. Rules

- Gunakan Vue 3 Composition API dengan `<script setup lang="ts">` dan tidak menggunakan Options API.
- Import komponen Ionic secara eksplisit dari `@ionic/vue`; router dari `@ionic/vue-router`.
- Setiap routed page dibungkus `IonPage`.
- Muat ulang data halaman melalui `onIonViewWillEnter` dan tampilkan loading, empty, error, serta success state yang relevan.
- Gunakan token dari `src/theme/variables.css` untuk warna, radius, shadow, gutter, dan tinggi field; jangan menambah warna hardcode di component.
- Rancang dari 360px tanpa scroll horizontal; target sentuh minimal 44px dan teks input minimal 16px.
- Copy halaman aplikasi berbahasa Indonesia; copy auth tetap mengikuti teks Inggris referensi yang sudah ditetapkan.
- Pertahankan `IonTabs`/bottom navigation di bawah 992px dan `IonSplitPane`/sidebar pada breakpoint desktop yang ada.
- Interaksi keyboard harus memiliki label, focus ring, dan aktivasi yang setara dengan klik untuk kontrol utama.
- Jangan menambahkan UI library baru tanpa persetujuan.
- Untuk setiap menu Modul Interaktif V3, gunakan skill `ui-ux-pro-max` dan `design-thinking`: catat kebutuhan pengguna beserta sumber, hipotesis, alternatif, keputusan interaksi, state pemulihan, dan tugas validasi. Asumsi empati tidak boleh diklaim sebagai hasil riset pengguna. Lihat [rencana UI/UX V3](../development/v3-ui-ux-plan.md).

### Mockup HTML V3

- Sesuai klarifikasi pengguna, `/mockup/` adalah prototype presentasi terpisah dari runtime Ionic; aturan lifecycle Vue berlaku ketika desain diimplementasikan ke aplikasi.
- Login/signup mockup: satu tombol Google, bentuk pill, warna indigo client pada branch design/client-bold-v3; tinggi minimal 44px; copy auth tetap Inggris.
- Tidak ada API, OAuth, AI nyata, atau storage. State demonstrasi hanya di memori.
- Mockup HTML lama mempertahankan snapshot template sebelumnya. Runtime Ionic pada branch design/client-bold-v3 memakai token client dan font Fredoka/Nunito lokal.

## 4. Preferred Patterns

- Gunakan komponen bersama seperti `PageHeader`, `ErrorState`, `EmptyState`, `SkeletonList`, dan `OptionCard`.
- Pusatkan menu role di `src/config/navigation.ts` dan identitas/flag di `src/config/app.ts`.
- Gunakan `aria-label`, `autocomplete`, `inputmode`, dan tipe input yang sesuai pada form.
- Uji route refresh, resize 360/390/768/1280px, keyboard, dan footer kuesioner pada viewport pendek.
- Halaman login/signup yang langsung dilihat pengguna memakai bahasa dan hierarki siap produk; jangan tampilkan label preview/test mode/demo atau status mock internal. Catatan pembanding dan batas prototype berada di materi tinjauan/dokumentasi terpisah.
- Jika nama dan simbol proyek belum diputuskan, jaga layar autentikasi tetap rapi tanpa mengarang identitas merek sementara.

## 5. Anti-Patterns

- Menaruh data loading langsung di component tanpa lifecycle Ionic.
- Membuat layout desktop-first yang memaksa scroll horizontal pada mobile.
- Menggunakan `any`, warna/radius/shadow baru di luar token, atau UI framework kedua.
- Menyembunyikan error persistence tanpa tombol retry atau pesan yang dapat dipahami.

## 6. Related Docs

- [Architecture](../foundation/architecture.md)
- [Product Requirements](../foundation/prd.md)
- [QA report](../../qa.md)

## 7. Open Questions

- TBD: target browser dan perangkat resmi selain Mobile Chrome.
- TBD: kriteria audit pembaca layar penuh dan localization tambahan.

## Gaya client V3

Keputusan implementasi dan batas prototype dimiliki [laporan konversi](../development/v3-client-style-validation.md). Fokus mode terang, lima tab responden, single CTA Google dengan login dummy, dan service/store untuk data presentasi.
