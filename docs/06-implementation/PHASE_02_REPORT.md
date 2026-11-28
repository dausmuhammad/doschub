# Phase 02 report

- Tanggal: 2026-11-27, Asia/Jakarta.
- Status: **approved — hasil diterima pemilik melalui "oke lanjut ke phase 03" pada 2026-11-28**.
- Prasyarat: hasil Phase 01 disetujui melalui "iya lanjutkan"; rencana Phase 02 disetujui melalui "iya di setujui".
- Acuan keputusan: D01, D09, D10, D14, D15, D20 dan Phase 02 gate pada DECISION_REGISTRY.md.
- Scope selesai: akun lokal, sesi database, reset dibantu administrator, katalog role, otorisasi identitas, fondasi audit. Tidak ada implementasi Phase 03+.

## Hasil dan batas akses

Login tersedia pada `/login`. Portal, Studio, Admin dan account dilindungi pemeriksaan server. `/account` menyediakan profil dan pencabutan sesi sendiri; `/account/password` mengganti password. `/admin/users` menyediakan pembuatan akun, perubahan profil/status/global role dan reset password; `/admin/roles` menampilkan katalog readonly. Member tidak mendapat halaman atau API administrasi. Katalog workspace role hanya metadata baseline, tanpa workspace, membership atau assignment workspace.

Password di-hash Argon2id m=19456 KiB/t=2/p=1, minimal 15 karakter, maksimal 128 codepoint/512 byte. Sesi opaque acak disimpan hanya sebagai SHA-256; cookie host-only Secure/HttpOnly/SameSite=Lax berlaku 8 jam. Password sementara acak berlaku 24 jam, ditampilkan sekali, dan wajib diganti sebelum akses lain. Pergantian password merotasi sesi; reset, penonaktifan dan perubahan role/email membatalkan sesi lama. Admin aktif terakhir dilindungi, termasuk perubahan bersamaan. Bootstrap pertama harus melalui TTY, tanpa default credential atau password pada argumen/file.

Mutasi memeriksa Origin, Fetch Metadata, JSON, batas body 16 KiB dan, sesudah login, CSRF HMAC yang terikat sesi. Login memakai origin/metadata tanpa sesi awal. Throttle PostgreSQL mereservasi 5 percobaan per identitas/15 menit dan 100 global/menit; keberhasilan membersihkan counter identitas. Identitas throttle di-HMAC; forwarded IP tidak dipercaya. ACL default-deny menerima hanya resource identitas yang didukung, tanpa bypass konten untuk platform admin. Audit perubahan akun/sesi ikut transaksi dan append-only dengan batas grant runtime serta trigger database. Tidak ada audit UI fase berikutnya.

## Berkas dan dependensi

- Migrasi: `migrations/0002_identity_access.sql`.
- Domain: `src/modules/identity/{domain,validation,repository,service}` dan `src/modules/audit/{repository,service}`.
- Batas HTTP/security: `src/lib/http`, `src/lib/security`, `src/lib/auth`; penyesuaian env, logger dan readiness.
- API: `src/app/api/v1/auth`, `src/app/api/v1/users`, `src/app/api/v1/roles`.
- UI: `src/components/identity`, halaman login/account/admin users/admin roles; shell/header/navigation, dropdown dan CSS bersama disesuaikan.
- Operasional: `scripts/bootstrap-admin.js`, `scripts/setup-local.js`, `scripts/test-e2e.js`, Dockerfile, compose.yaml, next.config.mjs, package scripts, konfigurasi coverage/Playwright.
- Tes: unit policy/request security/logger; integration identity/HTTP/concurrency; helper database/identity dan fixture login E2E; identity E2E serta penyesuaian tes shell/tema sebelumnya.
- Dokumentasi: README aplikasi/dokumen, INDEX, decision registry, database/security/API specs, status Phase 01 dan laporan ini.

Tidak ada dependensi baru. Node 24.19.0/npm 12.2.2, Next 16.4.6/React 19.3.1, pg 8.23.1 dan Argon2 0.45.2 tetap terpin. `npm ls --all` lulus, audit npm melaporkan 0 vulnerability; native Argon2 terbukti berjalan di container Linux. Inventaris lisensi tidak memiliki metadata kosong, tetapi mencakup LGPL/MPL dan lisensi font; ini bukan legal clearance distribusi. Semua sumber aplikasi tetap JS/JSX. Workspace belum menjadi repositori Git; tidak ada commit/push.

## Migrasi dan kontrak

Tabel baru: users, sessions, roles, permissions, role_permissions, user_global_roles, auth_rate_limits dan audit_events. Assignment global dibatasi FK/scope; email ternormalisasi unik, session hash unik, constraints/indeks dan grant least privilege diuji. Lock transaksi identitas memeriksa ulang aktor dan melindungi invariant admin terakhir. Runtime tidak dapat mengubah katalog atau memperbarui/menghapus audit.

Ledger instalasi utama:

| Migrasi | SHA-256 |
|---|---|
| 0001_foundation.sql | 74ed1b4a1b09a3b185843924fccda1860675d9835994a7c1d25525c9d7a07699 |
| 0002_identity_access.sql | 41a747d989d6219d593adae860f529eec14123f897b56bd56b63dd12aff01ce9 |

API di bawah `/api/v1`: POST auth/login, POST auth/logout, GET auth/me, POST auth/change-password, GET auth/sessions, DELETE auth/sessions/[id], GET/POST users, PATCH users/[id], GET roles. PATCH memakai union aksi update_profile/activate/deactivate/reset_password/set_global_roles. DTO tidak mengirim password hash atau session hash. Respons identitas private/no-store, request ID tersedia, detail SQL/error internal disembunyikan. Detail schema input/error ada di REST_API_CONTRACT.md.

## Acceptance dan aturan ke bukti

| Requirement | Implementasi dan bukti |
|---|---|
| AC-001; AUTH-001/002 | Akun aktif, Argon2id, login valid/generik invalid; identity.test.js, identity-http.test.js, identity.spec.js |
| AUTH-003/004 | Expiry/revoke/logout/reset/disable/role change, rotasi password dan replay cookie; integration identity/HTTP dan browser |
| AUTH-005/006/007 | Default-deny, hanya sesi sendiri, member ditolak, role cookie palsu diabaikan, pengecekan actor terbaru; identity-policy unit, identity/HTTP/concurrency integration, browser |
| AUD-001/002; DOC-010 pada data uji | Audit append-only dan rollback atomik ketika insert audit gagal; redaksi log, DTO aman, scan rahasia; concurrency/logger/HTTP tests dan source-and-license-check.json |
| Gate login/logout/revoke/isolation | Integration nyata PostgreSQL dan tujuh skenario browser identity, termasuk logout/login akun berbeda dan cache private |
| Konkurensi | Bootstrap ganda, admin saling disable dua urutan, login vs disable dua urutan, counter throttle concurrent; identity-concurrency.test.js |
| AC-012 bagian UI identitas | 320px, light/dark, axe login/account/admin, keyboard tema; identity.spec.js dan themes.spec.js. Pembacaan artikel/API masih fase berikutnya |
| AUTH-008 dan AC lain | N/A fase ini: search/export/assets, dokumen/publishing/navigation/recovery belum diimplementasikan; tidak diklaim lulus |

## Perintah dan hasil aktual

Bukti berada di `evidence/phase-02/`.

| Pemeriksaan | Hasil dan bukti |
|---|---|
| `npm run lint`, lint dalam test image | exit 0; lint.log, lint-container.log |
| `docker compose --env-file .env.local build app` | exit 0; build.log; production routes berhasil dibangun |
| Test image menjalankan `npm run test:coverage` terhadap PostgreSQL nyata | exit 0; 13 file, 48 tes lulus; backend.log, coverage-linux/coverage-summary.json |
| `npm audit --json`, `npm ls --all --json` | exit 0; npm-audit.json, npm-tree.json |
| `npm run test:e2e` dengan Edge lokal dan dua runtime terisolasi | awal exit 1: 20 lulus/3 gagal; e2e.log |
| `npm run test:e2e -- identity.spec.js themes.spec.js` setelah perbaikan harness | exit 0: 9/9 lulus; e2e-identity-final.log |
| Smoke login/logout browser | exit 0: 1/1 lulus; e2e-smoke.log |
| Bootstrap tanpa TTY | exit 1 sesuai harapan, tanpa mutasi; bootstrap-noninteractive.log |
| Migrasi instalasi dan HTTP akhir | migrate exit 0; login200, halaman privat307, me401, ready200; installation-final.log, http-final.json |
| Boundary runtime | UID1000, tanpa .env.local/tests/ESLint, modul bootstrap tersedia; runtime-boundary.log |
| Scan sumber/lisensi | 197 file saat pemeriksaan, 0 TS/TSX aplikasi, 0 kecocokan rahasia privat, 0 paket tanpa metadata lisensi; source-and-license-check.json |

Coverage backend: statements 97.88%, branches 95%, functions 99.08%, lines 99.41%; pure identity domain 100%. Adapter RSC page-access dikecualikan dari unit coverage dan diverifikasi melalui browser. Ini melampaui target branch core 85%/backend 75%, bukan pengganti pengujian aturan kritis.

Tiga kegagalan browser awal: locator alert juga memilih route-announcer Next; fixture HTTP terpisah tidak memiliki cookie browser; End ditekan sebelum focus menu berpindah. Diperbaiki dengan locator dalam form/dialog, fetch dari konteks browser, dan menunggu focus sebelum keyboard. Seluruh identity/tema diuji ulang (9 lulus); skenario lain yang sudah lulus tidak diulang. Total 23 skenario unik tercakup oleh run awal dan run perbaikan, bukan klaim satu full run bersih 23/23. Trace/snapshot error tidak dipertahankan agar form credential tidak tersimpan.

Build awal mengalami Docker RPC EOF/resource exhaustion. Worker build dibatasi dua dan build/test dijalankan berurutan; build akhir dan runtime sehat. Helper cleanup database diperbaiki memakai DROP tanpa FORCE dan retry koneksi yang sedang menutup, tanpa grant pg_signal_backend. Dua fixture gagal sebelumnya dibersihkan setelah nama/owner/data sintetis diverifikasi. Koneksi HTTP dari sandbox sempat EACCES; probe read-only berhasil setelah eskalasi. Salah nama kolom pada probe ledger dikoreksi menjadi id; tidak ada perubahan data akibat probe tersebut.

## Kondisi akhir, risiko dan operasi

App dan database utama healthy; migrator exit0. App dan migrator memakai image sama `sha256:02f611993d7f5dd46772df7eb76c79780207137cd4c4ae7f9eb05b48c292fed9`. Database utama memiliki **0 akun** dan **0 database fixture tersisa**, tanpa container E2E tersisa. Tidak ada data uji dimasukkan ke instalasi utama.

Operator membuat admin pertama dari terminal interaktif dengan:

```powershell
docker compose --env-file .env.local exec app node --conditions=react-server scripts/bootstrap-admin.js
```

Bootstrap nyata dengan credential operator belum dijalankan; service bootstrap diuji pada database terisolasi dan guard non-TTY diverifikasi. Password tidak boleh dikirim melalui chat. Local Compose memakai localhost; deployment lain memerlukan HTTPS sesuai validasi APP_ORIGIN. SESSION_SECRET hanya kunci HMAC CSRF/throttle; rotasinya bukan pencabutan otomatis seluruh sesi DB.

Risiko tersisa: global identity lock membatasi throughput mutasi identitas; counter expired/session expired belum memiliki job retention otomatis. Tidak ada klaim performa beban produksi, pentest lengkap, sertifikasi WCAG/NIST, breached-password corpus, atau pengujian semua browser. Pengujian browser memakai Edge engine; pemeriksaan keamanan menyasar scope fase ini. SSO/email reset/developer tokens dan audit explorer tetap ditunda sesuai baseline. Tidak ada blocker critical/high teridentifikasi oleh pemeriksaan yang dijalankan; ini bukan jaminan seluruh kelas kerentanan telah diperiksa.

Migrasi telah diuji pada database baru dan upgrade instalasi Phase 01. Tidak ada destructive down migration. Pemulihan mengutamakan forward fix atau image kompatibel ledger terbaru; image Phase 01 tidak dapat langsung menerima ledger Phase 02 karena readiness memvalidasi inventory. Restore backup production lengkap dan disaster recovery tetap gate fase terkait, belum diuji di fase ini.

## DoD dan penghentian

- [x] Scope implementasi disetujui dan acceptance identitas dipetakan ke tes.
- [x] PostgreSQL nyata, transaksi/constraint/grant/concurrency diuji; tanpa production mock.
- [x] JS/JSX dan server-only modular monolith, SQL parameterized.
- [x] Lint/build/backend/relevant browser checks lulus setelah koreksi yang dilaporkan.
- [x] Migrasi fresh/upgrade; rollback transaksi dan batas kompatibilitas recovery dijelaskan.
- [x] Validasi/otorisasi/CSRF/redaksi dan ambang coverage scope fase terpenuhi.
- [x] Responsif/theme/axe serta keadaan UI identitas diverifikasi.
- [x] Dokumentasi, API contract dan bukti aktual diperbarui.
- [x] Persetujuan pemilik atas hasil Phase 02; rencana Phase 03 kemudian disetujui melalui "lanjut phase 3".

Berhenti setelah laporan ini. Phase 03 memerlukan persetujuan hasil Phase 02, kemudian inspeksi dan rencana Phase 03 yang disetujui sebelum implementasi. Tidak ada kode fase berikutnya yang dibuat.

## Tindak lanjut bootstrap — 2026-11-28

Pemilik melaporkan pesan `Bootstrap failed. Check configuration, account uniqueness, and password requirements.` Pemeriksaan read-only membuktikan aplikasi/database healthy, koneksi role runtime berhasil, dan jumlah akun/admin masih nol. Penyebab input pada percobaan lama tidak dapat dipastikan karena CLI menutupi semua kategori error dengan pesan umum; tidak ada password diminta melalui chat.

Perbaikan dalam scope Phase 02: `scripts/bootstrap-admin.js` memvalidasi profil sebelum meminta password, membedakan pelanggaran password dengan konfirmasi berbeda, serta memakai `scripts/lib/bootstrap-input.js` untuk pemetaan error ke pesan statis aman. Tidak ada detail SQL/input sensitif yang dicetak, perubahan migrasi/API, akun baru atau default credential. `tests/unit/bootstrap-input.test.js` memverifikasi normalisasi, batas password, mismatch dan redaksi error. README diperjelas.

Bukti di `evidence/phase-02/bootstrap-followup/`: lint exit0, 7 file/20 tes unit lulus (termasuk tiga tes baru), guard non-TTY exit1 sesuai harapan. Perubahan hanya CLI; tes backend database dan browser fase sebelumnya tidak diulang dan bukan bukti bootstrap operator berhasil. Image runtime dibangun ulang untuk menyertakan perbaikan; status dan ID image tindak lanjut dicatat bersama bukti. Pemilik tetap perlu menjalankan bootstrap interaktif dengan credential pilihannya sendiri. Phase 03 tetap belum dimulai.
