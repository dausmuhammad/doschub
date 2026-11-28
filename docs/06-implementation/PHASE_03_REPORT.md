# Phase 03 report

- Tanggal: 2026-11-28, Asia/Jakarta.
- Status: **implemented — menunggu persetujuan hasil oleh pemilik**.
- Persetujuan: hasil Phase 02 diterima melalui "oke lanjut ke phase 03"; rencana Phase 03 beserta enam tim disetujui melalui "oke lu tentuin ... lanjut phase 3".
- Scope: workspace, collection, membership, ownership, visibility, restricted collection grants, dan administrasi; D01/D02/D09/D14/D20 dipertahankan. Tidak ada implementasi Phase 04+ atau akses anonim CR-001.
- Pemilik secara eksplisit menyetujui commit/push pekerjaan ini ke `dausmuhammad/doschub`. Commit/push selanjutnya memerlukan persetujuan baru.

## Hasil implementasi

Halaman `/admin/workspaces` mengelola workspace tingkat instalasi. `/studio/workspaces` menampilkan workspace berdasarkan membership aktif atau collection organization-visible. Halaman `/studio/workspaces/[id]` menyediakan Overview, Collections, Members dan Settings. Pemilih header memakai data server; mobile memakai tautan Workspaces. Daftar memakai UUID cursor; pengelolaan metadata memiliki permission terpisah dari pembacaan collection restricted.

Workspace owner mendapat membership aktif dengan role Workspace administrator eksplisit. Transfer ke anggota aktif menambahkan role tersebut pada penerima dan mempertahankan role administrator terdahulu. Owner collection adalah tanggung jawab, bukan grant baca/review/publish. Penonaktifan akun atau anggota yang masih menjadi owner resource aktif ditolak sebelum mutasi. Deaktivasi workspace/collection mempertahankan data dan slug; reaktivasi memeriksa owner kembali. Member removal menghapus grant collection supaya tidak bangkit lagi ketika akun bergabung ulang.

Visibility collection: organization untuk pengguna aktif yang login; workspace untuk anggota aktif; restricted untuk anggota aktif dengan grant collection.read eksplisit. Platform admin dapat mengelola metadata, namun GET collection restricted tetap menolak tanpa grant/membership. Tidak ada query dokumen, editor, search, publikasi atau public portal.

`scripts/provision-teams.js` dan `npm run teams:provision` menyediakan enam workspace konfigurasi yang diminta: AMS - Account Management Solution; AHS - Account Handling Solution; BAS - Bussiness Acquisition Solution; BPS - Bussiness Processing Solution; ES - Enterprise Solution; IS - Integration Solution. Nama mempertahankan ejaan pemilik. Provisioner memilih admin aktif tunggal yang tidak memakai password sementara, atau email admin eksplisit ketika ambigu. Pembuatan atomik, diaudit, idempotent berdasarkan slug, dan tidak membuat akun/password/collection contoh. Owner/metadata yang sudah ada tidak diubah pada rerun.

## File, API, schema

- Baru: `migrations/0003_workspace_collections.sql`; `src/modules/workspace/{domain,validation,repository,service}`; `src/lib/auth/workspace-page.js`.
- Baru: route `src/app/api/v1/workspaces` dan `src/app/api/v1/collections`; halaman admin/studio workspace; `src/components/workspace/{action-dialog,workspace-list,workspace-detail,workspace-switcher,workspace-page}.jsx`.
- Disesuaikan: identity permission policy dan account deactivation; HTTP conflict mapping; header/navigation; shell landing copy; semantic CSS; package script.
- Tes: workspace policy unit; workspace service/HTTP/concurrency/provisioning integration; workspace fixtures dan E2E; foundation E2E disesuaikan karena workspace API kini membutuhkan login.
- Dokumentasi: README aplikasi/dokumen, INDEX, decision registry, database/API/matriks role, status hasil Phase 02, serta laporan ini.
- `.gitattributes` mempertahankan byte SQL migrasi agar checkout lintas OS tidak mengganti checksum. Tidak ada dependensi baru atau perubahan lockfile dependensi.

Schema baru: organizations singleton, workspaces, workspace_members, workspace_member_roles, collections, resource_grants. Role assignment memakai composite FK dengan scope workspace. Owner FK ke membership bersifat deferred untuk provisioning atomik; deferred constraint triggers memeriksa akun/member/role owner aktif. Runtime tidak dapat hard-delete workspace/collection/member atau mengubah organization/katalog. Migrasi 0001 dan 0002 tidak berubah. Document grants belum dibuat karena tabel dokumen baru Phase 04.

Seluruh operasi memakai satu koneksi transaksi dan guard identitas `(104215,2)` yang sudah digunakan perubahan akun. Aktor, membership dan permission dibaca ulang setelah lock. Ini menyederhanakan urutan lock serta mencegah pencabutan akses berpacu dengan mutasi. Audit ikut transaksi; fault injection membuktikan rollback. Tidak ada cache privat lintas akun atau peran dari klien.

API: GET/POST workspaces; GET/PATCH workspaces/:id; GET/POST members; PATCH/DELETE members/:userId; GET workspace roles; GET/POST collections; GET/PATCH collection; GET/PUT grants. Kontrak lengkap beserta payload, pagination, error dan mode administration ada di REST_API_CONTRACT.md. Origin/Fetch Metadata/JSON/CSRF, batas body, request ID dan private/no-store tetap dipakai.

## Acceptance dan bukti

| Requirement | Bukti |
|---|---|
| WSP-001/002/003/004 | Singleton organization, hierarchy FK, slug scope constraints; migration upgrade, duplicate service/HTTP/race tests |
| WSP-005/006 | Unique membership, scope FK, global role rejection; workspace service/HTTP tests |
| WSP-007/008 | Owner protection, transfer/deactivate/reactivate, retained rows; service/concurrency/E2E |
| AUTH-004/005/006/007 | Session reread, ACL matrix, concealed resource, manager scope and role spoof rejection; unit/integration/HTTP/E2E |
| AUD-001/002, DOC-010 | Existing append-only audit, audit-failure rollback, synthetic fixtures, known-local-secret scan |
| CON-009 subset | Parallel duplicate workspace slug: two independent connections blocked at a barrier; exactly one commit |
| Revocation/ownership races | Both arrival orders for membership revoke vs management and collection-owner transfer vs account disable; committed DB state asserted |
| UI foundation AC-012 subset | Workspace pages/forms light/dark, 320/768/1440, focus restoration, axe; article/API reader acceptance still future phase |
| AC-002–011/013/014, AUTH-008 content | Not claimed complete: document, publication, search, media/export and full disaster recovery need their modules |

## Perintah dan hasil

Bukti lokal berada di `evidence/phase-03/` dan diabaikan Git. Ringkasan di laporan ini dipertahankan dalam repository.

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint` | exit 0, zero warnings; lint-final.log |
| `docker compose --env-file .env.local build app tests` | exit 0, production Webpack build Linux dan native Argon2 probe; build-final.log |
| `npm run test:coverage` dengan COVERAGE_DIRECTORY=evidence/phase-03/coverage-final | exit 0, **66 tests / 19 files**, PostgreSQL nyata; backend-final.log |
| `npm audit --json` | exit 0, 0 vulnerabilities; npm-audit.json |
| `npm ls --all --json` | exit 0, dependency tree valid; npm-tree.json |
| Pemeriksaan sumber/lisensi | 238 files pada pemeriksaan awal, 0 known-local-secret match, 0 TS/TSX aplikasi, 0 dependency tanpa metadata lisensi |
| E2E pertama | exit 1, 23 lulus / 3 gagal; e2e.log; koreksi dijelaskan di bawah |
| Full E2E final: PLAYWRIGHT_CHANNEL=msedge dan npm run test:e2e | exit 0, **26/26 lulus dalam satu full run**, image final; e2e-final.log |
| Instalasi lokal dan provisioning | compose up exit 0, app/DB healthy; provision exit 0: created=6/configured=6; installation.log, provision-teams.log |
| Verifikasi akhir | enam workspace aktif dengan owner aktif, 6 membership, 0 collection contoh, 0 DB fixture tersisa; ready/health/login 200, API workspace tanpa login 401, admin workspace 307; installation-final.json |

Coverage backend final: statements **97.39%**, branches **94.90%**, functions **98.87%**, lines **98.35%**. Pure workspace ACL domain: **100% branches** (14/14). JSX/framework tidak termasuk coverage backend. Adapter baru workspace-page tercatat 0% pada unit coverage karena memerlukan konteks Next; jalurnya diperiksa browser. Berbeda dari adapter page-access lama yang memang dikecualikan, adapter baru tetap dihitung dalam denominator sehingga angka backend tidak disembunyikan.

## Perbaikan, batas dan risiko

E2E pertama menemukan dialog baru belum mengembalikan fokus karena tidak memakai Radix DialogTrigger; komponen diperbaiki memakai trigger resmi. Dua kegagalan assertion lain: info callout memakai role note, bukan alert; dan Next dapat mengirim HTML not-found dengan status awal 200 ketika streaming sudah dimulai. Tes kini memeriksa tampilan Page not found serta status API 403/404 dan ketiadaan data. Ini bukan bypass ACL: layanan/API tetap memeriksa hak akses. Status transport 404 pada seluruh halaman streamed tidak diklaim. Full E2E diulang terhadap image final setelah perbaikan.

Guard identitas global menyerialisasi transaksi workspace, termasuk read saat otorisasi. Throughput dan NFR 50 pengguna belum diukur. Selector header maksimal 100 workspace lalu tautan daftar; pilihan owner/grant memakai halaman 100 anggota. UI grant mempertahankan grant pada halaman anggota lain; API dibatasi 100 grant per collection. Workspace/collection tidak memiliki editor dokumen pada fase ini.

Hanya Edge/Chromium engine yang diuji; Firefox/WebKit, screen-reader manual, WCAG certification, load test dan full security scanner release belum dijalankan. npm audit/secret-value checks bukan pentest atau Gitleaks. Lisensi LGPL/MPL/font baseline tetap memerlukan perhatian distribusi; tidak ada legal clearance baru. Tidak ada deployment produksi. Secret, data operator dan artefak autentikasi tidak dimasukkan ke repository. Riwayat laporan fase sebelumnya tetap bukti historis.

## Recovery dan phase gate

Migrasi baru dites fresh serta upgrade Phase 02 dengan akun sintetis dipertahankan. Tidak ada down migration destruktif. Gunakan image kompatibel ledger 0003 atau forward fix; image lama yang hanya mengenali 0001/0002 akan gagal readiness. Jangan mengubah checksum/ledger atau memakai compose down -v untuk pemulihan. Provisioner dapat diulang tanpa mengubah owner/membership yang sudah ada. Backup/restore DB+asset lengkap tetap gate release.

- [x] Scope dan konfigurasi enam tim disetujui.
- [x] JS/JSX modular monolith, server-only, SQL parameterized, tanpa dependency baru.
- [x] Migrasi fresh/upgrade, constraints, scope dan rollback audit diuji.
- [x] Lint/build/backend, security scope dan concurrency lulus.
- [x] Dokumentasi dan traceability diperbarui.
- [x] Full browser 26/26 lulus, enam workspace lokal diprovision, readiness dan cleanup diverifikasi.
- [ ] Persetujuan pemilik atas hasil Phase 03.

Berhenti setelah Phase 03; jangan mulai Phase 04 tanpa persetujuan hasil dan rencana berikutnya.

## Kondisi akhir lokal dan Git

Aplikasi berjalan pada http://localhost:3000. Keenam workspace aktif, masing-masing memiliki owner aktif dan membership administrator awal. Terdapat 2 akun instalasi; provisioner tidak membuat akun. Collection tetap kosong, tanpa fixture produksi atau container E2E yang ditinggalkan. Pengguna selain owner awal harus ditambahkan melalui Members untuk mendapat akses tim.

Ledger final 0003: d538f8ef5225fdbe25616fc7458cb1b6abcd32e825a55a5c8e00c691869a64e4. Checksum 0001/0002 cocok dengan laporan sebelumnya. Aplikasi dan migrator memakai image yang sama: sha256:920e81d960645523d95a7fc22bf000122bf16f92d04e79489601e3f70c4e2475. Volume tidak dihapus. Bukti image ada di container-images.json.

Matriks baru mencakup 6 halaman workspace pada light/dark × 320/768/1440, plus dialog create collection dan focus return; seluruh scan axe yang dijalankan tidak menemukan violation. Enam screenshot settings disimpan di evidence/phase-03; light 320 dan dark 1440 diperiksa visual. Tidak ada overflow pada matriks. Seluruh 66 backend dan 26 E2E final lulus; tidak ada tes dalam suite final yang di-skip. Tes fitur fase berikutnya berstatus belum relevan, bukan lulus.

Repo tujuan diperiksa kosong sebelum Git lokal diinisialisasi pada branch main. Commit awal mencakup fondasi proyek dan Phase 00–03 karena belum ada riwayat Git lokal sebelumnya. .env.local, node_modules, .next, coverage, evidence dan test-results dikecualikan. Persetujuan push hanya berlaku untuk pekerjaan ini; hasil push dilaporkan di chat setelah diverifikasi.

## UI follow-up, 2026-11-28

Pemilik meminta favicon DocsHub, penggantian kontrol browser dengan shadcn/Radix, jarak Browse terhadap informasi workspace, dan pemasangan antislop-ai. Ini perbaikan UI Phase 03, tanpa migrasi/API/ACL baru atau implementasi Phase 04. Pekerjaan commit/push awal telah selesai sebelumnya pada 5137ccd; follow-up ini belum mendapat persetujuan commit/push baru.

Ditambahkan src/app/icon.svg yang mengikuti ikon buku biru di header; komponen Select dan Checkbox bersama berbasis Radix; pemakaian Button bersama untuk Browse/pagination/workspace switcher; kelompok instruksi dengan gap 16px pada Portal/Studio; serta area sentuh checkbox 44x44px. Name/value pada form tetap dikirim lewat integrasi Radix dengan FormData. Role global memakai state terkontrol onCheckedChange. Native text input tetap di dalam komponen Input sesuai pola shadcn.

Pin tambahan: @radix-ui/react-select 2.4.1 dan @radix-ui/react-checkbox 1.4.1, tanpa forced peer resolution. antislop-ai 3.2.33 dipasang melalui installer resmi interaktif, scope proyek, agen Codex, core dan lima skill tambahan. Pointer root AGENTS.md serta DESIGN.md mengarahkan pekerjaan ke skill lokal dan desain yang sudah disetujui. Tidak ada dependency aplikasi pada antislop atau panggilan provider AI. Tidak ada preferensi mode global yang ditulis.

Pemilik memilih audit bagian lama lalu during untuk pekerjaan berikutnya dalam percakapan ini. Audit ada di anti-slop/audit-001-2026-11-28.md; temuan tambahan di luar favicon/kontrol/spacing menunggu pemilihan pemilik. Detail gate follow-up ada di anti-slop/followup-001-2026-11-28.md. Root AGENTS.md mempertahankan routing ke aturan fase dan persetujuan commit/push.

Bukti di evidence/phase-03/ui-followup: build-final.log dan lint-final.log exit0; backend.log exit0 dengan 66 tes PostgreSQL nyata dan coverage tidak berubah; npm-audit.json 0 vulnerabilities; npm-tree.json tree valid; contrast.json mencatat perhitungan sepuluh pasangan warna baru pada kedua tema. E2E pertama 26/27 lulus; satu assertion menekan End sebelum fokus pilihan Radix selesai dipindah. Tes diperbaiki dengan menunggu fokus Workspace lalu Restricted secara eksplisit. Suite final dijalankan ulang dan hasil akhirnya dicatat di laporan follow-up.

Hasil akhir follow-up: full E2E 27/27 lulus dalam satu run. Aplikasi localhost sudah diperbarui dan healthy; /icon.svg, /api/health dan /api/ready mengembalikan 200. Enam workspace tetap ada, dua akun instalasi dan tujuh membership pada pemeriksaan akhir, tanpa database uji tersisa. Membership merupakan data yang dapat dikelola operator; follow-up UI ini tidak memprovision ulang atau mengubah assignment. Tidak ada perubahan migrasi, commit atau push baru.

## Background follow-up, 2026-11-28

Pemilik meminta latar sedikit lebih gelap agar tidak menyatu dengan komponen. Token canvas light menjadi #EEF2F6 dan dark #0B1120; surface putih/#1E293B tetap. Login memakai token canvas yang sama. Subtle text light menjadi #5B6B80 agar kontras pada canvas baru tetap 4.837:1 (nilai lama akan turun ke 4.230:1). Semua tujuh pasangan teks/tautan utama yang dihitung melewati 4.5:1. Ini perubahan CSS saja, tanpa dependency, migrasi, API atau perilaku baru. DESIGN.md dan DESIGN_SYSTEM.md mencatat arahan pemilik. Bukti dan gate terpisah ada di anti-slop/followup-002-2026-11-28.md dan evidence/phase-03/background-followup/.

Validasi background: lint/build exit0; 13/13 E2E tema/shell/aksesibilitas/responsif lulus terhadap fixture PostgreSQL terisolasi; tampilan Studio light/dark 1440 diperiksa visual. Suite backend tidak diulang untuk perubahan warna saja. Aplikasi lokal diperbarui dan healthy; login/health/ready 200. Tidak ada migrasi, commit atau push baru.

## Perbaikan audit 4-7, 2026-11-28

Pemilik secara eksplisit memilih keempat temuan audit UI yang tersisa, kemudian meminta proses Git dihentikan. Tidak ada staging, commit atau push baru; setelah instruksi berhenti, tidak ada operasi Git lanjutan. Perbaikan UI tetap berjalan sesuai permintaan.

Perubahan: label Coming soon terlihat pada menu fitur mendatang, dengan baris terpisah agar tidak terpotong di tablet; placeholder global duplikat untuk fitur kontekstual workspace dihapus; dialog akun menyimpan referensi tombol pembuka dan mengembalikan fokus lewat onCloseAutoFocus; judul/copy Portal, Studio dan Admin menjadi spesifik terhadap tugas; indeks workspace mempunyai judul statis berbeda; keempat section workspace memakai generateMetadata dan helper server-only yang memeriksa sesi serta layanan getWorkspace yang sudah berotorisasi. Members/Settings memerlukan can_manage sebelum nama workspace muncul dalam title. Tidak ada cache lintas pengguna, migrasi, dependency atau API bisnis baru.

E2E ditambah untuk fokus setelah Escape/Cancel/X/save/Done, serta judul section yang diizinkan, respons anonim tanpa nama privat, non-member, section manajemen terlarang dan pencabutan membership. Geometri sidebar/drawer memastikan label dan marker tidak berimpitan atau terpotong. Bukti dan gate ada di anti-slop/followup-003-2026-11-28.md dan evidence/phase-03/audit-followup/.

Hasil akhir audit: lint/build exit0; full E2E final 29/29 lulus (2.2 menit), diikuti 1/1 walkthrough terarah yang menekan Manage workspaces dari overview dan memeriksa privasi judul. Tidak ada perubahan aplikasi di antara dua run tersebut. Tablet Studio light 768 diperiksa visual; label Coming soon berada pada baris tersendiri dan tidak terpotong. Aplikasi lokal diperbarui, app/database healthy, login/health/ready 200. Seluruh temuan audit 1-7 telah ditutup dalam cakupan masing-masing follow-up. Git tetap dihentikan; tidak ada commit/push baru.

## Checkpoint sebelum preset shadcn, 2026-11-28

Pemilik kemudian meminta penerapan preset b6tOz2I0x berbasis Radix/Next, lalu secara eksplisit meminta "lu push commit dulu dah sebelum perubahan". Instruksi ini membuka kembali Git hanya untuk checkpoint hasil UI yang sudah selesai: favicon, Select/Checkbox Radix, antislop lokal, perbaikan background dan audit 4-7 beserta pengujian/dokumentasi. Pada saat checkpoint disiapkan, preset belum diterapkan; components.json masih new-york dan package.json belum berisi dependency shadcn. Pemeriksaan CLI hanya meminta bantuan init dan menggunakan cache npm yang diabaikan. Persetujuan checkpoint ini tidak mencakup push perubahan preset berikutnya.
