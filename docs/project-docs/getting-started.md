# Getting Started

## 1. Description

Panduan menjalankan dan memverifikasi Sehat Bersama secara lokal.

## 2. Important

Aplikasi saat ini adalah demo frontend dengan data mock di browser. Jangan memasukkan data responden asli. Tidak diperlukan Ionic CLI atau environment variable aplikasi untuk runtime mock.

## 3. Table of Contents

- [1. Description](#1-description)
- [2. Important](#2-important)
- [3. Table of Contents](#3-table-of-contents)
- [4. Scope](#4-scope)
- [5. Goals](#5-goals)
- [6. Non Goals](#6-non-goals)
- [7. Prerequisites](#7-prerequisites)
- [8. First Steps](#8-first-steps)
- [9. Local Setup](#9-local-setup)
- [10. Verification](#10-verification)
- [11. Troubleshooting](#11-troubleshooting)
- [12. Success Metrics](#12-success-metrics)
- [13. Related Documents](#13-related-documents)
- [14. Open Questions](#14-open-questions)

## 4. Scope

Dokumentasi Tier 1 untuk orientasi dan konteks frontend demo yang tersedia.

## 5. Goals

Memudahkan pembacaan konteks dan penggunaan repository berdasarkan bukti lokal.

## 6. Non Goals

Tidak menambah fitur, menetapkan backend produksi, atau menggantikan dokumen detail yang sudah ada.

## 7. Prerequisites

- Node.js `24.22.2` sesuai `.nvmrc` (package mensyaratkan minimal `24.15.0`).
- npm yang kompatibel dengan Node.js.
- Browser dengan `localStorage`, `sessionStorage`, Web Crypto, dan UUID. `localhost` dapat digunakan untuk pengembangan.

## 8. First Steps

1. Masuk ke root repository.
2. Aktifkan Node.js versi `.nvmrc`.
3. Instal dependency dengan `npm ci`.
4. Jalankan development server pada port 8100.
5. Buka URL Vite yang ditampilkan.

## 9. Local Setup

```sh
nvm install
nvm use
npm ci
npm run dev -- --port 8100
```

Akun demo:

| Role | Email | Kata sandi |
| --- | --- | --- |
| Responden | `responden@demo.test` | `demo12345` |
| Admin | `admin@demo.test` | `demo12345` |

Data demo disimpan per origin browser. Untuk mengulang demo, hapus key yang berawalan `sehat-bersama:` pada `localStorage` dan `sessionStorage`, lalu reload.

## 10. Verification

Perintah verifikasi yang tercantum di repository:

```sh
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
PLAYWRIGHT_BASE_URL=http://localhost:8100 npm run test:e2e
```

`npm test` menjalankan unit dan E2E. Tanpa `PLAYWRIGHT_BASE_URL`, Playwright dapat menjalankan Vite sendiri pada port 5173.

## 11. Troubleshooting

- Jika sesi atau draft rusak, hapus key `sehat-bersama:` dari kedua storage browser dan reload.
- Jika port 8100 digunakan, pilih port lain dan sesuaikan `PLAYWRIGHT_BASE_URL` saat menjalankan E2E.
- Jika browser tidak mendukung Web Crypto/UUID pada akses jarak jauh, gunakan HTTPS atau `localhost`.
- Login sosial, email pemulihan kata sandi, backend, dan sinkronisasi antarperangkat belum tersedia.


## 12. Success Metrics

Pembaca dapat menemukan konteks dan mengikuti perintah repository; tautan lokal valid.

## 13. Related Documents

- [Project Index](index.md)

## 14. Open Questions

TBD: keputusan produk dan backend yang belum dikonfirmasi; lihat [status](foundation/status.md).
