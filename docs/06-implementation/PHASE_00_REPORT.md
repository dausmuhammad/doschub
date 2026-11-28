# Phase 00 report

- Tanggal: 2026-11-27, Asia/Jakarta.
- Status: **approved — hasil Phase 00 disetujui pemilik melalui instruksi "lanut phase 01" pada 2026-11-27**.
- Persetujuan implementasi: instruksi pemilik "jalankan phase 00", setelah rencana inspeksi disampaikan. Ini mencakup baseline D15–D19, bukan persetujuan implementasi fase berikutnya.
- Scope: fondasi JS/JSX App Router, dependensi terpin, PostgreSQL, SQL migration ledger, Compose lokal, dan harness pengujian. Tidak ada modul fitur atau kode Phase 01+.

## Kondisi awal dan keputusan

Workspace awal hanya berisi 59 berkas dokumentasi. Tidak ada source aplikasi, manifest, lockfile, migrasi, laporan fase, ataupun repositori Git. Tidak ada data aplikasi yang dipindahkan atau dihapus. Git tidak diinisialisasi dan tidak ada commit/push.

Node 24.19.0, npm 12.2.2, Docker 29.1.3 dan Compose 2.40.3 tersedia di Windows. Docker Desktop awalnya belum aktif; kemudian dijalankan untuk pengujian lokal. Akses jaringan/proses sandbox sempat menghalangi registry, PostgreSQL, dan build; pemeriksaan yang membutuhkannya dijalankan dengan akses yang disetujui. PostgreSQL final: **17.12**, image `postgres:17-bookworm` terpin digest `sha256:1eff563f6c868b9b433566e9f3cf6e5c79fbd3b95bf70ec7277d376cdbfc50d7`.

Baseline D01/D14/D15 dipertahankan: satu aplikasi Next.js, pg + SQL, tanpa backend terpisah. Migrasi dan aplikasi memakai image yang sama. D20 dipenuhi melalui metadata registry, validasi engines/peer, lockfile, ESM/native smoke test, npm audit, build Windows/Linux, dan dependency-tree check.

Pin runtime: Next 16.4.6; React/React DOM 19.3.1; pg 8.23.1; server-only 0.0.1; Zod 4.6.7; Pino 10.4.0; Argon2 0.45.2. Pin tooling: ESLint 10.15.0, @eslint/js 10.0.1, @next/eslint-plugin-next 16.4.6, eslint-plugin-react-hooks 7.1.1, Tailwind/@tailwindcss/postcss 4.3.5, Vite 8.4.0, Vitest/@vitest/coverage-v8 5.1.2, Playwright 1.65.1. Node image 24.19.0 Debian terpin digest `sha256:a9f5f7c91a432850b2a8a7797adf5eadb6c733ceed61167806cee7ea7fbc29df`.

`eslint-config-next` tidak dipakai karena dependency plugin-nya belum semuanya menerima ESLint 10, sedangkan ESLint 9.39.5 ditandai deprecated. Instalasi akhir memakai plugin resmi Next dan React Hooks yang kompatibel tanpa `--force`/`--legacy-peer-deps` untuk mengabaikan peer conflict. `npm ci` di build Linux berhasil dari lockfile akhir.

## Berkas dan perubahan API/schema

Berkas baru di root: `package.json`, `package-lock.json`, `.npmrc`, `.node-version`, `.gitignore`, `.env.example`, `jsconfig.json`, `next.config.mjs`, `eslint.config.mjs`, `postcss.config.mjs`, `Dockerfile`, `.dockerignore`, `compose.yaml`, `vitest.config.js`, `playwright.config.js`, `README.md`.

Source baru:

- `src/app/layout.jsx`, `src/app/page.jsx`, `src/app/globals.css`.
- `src/app/api/health/route.js`, `src/app/api/ready/route.js`.
- `src/lib/env.js`, `src/lib/logger.js`.
- `src/lib/db/pool.js`, `transaction.js`, `migrate.js`, `readiness.js`.
- `scripts/setup-local.js`, `init-db.sh`, `migrate.js`, `check-db.js`, `start.js`.
- `migrations/0001_foundation.sql`.

Tes baru:

- Unit: `tests/unit/env.test.js`, `logger.test.js`, `server-only.test.js`.
- Integrasi: `tests/integration/database.test.js`, `migrations.test.js`, `argon2.test.js`, `operational-routes.test.js`.
- Fixture: `tests/helpers/database.js`; E2E: `tests/e2e/foundation.spec.js`.

Dokumentasi yang diperbarui: `docs/README.md`, `INDEX.md`, `DECISION_REGISTRY.md`, `03-architecture/TECHNOLOGY_STACK.md`, `03-architecture/REST_API_CONTRACT.md`; laporan ini ditambahkan. Tambahan helper setup/start/init, provider coverage, serta tes route mendukung scope fondasi yang disetujui dan tidak menambah fitur bisnis. Dockerfile juga menyediakan target tooling `test` dan Compose profile `test` untuk menjalankan pemeriksaan backend Linux. Image tooling tes ini bukan service produk; aplikasi dan migrasi tetap memakai satu image runtime yang sama.

`GET /api/health` mengembalikan status proses; `GET /api/ready` memeriksa koneksi dan checksum/riwayat migrasi. Respons 200/503 minimal, `no-store`, tanpa konfigurasi/SQL/secret. Error readiness mempunyai request ID yang sama pada header dan body. Endpoint hanya membaca status dan tidak memerlukan sesi. `/studio`, `/admin`, `/docs`, dan route bisnis sampel masih 404.

Migrasi `0001_foundation.sql` hanya membuat `public.schema_migrations` dengan ID unik, checksum SHA-256, dan waktu `timestamptz`. Checksum yang tercatat pada database aplikasi: `74ed1b4a1b09a3b185843924fccda1860675d9835994a7c1d25525c9d7a07699`. Tidak ada tabel domain, seed akun, atau dokumen contoh.

Runner mengunci melalui advisory transaction lock, memeriksa prefix riwayat dan checksum, lalu menerapkan batch pada satu koneksi/transaksi. Ulang tanpa perubahan adalah no-op; kegagalan membatalkan ledger dan DDL. Role migrasi non-superuser terpisah dari runtime; runtime dapat membaca ledger, tetapi tidak membuat tabel atau menghapus ledger.

## Acceptance dan business-rule mapping

| ID / persyaratan | Implementasi dan bukti |
|------------------|-----------------------|
| F00-START: aplikasi mulai | Build Windows/Linux; 4 E2E; container aplikasi healthy; HTTP `/` dan health 200 |
| F00-DB: PostgreSQL nyata | `db:check`; `database.test.js`; koneksi runtime; PostgreSQL 17.12 |
| F00-MIGRATE: fresh/upgrade | `migrations.test.js`: fresh install, upgrade fixture, no-op, checksum/missing-history rejection |
| F00-ATOMIC: migrasi atomik | Dua runner dengan koneksi terpisah; DDL fault injection pada fresh/upgrade; tidak ada partial DDL/ledger |
| F00-BOUNDARY: server-only, JS | Marker subprocess ditolak pada kondisi biasa dan diterima pada react-server; source/config tidak mengandung TS/TSX; lint/build |
| F00-READY: gagal dengan aman | `operational-routes.test.js`: konfigurasi hilang, migrasi pending, checksum drift; E2E database tidak tersedia menghasilkan 503 generik |
| DOC-010 / AUD-002 relevan fondasi | Fixture sintetis, secret hanya di `.env.local`, logger redaction test, pemeriksaan source terhadap nilai secret lokal; tanpa klaim audit domain sudah ada |
| AUTH-002 prasyarat kompatibilitas | Argon2id hash/verify benar dan password salah ditolak di Windows; hash/verify Linux pada build dan image runtime. Autentikasi belum diimplementasikan |
| SEC-006 subset fondasi | Payload menyerupai SQL injection disimpan sebagai nilai lewat parameter; tabel probe tetap ada. Bukan klaim seluruh API bisnis lolos SEC-006 |
| Least privilege | Runtime DDL/ledger mutation ditolak; pemeriksaan role membuktikan kedua role non-superuser; UID image 1000 |
| AC-001–AC-014 | N/A pada scope ini: seluruhnya membutuhkan fitur fase berikutnya. Tes viewport fondasi bukan penerimaan penuh AC-012 reader |
| SEC/CON fitur lain | N/A sampai modul terkait diimplementasikan; tidak ditandai lulus. Migration race diuji terpisah, bukan klaim CON-001–CON-014 terpenuhi |

## Perintah dan hasil aktual

Hasil yang berhasil berikut mempunyai exit code 0. Pemeriksaan backend final menggunakan container Linux karena eksekusi Windows kemudian terganggu kehabisan memori; kegagalan tersebut tetap dicatat di bagian berikut. Log lokal berada di direktori root `evidence/` yang diabaikan Git; laporan ini menyimpan ringkasan hasil agar bukti tidak hanya bergantung pada log tersebut.

| Perintah | Hasil / bukti |
|----------|---------------|
| `npm install --no-fund` final | Dependensi terpin dan lockfile terbentuk; 0 vulnerabilities |
| `docker compose --env-file .env.local --profile test run --rm tests npm run lint` | Lint final Linux tanpa error/warning; `--max-warnings 0`; `evidence/lint-container.log`. Lint Windows pernah lulus, tetapi pengulangan terakhir gagal memulai proses karena keterbatasan host |
| `npm run build` | Build Webpack Windows berhasil; `/`, `/_not-found`, `/api/health`, `/api/ready`; `evidence/build.log` |
| `npm test` | 9 unit test lulus; `evidence/unit.log` |
| `npm run db:migrate` | Migrasi awal diterapkan; pengulangan menghasilkan `applied:[]`; `evidence/migrate.log` |
| `npm run db:check` | Database ready; `evidence/database.log` |
| `npm run test:integration` | 8 tes PostgreSQL nyata lulus; `evidence/integration.log`. Run yang direkam memakai heap 512 MB; batas ini kemudian dimasukkan ke script standar |
| `docker compose --env-file .env.local --profile test run --build --rm tests npm run test:coverage` | **17 tes pada 7 berkas lulus**: 9 unit + 8 integrasi; bukti final `evidence/coverage-container.log`, `evidence/coverage-linux/coverage-summary.json`. Suite Windows yang sama juga pernah lulus sebelum tekanan memori |
| `$env:PLAYWRIGHT_CHANNEL='msedge'; npm run test:e2e` | **4 lulus**, memakai Edge 158.0.4370.33; `evidence/e2e.log` |
| `npm audit --json` | 0 kerentanan pada tree final; `evidence/npm-audit.json` |
| `npm ls --all --json` | Tree final valid; `evidence/npm-tree.json` |
| `docker compose --env-file .env.local build app` | `npm ci`, build Linux, Argon2id smoke test lulus; `evidence/container-build.log` |
| `docker compose --env-file .env.local up -d --no-build --wait app` | DB/app healthy; migrasi exit 0; `evidence/compose-start.log` |
| Pemeriksaan HTTP container | `/`, health, ready = 200; ready `no-store`; `evidence/container-http.json` |
| Runtime smoke image | UID 1000, `.env.local` tidak ada, Vitest tidak ada, Argon2id valid; `evidence/container-runtime.log` |
| Pemeriksaan SQL operasional | Ledger/checksum cocok; role runtime tidak CREATEDB; 0 database fixture tersisa; `evidence/ledger.log`, `database-roles.log` |

Image final aplikasi dan migrasi identik: `sha256:8db7ac8baaaafc33e40c4300b0ce2ed168e57084a8e79cea0f460393a270309c`. Bukti `evidence/container-images.log`. Keduanya berasal dari tag lokal `docshub-phase00-app:local`; tidak ada push registry atau deploy produksi. Image tooling tes hanya dipakai untuk verifikasi, bukan untuk melayani fitur aplikasi.

Coverage V8 meliputi `src/lib/**/*.js` dan `src/app/api/**/*.js`: **statements 93,97%; branches 90,32%; functions 95,23%; lines 98,55%**. CLI/tooling, JSX halaman dan kode framework tidak termasuk persentase backend ini. Threshold fondasi 75% diterapkan pada empat metrik. Target branch domain ≥85% belum relevan karena belum ada modul domain. Coverage bukan pengganti tes aturan kritis.

E2E memeriksa halaman pada 320/768/1440, tidak ada horizontal overflow, liveness/readiness tanpa cache, 404 fitur yang belum dibuat, serta 503 yang tidak membocorkan detail saat DB sengaja tidak tersedia. Screenshot lokal: `evidence/foundation-320.png`, `foundation-768.png`, `foundation-1440.png`; tampilan 320 diperiksa secara visual. Ini belum pengujian desain sistem, tema, reader, atau WCAG penuh.

## Kegagalan awal, pengecualian, dan risiko

- **Diselesaikan:** registry/DB/proses dibatasi sandbox; akses yang dibutuhkan disetujui. Docker Desktop awalnya tidak aktif, kemudian aktif. Tidak ada penolakan automatic approval review yang tersisa.
- **Diselesaikan:** Vitest semula memilih export default `server-only` yang menolak impor. Harness kini memilih export react-server milik paket, sementara tes subprocess membuktikan guard tetap bekerja. Database tidak dimock.
- **Diselesaikan:** URL invalid semula melempar dari refinement. Refinement kini menangani kegagalan parsing; error konfigurasi tetap generik dan tes negatif lulus.
- **Diselesaikan:** percobaan mengganti ESLint dengan dependency tree lama menghasilkan ERESOLVE. Hanya node_modules/lockfile yang baru dihasilkan dibangun ulang; tree akhir valid tanpa forced resolution. Pemeriksaan DB yang sempat bertepatan dengan pembangunan ulang dependensi juga gagal impor modul; diulang setelah instalasi selesai dan lulus.
- **Batas lingkungan Windows:** pengulangan integrasi sempat berhenti dengan exit `-1073740791`, kemudian menampilkan `WebAssembly.instantiate(): Out of memory` sebelum menjalankan tes. Satu pengulangan dengan heap 512 MB dan dua worker menghasilkan 8 integrasi lulus, tetapi pengulangan coverage dan lint berikutnya tetap gagal memulai proses. Pemeriksaan host menunjukkan sekitar 768 MB RAM bebas dan hanya 285 MB memori virtual bebas; ini belum pulih hanya dengan pembatasan heap. Script/config kini membatasi heap/worker, dan profil Compose `test` menyediakan jalur pemeriksaan backend Linux dengan PostgreSQL nyata. Race migrasi tetap menggunakan dua koneksi independen. Kegagalan Windows dicatat sebagai keterbatasan lingkungan, bukan hasil benchmark aplikasi atau tes yang lulus.
- **Diselesaikan pada profil tes:** percobaan build tooling sempat terputus dengan Docker RPC EOF; container DB keluar 255 dengan `OOMKilled=false`. Penyebab putusnya Docker tidak dapat dipastikan hanya dari gejala tersebut. DB dan aplikasi dipulihkan tanpa menghapus volume. Pengulangan build berhasil. Bind mount coverage pertama menghasilkan EBUSY karena Vitest mencoba menghapus root mount; laporan kini ditulis ke subdirektori `evidence/coverage-linux`. Setelah perbaikan, seluruh 17 tes Linux dan threshold coverage lulus. Vitest memberi warning cache modul tidak dapat ditulis oleh user non-root; otomatis melanjutkan tanpa cache disk. Warning ini tidak menggagalkan lint atau tes dan tidak memengaruhi data aplikasi.
- **Deviasi tooling:** Turbopack gagal pada proses PostCSS di Windows, termasuk di luar sandbox. Webpack bawaan Next dipakai untuk dev/build dan berhasil di Windows/Linux. Turbopack tetap belum tervalidasi.
- **Deviasi browser:** `npx playwright install chromium` gagal TLS/timeout ke CDN (exit 1). Seluruh E2E dijalankan ulang dan lulus dengan Edge lokal. Chromium bundled, Firefox, dan WebKit belum diuji; dukungan lintas browser penuh tetap pekerjaan fase terkait/release.
- **Native addon:** npm 12 memblokir install script Argon2. Prebuilt addon yang dikirim paket bekerja di Windows dan Debian Linux, dibuktikan hash/verify. Kompilasi Argon2 dari source dan platform lain belum diuji; tidak ada klaim source build berhasil.
- **Lisensi:** semua entri dependency lock memiliki SPDX. Selain MIT/Apache/ISC/BSD/0BSD/BlueOak/CC-BY terdapat LGPL-3.0-or-later dan kombinasi lisensi pada sharp/libvips, serta MPL-2.0 pada Lightning CSS. Inventaris lokal tersimpan di `evidence/source-and-license-check.json`. Image membawa direktori dependency produksi beserta berkas upstream yang tersedia; kewajiban notice/source distribusi harus ditinjau sebelum distribusi eksternal. Ini bukan persetujuan legal distribusi.
- **Security scan terbatas:** npm audit dan tes keamanan fondasi lulus. Gitleaks, Trivy, ZAP, pentest, dan scan OS/container menyeluruh belum dijalankan; alat Gitleaks/Trivy tidak tersedia di host. Pemeriksaan source hanya membuktikan nilai secret lokal yang diketahui tidak tersalin ke source/config/dokumen, bukan pengganti secret scanner umum. Tidak ada klaim release/security hardening Phase 11 selesai.
- **Pemeriksaan source akhir:** 102 berkas source/config/dokumentasi diperiksa; tidak ditemukan TS/TSX/config TypeScript, tidak ada kecocokan nilai secret lokal, dan tidak ada entri lisensi dependency yang kosong. Ini tidak memeriksa kode TypeScript bawaan package maupun output internal `.next`; keduanya bukan source aplikasi.
- **Konfigurasi lokal:** role migrasi memiliki CREATEDB agar fixture database terisolasi dapat dibuat. Produksi memerlukan provisioning/hak yang lebih ketat, TLS, CSP lanjutan, backup, dan runbook pada fase release. CSP awal mengizinkan inline script/style untuk runtime framework; bukan jaminan proteksi renderer fitur mendatang.
- **NFR:** target 50 pengguna aktif, 10k dokumen/100k revisi dan campuran beban 80% baca/search, 15% authoring, 5% publish/admin tetap usulan benchmark. Belum ada fitur/dataset untuk membuktikan latency, throughput, availability, RPO atau RTO; tidak ada hasil performa yang diklaim.

Tidak ada tes Phase 00 yang di-skip dalam suite akhir. Tes fitur, tema, pemulihan DB+asset, workload penuh, dan matriks SEC/CON bisnis berstatus N/A karena belum ada modulnya dan berada di luar scope yang disetujui.

## Rollback dan recovery

Migrasi gagal membatalkan satu batch beserta DDL dan ledger, dibuktikan tes fresh/upgrade. Tidak ada down migration destruktif. Sesudah migrasi berhasil, gunakan migrasi koreksi maju; jangan mengubah SQL/checksum yang telah diterapkan. Jangan menghapus ledger untuk melewati mismatch.

`docker compose --env-file .env.local down` menghentikan lingkungan tanpa menghapus volume. `.env.local` dipertahankan untuk volume yang sudah diinisialisasi; membuat password baru tanpa rotasi role akan merusak koneksi. Jangan memakai `down -v` pada data yang perlu dipertahankan. Restore drill DB+object storage belum relevan karena storage/domain belum dibuat; AC-014 tetap belum terpenuhi.

## Definition of Done dan stop gate

- [x] Scope implementasi disetujui; hanya Phase 00 dibuat.
- [x] JS/JSX, App Router, pg, server-only, satu image aplikasi; tanpa modul/backend tambahan.
- [x] Lint/build Windows dan build Linux lulus.
- [x] Tes unit, PostgreSQL nyata, route, E2E, migration race dan fault injection lulus.
- [x] Fresh/upgrade/no-op/checksum/rollback migrasi diuji.
- [x] Parameterized SQL, role minimum runtime, redaksi, secret lokal, dan readiness negatif diuji.
- [x] Coverage backend fondasi diukur; semua threshold fondasi terlampaui.
- [x] Dokumentasi, API operasional, versi dan bukti hasil diperbarui.
- [x] Risiko/deviasi dan tes N/A dicatat tanpa mengklaim fitur/release selesai.
- [x] Pemilik menyetujui hasil Phase 00 melalui instruksi melanjutkan Phase 01.

Aplikasi lokal pada akhir Phase 00 ditinggalkan berjalan pada `http://localhost:3000` dengan database dan aplikasi healthy. Agen berhenti di Phase 00. Pemilik kemudian menyetujui hasil dengan instruksi "lanut phase 01", lalu menyetujui rencana implementasi Phase 01 melalui "iyaa lanjutkan". Bukti historis Phase 00 di atas tidak menyatakan hasil pengujian fase berikutnya.
