# DocsHub — Phase 03

Next.js App Router, JavaScript/JSX, PostgreSQL, dan SQL migrations. Phase 02 menyediakan akun lokal, sesi database, reset admin, role/permission identitas, serta audit append-only. Phase 03 menambahkan workspace tim, collection, membership, ownership, dan visibility. Dokumen/editor/publishing belum tersedia. Dokumentasi berbahasa Indonesia; UI English. Tidak ada SSO, email, developer token, atau akun bawaan.

## Menjalankan instalasi lokal

Prasyarat: Node 24.19.0, npm 12.2.2, Docker Desktop Linux Engine, serta port 3000/55432. Gunakan origin kanonis **http://localhost:3000**. Origin 127.0.0.1 berbeda dan tidak diizinkan untuk mutasi oleh konfigurasi default.

```powershell
npm ci
npm run setup:local
docker compose --env-file .env.local up -d --build --wait app
```

`setup:local` membuat kredensial acak pada instalasi baru. Pada konfigurasi lama, script hanya menambahkan SESSION_SECRET jika belum ada; kredensial DB yang sudah ada dipertahankan. Secret kosong yang sengaja ada harus dikonfigurasi secara privat. Jangan menampilkan `.env.local` atau keluaran lengkap `docker compose config`, karena mengandung secret.

Compose menjalankan migrasi sebelum aplikasi. Runtime aplikasi dan migrasi memakai image yang sama dan user non-root. DB hanya dipublikasikan pada loopback 55432. Nama project/image lama `docshub-phase00` dipertahankan untuk menjaga volume yang sudah ada. Build Next dibatasi dua worker untuk host dengan memori terbatas; Webpack tetap digunakan.

## Admin pertama — tanpa password bawaan

Jalankan di terminal interaktif Anda:

```powershell
docker compose --env-file .env.local exec app node --conditions=react-server scripts/bootstrap-admin.js
```

Atau saat menjalankan aplikasi langsung di host:

```powershell
npm run admin:bootstrap
```

Masukkan email, nama, password, dan konfirmasi password Anda. Input password disembunyikan, tidak menjadi argumen CLI, dan tidak ditulis ke file. CLI menolak mode non-interaktif dan menolak bootstrap ulang jika role admin pernah diprovisikan. Tidak ada akun contoh yang dibuat pada database instalasi. Jangan mengirim password melalui chat.

Jika input ditolak, CLI menjelaskan apakah format email/nama tidak valid, password di luar batas, atau konfirmasinya berbeda. Password minimal 15 karakter; ketik ulang persis sama pada konfirmasi, termasuk spasi. Pesan kegagalan database memakai kategori aman tanpa mencetak credential atau detail query.

Setelah itu buka [halaman login](http://localhost:3000/login). Aplikasi tanpa admin pertama tetap menampilkan login; operator perlu menjalankan bootstrap sendiri. Akun sintetis untuk tes hanya berada dalam database terisolasi yang dihapus setelah tes.

## Akun, sesi, dan izin

- Password 15–128 Unicode code points, maksimum 512 byte UTF-8; whitespace-only ditolak, spasi tidak dipotong. Argon2id: m=19456 KiB, t=2, p=1, salt acak dari library. Ini bukan klaim sertifikasi NIST atau pemeriksaan seluruh database password bocor.
- Cookie opaque 256-bit `__Host-docshub_session`, HttpOnly/Secure/SameSite=Lax/Path=/ tanpa Domain. DB menyimpan SHA-256 token saja. TTL absolut 8 jam. Hanya preferensi tema yang ada di localStorage.
- `/account` menampilkan akun dan 100 sesi aktif terbaru milik sendiri; `/account/password` mengganti password serta mencabut sesi lain. Logout dan pencabutan sesi diperiksa ulang di server.
- `/admin/users` dan `/admin/roles` hanya untuk permission administrasi identitas. Membuat/reset akun menghasilkan password sementara acak 24 jam, ditampilkan sekali dalam dialog, tidak dapat dibaca ulang. Pengguna wajib mengganti password sebelum akses lainnya.
- Perubahan email, password, role atau status membatalkan sesi. Deaktivasi/pencabutan role admin terakhir ditolak; admin menggunakan halaman akunnya untuk mengganti password sendiri, bukan reset admin terhadap diri sendiri.
- Katalog role berscope. Member dan Platform administrator adalah role global; workspace roles diassign melalui membership pada Phase 03. Admin tidak memperoleh bypass konten. Resource scope yang belum didukung ditolak.
- Setiap mutasi HTTP memeriksa Origin/Fetch Metadata dan JSON. Mutasi sesi terautentikasi juga memerlukan X-CSRF-Token yang diperoleh lewat `/api/v1/auth/me`. Login publik memakai pemeriksaan origin/JSON. Tidak ada CORS wildcard.
- Throttle PostgreSQL membatasi per-identitas 5 percobaan dalam jendela 15 menit; login sukses membersihkan penghitung identitas. Reservasi juga menghitung percobaan yang sedang diverifikasi. Batas global 100 percobaan/menit membatasi beban hashing. Tidak ada asumsi bahwa forwarded IP dari klien tepercaya.
- Semua data identitas/API/RSC terlindungi tidak boleh dipakai ulang lintas pengguna; respons menggunakan private/no-store. Session/user/permission dibaca dari DB, bukan role/ID klien.

SESSION_SECRET dipakai untuk HMAC CSRF dan pseudonim throttle. Pertahankan nilainya antarproses; rotasi secret bukan pengganti pencabutan sesi database. HTTPS diwajibkan di luar hostname localhost. Flag Secure tidak dimatikan untuk tes; Edge/Chrome mendukung pengecualian localhost. Browser tanpa pengecualian itu membutuhkan HTTPS lokal.

## Pemeriksaan

```powershell
npm run lint
docker compose --env-file .env.local build tests
docker compose --env-file .env.local --profile test run --rm --env COVERAGE_DIRECTORY=/app/evidence/phase-02/coverage-linux tests npm run test:coverage
docker compose --env-file .env.local build app
$env:PLAYWRIGHT_CHANNEL='msedge'
$env:NODE_OPTIONS='--max-old-space-size=512'
npm run test:e2e
npm audit
npm ls --all
```

Backend memakai PostgreSQL nyata, bukan mock. TEST_DATABASE_URL harus menunjuk database berakhiran `_test`. Tiap fixture membuat database acak miliknya sendiri. Cleanup menunggu socket pool tertutup lalu menghapus database tanpa FORCE atau hak mematikan koneksi role lain.

`test:e2e` menjalankan orchestrator: membuat DB sementara dan akun sintetis, menjalankan dua container dari image aplikasi yang sama (port 3002 dan 3001 untuk readiness negatif), lalu menjalankan Playwright pada http://localhost:3002. Resource milik tes dibersihkan pada finally. Port 3000/database instalasi tidak diisi fixture. Docker network default `docshub-phase00_default`; override melalui DOCSHUB_E2E_NETWORK jika project diubah. DOCSHUB_E2E_IMAGE dapat memilih image lokal kompatibel. Trace/HAR/storage-state autentikasi tidak disimpan; output kegagalan otomatis tidak dipertahankan.

Backend Vitest memakai maksimal dua worker dan heap 512 MB. Guard server-only tetap diuji pada subprocess; harness memilih export react-server untuk modul server. Coverage mencakup lib, domain/service/repository dan API; adapter Next page-access diperiksa melalui browser, bukan dipanggil dengan konteks Next palsu.

## Migrasi dan operasi

`0001_foundation.sql` immutable. `0002_identity_access.sql` menambah users/sessions/roles/permissions/assignment/throttle/audit, FK/index dan hak runtime. Runner menggunakan satu koneksi, advisory lock, transaksi, serta checksum. Audit hanya bisa di-INSERT oleh runtime; UPDATE/DELETE/TRUNCATE ditolak juga oleh trigger. Tidak ada audit UI pada fase ini.

```powershell
npm run db:migrate
npm run db:check
docker compose --env-file .env.local down
```

`down` mempertahankan volume. Jangan memakai `down -v` pada data yang perlu disimpan. Setelah 0002 diterapkan, jangan kembali ke image Phase 01 yang inventaris migrasinya hanya 0001: readiness akan menolak riwayat yang lebih baru. Gunakan image kompatibel atau koreksi maju; jangan mengubah ledger/checksum untuk melewati guard.

`GET /api/health` publik minimal; `GET /api/ready` memeriksa konfigurasi autentikasi, koneksi dan riwayat migrasi, tanpa membuka secret. Role migrasi lokal memiliki CREATEDB untuk fixture; produksi membutuhkan provisioning lebih ketat, HTTPS, backup/restore dan runbook pada fase release.

## Cakupan dan laporan

Desain memakai token semantik, komponen Radix/shadcn-style JS, Inter/JetBrains Mono lokal, tema Light/Dark/System, dan drawer responsif. Workspace dan collection tersedia. Dokumen, publikasi, media, search, dan governance belum diimplementasikan. Tidak ada klaim siap produksi, WCAG penuh, atau NFR performa terpenuhi.

- [Laporan Phase 00](docs/06-implementation/PHASE_00_REPORT.md)
- [Laporan Phase 01](docs/06-implementation/PHASE_01_REPORT.md)
- [Laporan Phase 02](docs/06-implementation/PHASE_02_REPORT.md)
- [Laporan Phase 03](docs/06-implementation/PHASE_03_REPORT.md)

## Workspace tim — Phase 03

Buka /admin/workspaces untuk administrasi instalasi, atau /studio/workspaces untuk workspace yang dapat diakses akun. Setiap workspace memiliki halaman Overview, Collections, Members, dan Settings. Members/Settings hanya untuk administrator workspace atau administrator instalasi. Pemilih header memakai data server; halaman daftar tetap tersedia pada mobile dan untuk pagination.

Enam workspace awal yang diminta pemilik:

| Slug | Nama |
|---|---|
| ams | AMS - Account Management Solution |
| ahs | AHS - Account Handling Solution |
| bas | BAS - Bussiness Acquisition Solution |
| bps | BPS - Bussiness Processing Solution |
| es | ES - Enterprise Solution |
| is | IS - Integration Solution |

Setelah migrasi 0003 dan bootstrap admin, provision sekali dari host dengan npm run teams:provision, atau dalam container:

~~~powershell
docker compose --env-file .env.local exec app node --conditions=react-server scripts/provision-teams.js
~~~

Provisioner memilih satu admin aktif yang sudah mengganti password sebagai pemilik awal dan member dengan role Workspace administrator. Jika terdapat beberapa admin, berikan email admin pilihan sebagai argumen terakhir. Jika belum ada admin, bootstrap dahulu. Perintah atomik dan idempotent berdasarkan slug: rerun tidak mengubah nama, owner, atau assignment yang sudah ada. Nama mengikuti ejaan pemilik. Tidak ada akun/password atau collection contoh dibuat.

Tambahkan akun yang sudah ada melalui email tepat pada Members, kemudian pilih role Viewer/Author/Reviewer/Publisher/Workspace administrator. Satu akun dapat mengikuti beberapa tim. Ownership dapat ditransfer ke anggota aktif. Workspace owner harus mempertahankan role Workspace administrator; ownership collection adalah tanggung jawab, bukan izin review/publish. Penonaktifan akun atau membership yang masih menjadi pemilik resource aktif ditolak hingga tanggung jawab ditransfer.

Collection memiliki visibility organization (semua akun aktif yang login), workspace (anggota aktif), atau restricted (anggota aktif dan grant collection.read eksplisit). Platform admin dapat mengelola metadata collection, tetapi GET pembacaan restricted tetap memerlukan grant dan membership. Daftar biasa difilter sebelum pagination. Mode administration=true memerlukan permission administrasi dan hanya menampilkan metadata pengelolaan. Tidak ada akses anonim/public pada Phase 03; CR-001 tetap permintaan terpisah.

Workspace/collection dinonaktifkan tanpa hard delete; slug tetap dicadangkan. Grant restricted dihapus saat membership dinonaktifkan agar tidak otomatis hidup lagi ketika bergabung ulang. Form grant mempertahankan pilihan pada halaman anggota lain. Maksimum 100 explicit grant per collection pada fase ini; daftar anggota/workspace/collection memakai cursor. Pemilih owner dan grant menampilkan maksimal 100 anggota per halaman, dengan navigasi pilihan tambahan.

Migrasi 0003 menambahkan organization tunggal, workspace, member, role workspace, collection, dan grant collection. Referensi owner/member ditahan FK deferred, dengan constraint trigger yang memeriksa owner aktif. Seluruh layanan memakai guard transaksi identitas yang sama agar pencabutan akun/membership dan mutasi workspace terserialisasi. Ini memprioritaskan konsistensi; throughput belum dibenchmark. Migrasi 0001/0002 tidak diubah. Gunakan image yang mengenali ledger 0003; rollback ke image Phase 02 tanpa kompatibilitas schema akan ditolak readiness.

## UI dan panduan antislop

Favicon buku DocsHub tersedia melalui route metadata Next /icon.svg. Select dan Checkbox bersama memakai Radix dengan pola shadcn JS; dialog, menu, tombol dan text input menggunakan komponen UI bersama. Browse workspaces berada dalam kelompok instruksi dengan gap 16px pada Portal dan Studio.

antislop-ai 3.2.33 terpasang secara lokal untuk Codex di .codex/skills. Instalasi ini berisi enam skill dan pointer root AGENTS.md, tanpa dependency runtime aplikasi atau koneksi ke layanan AI. DESIGN.md mencatat arah desain yang sudah disetujui. Pemilik memilih audit UI lama, lalu mode during untuk pekerjaan berikutnya dalam percakapan ini; preferensi global tidak diubah. Lihat [audit UI](anti-slop/audit-001-2026-11-28.md) dan [hasil pemeriksaan follow-up](anti-slop/followup-001-2026-11-28.md).

Pemilik kemudian memilih perbaikan temuan 4-7. Menu fitur mendatang diberi label Coming soon yang terlihat; koleksi/anggota/pengaturan yang sudah tersedia tetap di navigasi dalam workspace. Dialog akun mengembalikan fokus ke tombol pembuka, overview memakai copy tugas yang konkret, dan judul tab workspace memeriksa izin server sebelum menampilkan nama resource. Lihat [perbaikan audit 4-7](anti-slop/followup-003-2026-11-28.md). Proses Git saat ini dihentikan atas instruksi pemilik; pekerjaan lokal tidak otomatis di-commit atau di-push.
