# Decision Registry

| ID  | Final baseline                                                                | Resolution                                                              |
|-----|-------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| D01 | Standalone modular monolith, Next.js JS/JSX, PostgreSQL                       | No separate backend or mandatory external integration                   |
| D02 | One organization per installation; workspace/collection/document hierarchy    | Multi-tenant SaaS deferred                                              |
| D03 | Markdown plus structured OpenAPI JSONB                                        | One canonical API spec per revision; manual notes separate              |
| D04 | One shared working draft; immutable snapshots                                 | Autosave updates draft only                                             |
| D05 | Direct publish or single approval                                             | Multi/sequential approval deferred; unsupported policy fails closed     |
| D06 | Explicit publish after approval                                               | Approval alone never changes portal                                     |
| D07 | PostgreSQL FTS index, audit and outbox atomic with publication                | Delivery asynchronous; indexing foundation phase 05, search UI phase 08 |
| D08 | Private S3-compatible storage                                                 | Local Compose may use MinIO; no public bucket                           |
| D09 | Local account, DB session, admin-assisted reset                               | SSO/email deferred                                                      |
| D10 | Local file import, export, Jira link only                                     | Remote sync, tokens, webhooks deferred                                  |
| D11 | AI context ZIP only                                                           | No AI provider calls                                                    |
| D12 | Optimistic draft lock, pessimistic lifecycle lock                             | No real-time coediting                                                  |
| D13 | Separate published navigation snapshot                                        | Hidden menu is not access control                                       |
| D14 | SQL migrations and pg                                                         | No ORM required                                                         |
| D15 | Single application image plus optional same-image worker process              | No separate backend; DB outbox worker uses same domain code             |
| D16 | API version is collection-level label; document revision is internal snapshot | Multiple API versions can be separate collections in MVP                |
| D17 | Review policy changes invalidate pending approval eligibility                 | Re-submit against current policy; no silent downgrade                   |
| D18 | Freshness verification bound to revision                                      | New publication starts unverified unless explicitly verified            |
| D19 | Published history visible only to authorized history readers                  | Draft history never exposed by portal                                   |
| D20 | JavaScript dependency versions selected phase 00                              | Pin lockfile after compatibility checks                                 |

D15–D19 clarify previously underspecified implementation details. Owner approved the Phase 00 plan, including this baseline, through the instruction "jalankan phase 00" on 2026-11-27. Approval establishes the baseline only; feature implementation remains gated by each phase. Phase 00 evidence and dependency pins are recorded in 06-implementation/PHASE_00_REPORT.md and package-lock.json. Each subsequent phase requires its own approved plan; see the phase gate updates below.

Phase gate update, 2026-11-27: owner accepted Phase 00 results through "lanut phase 01", then approved the presented Phase 01 design-system/shell plan through "iyaa lanjutkan". No schema/business API/authorization implementation is included in this approval. Phase 02 still requires explicit approval after the Phase 01 report.

Phase 02 gate update, 2026-11-27: owner accepted Phase 01 results through "iya lanjutkan", then approved the presented identity/access plan through "iya di setujui". The scope includes local accounts, opaque DB sessions, administrator-assisted reset, identity permissions and audit foundation; no workspace/content implementation. Initial settings: 8-hour sessions, 24-hour temporary password, Argon2id m=19456 KiB/t=2/p=1, per-identity attempt reservations cleared on successful login and a PostgreSQL global login budget. Phase 03 requires its own approved gate.

## CR-001 — Docs public/private (dicatat 2026-11-28)

Status: **permintaan tambahan dicatat; belum diimplementasikan dan belum mendapat persetujuan rencana implementasi**. Pemilik meminta pencatatan melalui "lu catet dulu untuk penambahan itu ya". Ini bukan persetujuan memulai fase atau mengubah akses aplikasi saat ini.

Kebutuhan yang dibahas:

- Docs public dapat dibaca tanpa login; docs private tetap memerlukan login dan izin yang sesuai.
- Portal dapat memakai tampilan pembaca yang sama, dengan isi dan navigasi mengikuti akses pengunjung. Tidak wajib membuat aplikasi/tampilan terpisah.
- Pengunjung anonim hanya boleh melihat docs public yang sudah dipublikasikan. Draft dan Studio/Admin tetap terlindungi.
- Navigasi, pencarian, metadata, lampiran, serta cache harus mengikuti batas akses yang sama agar informasi private tidak bocor.

Belum diputuskan: tingkat pengaturan visibility (workspace/koleksi/dokumen), default dan pewarisan, siapa yang boleh mengubahnya, perilaku perubahan public ke private, serta fase implementasi. Jangan menganggap opsi per-workspace/per-koleksi yang dibahas sebagai keputusan final.

Sebelum implementasi, selaraskan aturan AUTH-001/005/007/008, scope produk, matriks izin, model data, kontrak API, portal, media, search dan security tests. AUTH-001 tetap berlaku pada resource terlindungi; pengecualian anonim untuk konten public memerlukan spesifikasi dan acceptance yang disetujui. Susun rencana beserta migrasi, pengujian isolasi anonim/private dan risiko, lalu tunggu persetujuan pemilik. Baseline serta phase gate yang sudah ada tetap berlaku sampai perubahan tersebut disetujui.

## Phase 03 gate — 2026-11-28

Pemilik menerima hasil Phase 02 melalui "oke lanjut ke phase 03", kemudian menyetujui rencana workspace/collection/membership/ownership/visibility melalui "oke lu tentuin ... lanjut phase 3" setelah rincian tabel dan rencana disajikan. Enam tim konfigurasi instalasi adalah AMS, AHS, BAS, BPS, ES dan IS dengan nama lengkap sesuai instruksi pemilik (termasuk ejaan Bussiness). Provisioner atomik memilih admin aktif tunggal sebagai owner awal, atau meminta email admin eksplisit jika pilihan ambigu. Setiap owner workspace mendapat assignment Workspace administrator eksplisit. Akun lain tidak otomatis dimasukkan ke semua tim.

Organization tunggal diprovision melalui migrasi; tim diprovision melalui CLI setelah admin tersedia, tanpa akun bawaan. Resource grant Phase 03 hanya collection.read; scope dokumen ditambahkan ketika tabel dokumen tersedia. Metadata administrasi dipisahkan dari pembacaan collection; platform admin tidak mendapat bypass konten restricted. Seluruh operasi workspace mengambil guard identitas (104215,2) sebelum reautentikasi, ownership/membership/policy checks dan audit. Guard bersama ini menghindari race dengan deaktivasi akun; perlu pengukuran throughput sebelum release. Perubahan akun/membership tidak membutuhkan cookie baru untuk ACL workspace: izin dibaca ulang dari DB pada setiap operasi.

CR-001 tetap dicatat dan belum disetujui; Phase 03 tidak menambahkan akses anonim. Phase 04 membutuhkan persetujuan hasil dan rencananya sendiri.

Pemilik juga meminta commit/push ke https://github.com/dausmuhammad/doschub.git setelah pekerjaan selesai, dan secara eksplisit menyetujuinya untuk pekerjaan ini. Commit/push berikutnya harus meminta persetujuan pemilik lagi. Secret dan artefak lokal tetap dikecualikan.
