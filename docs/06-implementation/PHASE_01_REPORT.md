# Phase 01 report

- Tanggal: 2026-11-27, Asia/Jakarta.
- Status: **approved — hasil Phase 01 disetujui pemilik melalui "iya lanjutkan" pada 2026-11-27**.
- Prasyarat: hasil Phase 00 disetujui melalui "lanut phase 01"; rencana Phase 01 disetujui melalui "iyaa lanjutkan".
- Scope: design tokens, komponen bersama, shell Portal/Studio/Admin, tema, dan keadaan responsif. Tidak ada kode Phase 02+.

## Hasil implementasi

Portal tersedia di `/`, Studio di `/studio`, Admin di `/admin`. Ketiganya menampilkan shell kosong dalam English tanpa akun, statistik, dokumen, atau peran palsu. Pemilih workspace, pencarian, dan item navigasi fitur yang belum tersedia tidak menjalankan tindakan. Link antar-shell berfungsi; tampilan menu bukan pemberian izin.

Token warna semantik mengikuti spesifikasi light/dark, dengan token border kontrol/focus yang lebih kuat daripada divider dekoratif. Spacing 4/8/12/16/24/32/48/64 digunakan melalui variabel bersama pada padding, margin dan gap. H1 32px, font body Inter Variable, code JetBrains Mono Variable; font disajikan aplikasi sendiri. Radius, state tones, tombol, input, dan target navigasi mobile mengikuti fondasi desain.

Tema Light/Dark/System memakai next-themes, tersimpan hanya sebagai preferensi `docshub-theme`. Ikon tema memakai CSS agar markup awal konsisten. Drawer memakai Radix untuk focus trap, Escape, dan pengembalian fokus. Ada skip link, landmark, heading, nama kontrol, indikator fokus, serta reduced-motion skeleton. Layout beradaptasi ke satu kolom/drawer pada mobile dan sidebar/content pada tablet/desktop.

Komponen presentasi mencakup tombol, input/label/textarea, dialog, sheet, dropdown, card, badge/status/HTTP method, table dengan scroll container, skeleton, callout info/error/forbidden, empty state dan code block. Ini bukan implementasi editor, renderer Markdown, otorisasi, atau API reference. Error boundary dan halaman 404 memiliki fallback yang tidak menampilkan detail internal.

## Berkas

- Konfigurasi: `package.json`, `package-lock.json`, `components.json`, `eslint.config.mjs`, `playwright.config.js`.
- Fondasi: `src/app/layout.jsx`, `src/app/globals.css`, `src/lib/utils.js`.
- UI: `src/components/ui/{button,input,label,textarea,dialog,sheet,dropdown-menu,card,badge,table,skeleton,callout,empty-state,code-block}.jsx`.
- Tema: `src/components/theme/{theme-provider,theme-switcher}.jsx`.
- Layout: `src/components/layout/{app-header,surface-navigation,mobile-navigation,page-header}.jsx` serta `src/components/{docs/portal-shell,studio/studio-shell,admin/admin-shell}.jsx`.
- Route: halaman `/` dipindah dari `src/app/page.jsx` ke `src/app/(portal)/page.jsx`; ditambahkan layout/loading Portal, `src/app/{studio,admin}/{layout,page,loading}.jsx`, `src/app/error.jsx`, dan `src/app/not-found.jsx`.
- Tes: `tests/e2e/{foundation,shells,themes,accessibility}.spec.js` dan `tests/unit/utils.test.js`.
- Dokumentasi: root README, `docs/README.md`, `INDEX.md`, `DECISION_REGISTRY.md`, `04-ui-ux/DESIGN_SYSTEM.md`, `03-architecture/TECHNOLOGY_STACK.md`, status persetujuan `PHASE_00_REPORT.md`, serta laporan ini.

Loading/error/404 route helpers dan penyesuaian harness mendukung scope keadaan UI yang disetujui. Tidak ada modul domain, worker, storage, atau backend terpisah yang ditambahkan. Workspace tetap belum menjadi repositori Git; tidak ada commit/push.

## Dependensi dan batas data

Pin baru: Radix dialog 1.3.1, dropdown-menu 2.2.1, slot 1.5.0; CVA 0.7.1; clsx 2.1.1; tailwind-merge 3.7.1; lucide-react 1.81.0; next-themes 0.4.6; Inter/JetBrains Mono Fontsource 5.3.0; axe Playwright 4.14.1 sebagai dev dependency. Metadata peer mendukung React 19; instalasi dan build membuktikan kompatibilitas pada stack terpin sebelumnya. Tidak ada forced peer resolution.

Tidak ada migrasi, perubahan tabel, role database, atau API bisnis. Ledger tetap hanya `0001_foundation.sql` dengan checksum `74ed1b4a1b09a3b185843924fccda1860675d9835994a7c1d25525c9d7a07699`. `/api/health` dan `/api/ready` tetap `no-store`; endpoint bisnis yang diuji tetap 404. Shell kosong boleh diakses tanpa sesi pada fase ini dan tidak berisi data privat; ini bukan klaim kontrol akses sudah ada. AUTH/RBAC dan seluruh data bisnis tetap Phase 02+.

## Acceptance mapping

| Gate / aturan | Bukti dan batas |
|---------------|-----------------|
| F01-LAYOUT | 3 shell × 2 tema × 3 viewport = 18 kombinasi; tanpa overflow horizontal; judul 32px pada matriks final |
| F01-KEYBOARD | Drawer menahan fokus selama Tab, Escape menutup dan mengembalikan fokus; skip link memfokuskan main; navigasi mobile mencapai route shell |
| F01-THEME | Dark bertahan setelah reload/pindah route; Light tersimpan; System mengikuti emulasi OS dan manual override tetap berlaku; pemilihan menu lewat keyboard |
| F01-A11Y | 12 scan axe: 3 shell × 2 tema × desktop tertutup/mobile drawer terbuka; 0 violations pada tag WCAG 2 A/AA, 2.1 AA, 2.2 AA yang diperiksa |
| F01-TOKENS | Reduced motion membatasi animasi; mengubah `--space-4` mengubah padding main mobile; test terakhir lulus pada image final |
| F01-ASSETS | Font Inter ter-load dan seluruh permintaan aplikasi yang diamati pada matriks shell tetap same-origin; tidak ada error browser pada matriks visual final |
| F01-REGRESSION | Lint/build, 18 unit/integrasi PostgreSQL nyata, health/readiness termasuk DB tidak tersedia, serta endpoint bisnis belum tersedia |
| DOC-010 / AUD-002 subset | Tidak ada data produksi palsu; scan source terhadap secret lokal tidak menemukan kecocokan; regresi logger redaction lulus |
| AUTH / NAV-004 | Tidak ada peran atau ID klien untuk memberi akses; menu adalah presentasi. ACL domain belum dibuat dan tidak ditandai lulus |
| AC-012 | Fondasi viewport/drawer tercakup; reader API/artikel beserta scroll kode/tabel aktual belum tersedia, sehingga AC-012 penuh belum terpenuhi |
| AC lain dan SEC/CON bisnis | N/A hingga modul terkait; migration race dan rollback fondasi tetap diuji terhadap DB nyata |

Empty state dan callout ketersediaan tampil pada shell. Loading, generic error boundary, serta primitive table/code/form disediakan dan lolos lint/build; tidak ada route demo atau kegagalan bisnis palsu untuk memamerkannya. Tidak diklaim bahwa semua variasi primitive atau semua error runtime sudah diuji browser secara terpisah.

## Perintah dan bukti aktual

Perintah pemeriksaan berikut berhasil dengan exit code 0. Artefak lokal ada di `evidence/phase-01/`; direktori tersebut diabaikan Git. Ringkasan di laporan ini menjadi catatan persisten hasil fase.

| Perintah/pemeriksaan | Hasil |
|----------------------|-------|
| Instalasi pin UI dan axe | Berhasil; lockfile diperbarui; 0 vulnerabilities |
| `npm audit --json` dan `npm ls --all --json` | 0 kerentanan; tree valid; `npm-audit.json`, `npm-tree.json` |
| `docker compose --env-file .env.local build app tests` | `npm ci`, build Webpack Linux, dan native Argon2id probe berhasil; `container-build.log` |
| `docker compose --env-file .env.local --profile test run --rm tests npm run lint` | 0 error/warning dengan `--max-warnings 0`; `lint-container.log` |
| `docker compose --env-file .env.local --profile test run --rm tests npm run test:coverage` | **18 lulus pada 8 berkas: 10 unit + 8 integrasi**; `backend-tests.log`, salinan `coverage-linux/coverage-summary.json` |
| `PLAYWRIGHT_CHANNEL=msedge`, `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000`, `NODE_OPTIONS=--max-old-space-size=512`, lalu `npm run test:e2e` | **16 E2E lulus**, Edge lokal; `e2e.log` |
| `npm run test:e2e -- --grep 'reduced motion and shared spacing\|dark 1440px'` dengan env yang sama | **2 pemeriksaan akhir lulus** setelah normalisasi spacing ke token; `e2e-final-tokens.log` |
| Matriks visual Playwright dari image final | **18 screenshot**, semua judul 32px, tidak ada overflow atau error runtime; `final-visual-matrix.json` |
| HTTP final | `/`, `/studio`, `/admin`, health dan ready semuanya 200; `http-final.json` |
| Runtime image final | UID 1000; `.env.local` dan tooling axe tidak ada; lisensi kedua font ada; `runtime-boundaries.json` |
| SQL dan lifecycle container | Ledger tidak berubah; 0 DB fixture tertinggal; app/DB healthy, migrasi exit 0; `fixture-cleanup.log`, `compose-status.log` |

Coverage fondasi/backend: **statements 94,04%; branches 90,32%; functions 95,45%; lines 98,57%**. Scope pengukuran tetap `src/lib/**/*.js` dan `src/app/api/**/*.js`; persentase ini tidak mencakup JSX/komponen UI atau framework. Interaksi UI diperiksa E2E. Belum ada domain bisnis untuk menerapkan target coverage domain.

Full E2E lulus sebelum normalisasi spacing terakhir yang mempertahankan nilai default. Sesudah perubahan tersebut dilakukan build ulang, lint final, pemeriksaan token/reduced motion dan tiga shell dark 1440, serta pembaruan seluruh 18 screenshot dari image final. Screenshot bernama `<portal|studio|admin>-<light|dark>-<320|768|1440>.png`. Portal/Studio mobile dan Portal light/Admin dark desktop diperiksa visual; seluruh matriks diperiksa geometri oleh Playwright.

Image final aplikasi dan migrasi identik: `sha256:6f7c3e95392de3be09c5bdb900769ee8bca65f6b38515435268f5c70b8fb5623`; bukti `container-images.log`. Nama project/image Compose Phase 00 dipertahankan agar volume tetap sama. Satu instance dari image aplikasi digunakan sementara pada port 3001 untuk tes readiness negatif; instance itu telah dihentikan dan dihapus. Tidak ada deploy produksi atau upload image.

## Review, keterbatasan, dan risiko

- React Best Practices diterapkan: shell/content tetap server components; client boundaries dibatasi pada tema, navigasi interaktif, Radix, dan error reset. Tidak ada client-side domain fetch, shared role state, effect untuk turunan state, atau impor DB ke client. Data konfigurasi navigasi di-hoist; komponen tidak didefinisikan di dalam render.
- Token spacing yang semula belum dipakai di seluruh deklarasi dinormalisasi tanpa mengubah nilai default; pemeriksaan tambahan membuktikan token benar-benar mengendalikan layout. Tidak ada kegagalan tes/build Phase 01 yang tersisa.
- Jalur Linux dipakai untuk menghindari keterbatasan memori Windows yang tercatat pada Phase 00. Host memory/stabilitas toolchain Windows tidak diklaim sudah diperbaiki. Webpack tetap digunakan. Tidak ada perubahan arsitektur karena pemilihan lingkungan tes ini.
- Vitest pada container non-root memberi warning cache modul tidak bisa ditulis, lalu melanjutkan tanpa disk cache; semua tes lulus. npm tetap memblokir install script Argon2; addon prebuilt tervalidasi lewat regresi dan probe build Linux. Kompilasi native dari source tidak dijalankan.
- Hanya Edge/Chromium engine yang diuji. Bundled Chromium, Firefox, WebKit, screen-reader manual, dan sertifikasi aksesibilitas menyeluruh belum dijalankan. Axe tidak membuktikan kepatuhan WCAG penuh. Tidak ada klaim performa, availability, atau target NFR sudah terukur.
- Font menambah OFL-1.1; library UI berlisensi MIT/Apache/ISC dan axe/MPL adalah tooling. Semua entri lock memiliki lisensi. Kewajiban lisensi baseline sharp/libvips tetap berlaku. Inventaris dan pemeriksaan source ada di `source-and-license-check.json`; pemeriksaan secret hanya membandingkan nilai secret lokal yang diketahui, bukan menggantikan Gitleaks.
- CSP baseline tidak dilonggarkan; bootstrap tema memakai izin inline yang sudah ada. Tidak ada konten privat, peran, atau token sesi disimpan browser. Scan container/OS menyeluruh, ZAP dan hardening domain tetap berada pada fase yang ditentukan spesifikasi; tidak diklaim selesai di sini.

Tidak ada tes Phase 01 yang di-skip pada suite yang dijalankan. Modul login/ACL/workspace/content/search/publishing dan seluruh perilaku bisnis tetap N/A. Shell Admin tidak menjamin izin administratif; otorisasi server harus datang pada fase berikutnya sebelum menampilkan data/tindakan tersebut.

## Recovery dan stop gate

Tidak ada migrasi untuk di-rollback. Image aplikasi sebelumnya hanya dapat digunakan dengan schema yang kompatibel; ledger Phase 00 masih identik. Mengembalikan versi UI tidak memerlukan reset DB. Jangan menghapus volume atau mengubah migrasi yang sudah diterapkan. Preferensi tema dapat dihapus melalui key `docshub-theme` tanpa memengaruhi database.

- [x] Persetujuan hasil Phase 00 dan scope Phase 01 tercatat.
- [x] Token/komponen bersama, tiga shell, tema dan responsivitas diimplementasikan dalam JS/JSX.
- [x] Lint/build serta tes relevan dan PostgreSQL nyata lulus.
- [x] Keyboard, tema, reduced motion, scan axe dan matriks visual diperiksa.
- [x] Tidak ada schema/API bisnis/data palsu atau fitur fase mendatang.
- [x] Bukti, batas coverage, tes N/A, risiko, dan dokumentasi diperbarui.
- [x] Pemilik menyetujui hasil Phase 01 melalui instruksi melanjutkan fase berikutnya.

Agen berhenti pada akhir Phase 01. Pemilik kemudian menerima hasil melalui "iya lanjutkan" dan menyetujui rencana Phase 02 melalui "iya di setujui". Bukti Phase 01 di atas tetap merupakan hasil historis fase tersebut, bukan klaim hasil pengujian Phase 02.
