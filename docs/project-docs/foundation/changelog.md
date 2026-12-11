# Changelog

## 1. Description

Catatan perubahan historis yang diketahui dari versi paket, commit Git, dan dokumentasi repository.

## 2. Important

Belum ada Git tag atau release formal. Entri di bawah adalah rekonstruksi dari repository, bukan daftar release yang telah dipublikasikan.

## 3. Table of Contents

- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Unreleased](#7-unreleased)
- [8. Success Metrics](#8-success-metrics)
- [9. Related Documents](#9-related-documents)
- [10. Open Questions](#10-open-questions)

## 4. Scope

Mencatat perubahan tingkat repository yang dapat ditelusuri dari Git atau artefak proyek.

## 5. Goals

- Menyediakan jejak perubahan yang ringkas.
- Membedakan pekerjaan yang diketahui dari release resmi.

## 6. Non Goals

- Menggantikan commit history.
- Mengklaim release production tanpa tag atau bukti deployment.

## 7. Unreleased

### Added

- Implementasi antarmuka Ionic V3 pada branch design/client-bold-v3: lima tab responden, seluruh submenu, login editorial opsi 2, dan empat menu admin.
- Token indigo/krem, font Fredoka/Nunito lokal dengan lisensi OFL, kartu outline/shadow offset, serta layout mobile dan desktop.
- Login dummy email dengan allowlist admin@gmail.com; progres, tes, percakapan terstruktur, jadwal WIB dan ekspor CSV presentasi melalui service/store.
- Pengujian browser alur V3 serta pengujian isolasi sesi dan prasyarat jadwal; batas implementasi ada di development/v3-client-style-validation.md.

- Audit adopsi gaya visual client, temuan arsitektur/menu Ionic saat ini, hipotesis design-thinking, rute usulan, risiko, dan urutan implementasi ditulis di development/v3-client-style-adoption-audit.md.
- Tiga alternatif komposisi login/signup frontend saja—Quiet focus, Editorial welcome, dan Soft panel—serta halaman pembanding di `public/mockup/login-options.html`.
- Mockup HTML interaktif V3 di `public/mockup/`: login/signup satu tombol Google, seluruh menu peserta dan empat menu admin, responsif mobile/desktop; tanpa API, OAuth, storage atau AI nyata.
- Rencana UI/UX V3 di `development/v3-ui-ux-plan.md` diperbarui sesuai klarifikasi mockup saja; mencakup design thinking per menu dan cara presentasi.
- Bootstrap dokumentasi proyek Tier 1 di `docs/project-docs/`.
- Registry pedoman teknis untuk API/service boundary, storage, UI/UX, dan testing.
- Alur kuesioner dengan draft recovery dan konfirmasi pengiriman dari commit `603d0e6` (5 Desember 2026).

### Changed

- Arah rencana UI V3 pada branch design/client-bold-v3 dialihkan dari clean minimalist ke gaya visual client, dengan komposisi login opsi 2 dan alur V3/mobile-first tetap dipertahankan. Implementasi frontend kini tersedia; backend/OAuth/AI nyata tetap di luar cakupan.
- Login/signup menghilangkan simbol buku sementara, jarak vertikal berlebih, dan keterangan desain; mempertahankan satu tombol Google, bahasa Inggris, PT Sans, dan aksen hijau template.
- Navigasi mode fokus dan shell responsif didokumentasikan sebagai perilaku frontend yang berjalan.

### Fixed

- Perbaikan navigasi dan alur kuesioner sebagaimana dicatat pada commit `603d0e6`.

### Deprecated

- None recorded.

### Removed

- None recorded.

### Security

- Belum ada perubahan keamanan produksi. Runtime tetap mock dan browser-local.

## 8. Success Metrics

Setiap entri baru dapat ditautkan ke commit, tag, atau bukti release yang dapat diverifikasi.

## 9. Related Documents

- [Project Status](status.md)
- [Architecture](architecture.md)
- [JOBS specification](../../../JOBS.md)

## 10. Open Questions

- TBD: format release dan cadence yang akan digunakan.
- TBD: apakah versi `0.0.1` akan diberi Git tag atau release page.
