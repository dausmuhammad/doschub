# Rest Api Contract

## Operational endpoints — Phase 00

Endpoints operasional berada di luar namespace bisnis `/api/v1`. Keduanya GET saja, tidak membaca konten pengguna, dan tidak memerlukan sesi.

| Method/path | Response | Access |
|-------------|----------|--------|
| GET /api/health | 200 `{data:{status:"ok"}}` | Liveness publik minimal |
| GET /api/ready | 200 `{data:{status:"ready"}}` atau 503 `{error:{code:"NOT_READY",message:"Service unavailable.",request_id}}` | Readiness publik minimal |

Keduanya memakai `Cache-Control: no-store`. Readiness memverifikasi koneksi dan checksum/riwayat migrasi tanpa menjalankan DDL. Kegagalan tidak mengungkap konfigurasi, SQL, kredensial, ataupun stack trace; header `X-Request-Id` cocok dengan error body. Endpoint bisnis di bawah ini belum diimplementasikan pada Phase 00.

## Business endpoints — phased implementation

### Implemented identity endpoints — Phase 02

`POST /api/v1/auth/login` accepts exactly email/password and sets the Secure host-only session cookie; response data contains user, roles and permissions, meta contains csrf_token and expires_at. `GET /auth/me` returns the same public identity metadata. No password_hash, token_hash or raw session token is serialized. All identity responses (including failures) are private/no-store, Vary: Cookie and have X-Request-Id. Error body request_id matches that header.

Additional Phase 02 endpoints: `POST /auth/change-password` (current_password,new_password; rotates cookie and revokes other sessions), `GET /auth/sessions` (own most recent 100 active sessions; id/timestamps/current only), `DELETE /auth/sessions/:id` (own session only, 204; other user's ID is 404), and `GET /roles` (admin readonly built-in catalog). Logout is POST, requires a valid session and CSRF, returns 204 and clears cookie. Temporary sessions can access only me, change-password and logout.

`GET /users` accepts optional limit (1–100, default 20) and UUID cursor, sorted by UUID with next_cursor; admin permission required. `POST /users` accepts email/display_name and returns 201 with public user plus temporary_password shown once. `PATCH /users/:id` uses a strict action union: update_profile (email,display_name), activate, deactivate, reset_password, or set_global_roles (non-empty distinct role_ids). Global role assignment rejects workspace-scoped IDs. Resetting one's own account through admin reset is rejected; use change-password instead. Last active admin removal/deactivation returns 409.

For mutations send Origin equal to APP_ORIGIN and Content-Type application/json; authenticated mutations also send X-CSRF-Token obtained from auth/me. Body >16 KiB returns 413; non-JSON content type 415; malformed/unknown fields 400; semantic password/role failure 422; duplicate identity/last-admin conflict 409. Throttle returns 429 with Retry-After. Inactive/expired/wrong credentials share the same 401 login message. This implementation does not create any workspace/content/publishing endpoint listed below.

Base /api/v1; JSON except uploads/downloads. Session cookie, CSRF protection for writes, resource ACL. Response success {data, meta?}; error {error:{code,message,details?,request_id}}. 400 invalid input, 401 unauthenticated, 403 forbidden known resource, 404 concealed/missing, 409 conflict, 413 size, 422 semantic validation, 429 rate limit, 500 generic. List pagination default 20 max 100, stable sort and cursor; no unauthorized totals. UUID IDs. Dates ISO UTC. Mutations validate Zod schemas; unknown fields rejected.

| Method/path                                  | Request / response                        | Permission          |
|----------------------------------------------|-------------------------------------------|---------------------|
| POST /auth/login                             | email,password → session cookie/user      | public rate-limited |
| POST /auth/logout                            | revoke session → 204                      | session             |
| GET /auth/me                                 | user and effective roles                  | session             |
| GET/POST /users                              | filters or email,role → user              | admin               |
| PATCH /users/:id                             | active/profile/reset action               | admin               |
| GET/POST /workspaces                         | filters or name,slug → workspace          | read/create         |
| PATCH /workspaces/:id                        | name,active,owner                         | manage              |
| GET/POST /workspaces/:id/members             | user_id,roles                             | manage              |
| PATCH/DELETE /workspaces/:id/members/:userId | roles/active                              | manage              |
| GET/POST /workspaces/:id/collections         | name,slug,visibility                      | read/manage         |
| PATCH /collections/:id                       | metadata,owner,visibility                 | manage              |
| GET/POST /collections/:id/documents          | title,slug,type,owner                     | read/create         |
| GET /documents/:id                           | active published snapshot                 | read                |
| GET/PUT /documents/:id/draft                 | content,lock_version → new version        | edit                |
| POST /documents/:id/checkpoints              | lock_version → revision                   | edit                |
| GET /documents/:id/revisions                 | authorized history                        | history             |
| GET /documents/:id/revisions/:rev            | snapshot                                  | history/review      |
| POST /documents/:id/restore                  | revision_id,lock_version                  | edit                |
| POST /documents/:id/submit                   | lock_version,reviewer_id                  | submit              |
| GET /reviews                                 | assigned/state filters                    | review              |
| POST /reviews/:id/comments                   | body,blocking                             | review/edit         |
| POST /reviews/:id/resolve                    | comment_id                                | reviewer            |
| POST /reviews/:id/decision                   | approve/reject/changes_requested          | assigned reviewer   |
| POST /reviews/:id/cancel                     | reason                                    | author/manage       |
| POST /documents/:id/publish                  | revision_id,expected_base,idempotency_key | publish             |
| POST /documents/:id/archive                  | reason                                    | archive             |
| GET/PUT /collections/:id/navigation/draft    | tree,lock_version                         | manage              |
| POST /collections/:id/navigation/publish     | lock_version                              | manage              |
| GET /collections/:id/navigation              | filtered published tree                   | read                |
| GET /search                                  | q,workspace,type,cursor                   | read                |
| POST /media                                  | multipart file,workspace                  | upload              |
| GET /media/:id                               | authorized streamed file                  | read                |
| POST /documents/:id/verify                   | revision_id                               | verify              |
| GET/POST /bookmarks                          | document_id                               | session             |
| DELETE /bookmarks/:id                        | own bookmark                              | session             |
| GET /notifications                           | cursor                                    | own                 |
| PATCH /notifications/:id                     | read                                      | own                 |
| GET/PUT /policies/:scope                     | mode,version                              | manage policy       |
| GET /audit                                   | scope,filters                             | audit read          |
| POST /imports/markdown or /imports/openapi   | multipart,target,preview                  | import              |
| POST /imports/:id/commit                     | selected items,expected versions          | import              |
| GET /imports/:id                             | status/item errors                        | own/manage          |
| POST /exports                                | scope,format,revision selection           | export              |
| GET /exports/:id                             | status/download                           | export recheck      |
| GET /documents/:id/markdown or /openapi      | published raw content                     | read/export         |
| POST /documents/:id/issues                   | issue_key,url                             | edit                |

Draft conflict returns current lock_version, no unauthorized content. Import/export jobs return 202 with job ID when async. Publish success returns revision_id and publication_id; repeat same idempotency key returns same result, changed payload 409. API contract examples and schema tests required per phase. No developer token endpoint in MVP.

## Implemented workspace endpoints — Phase 03

All routes below use /api/v1, opaque DB sessions, full non-temporary accounts, private/no-store, Origin/JSON/CSRF for writes, strict schemas and request IDs. Lists use UUID ascending cursor, default 20/max 100, and apply visibility before pagination. No anonymous public scope exists.

| Method/path | Contract |
|---|---|
| GET /workspaces | Authorized workspaces; administration=true requires workspaces.manage and includes inactive metadata |
| POST /workspaces | name,slug,owner_email?; default owner=current actor; platform scope; 201 |
| GET /workspaces/:id | Visible workspace metadata with can_manage/is_member; concealed 404 |
| PATCH /workspaces/:id | action update(name,slug), set_owner(owner_id), activate, deactivate |
| GET/POST /workspaces/:id/members | Paginated membership / add existing account by exact email,role_ids; manager only |
| PATCH /workspaces/:id/members/:userId | active,role_ids; workspace-scoped distinct role IDs |
| DELETE /workspaces/:id/members/:userId | Empty JSON body; deactivate membership, retain roles/history, remove explicit collection grants; 204 |
| GET /workspaces/:id/roles | Workspace role catalog for authorized manager; no global users catalog access |
| GET /workspaces/:id/collections | Authorized active collections; administration=true requires manager and exposes management metadata including inactive/restricted |
| POST /workspaces/:id/collections | name,slug,owner_id,visibility? (workspace default),api_version? (null default); 201 |
| GET /collections/:id | Read-authorized active collection; management alone does not bypass read ACL |
| PATCH /collections/:id | action update(name,slug,owner_id,visibility,api_version), activate, deactivate |
| GET/PUT /collections/:id/grants | Manager only; PUT user_ids (distinct UUIDs, max 100) replaces collection.read grants for active members |

Workspace manager means explicit workspace.manage role permission on active membership or global workspaces.manage for installation metadata. Workspace owner receives explicit workspace_admin on creation/transfer; collection ownership grants no role. Member listing exposes public account fields only to managers. Inactive parents hide normal collection reads. Ownership transfer and collection activation require active member/account. Deactivation/removal of active owners is 409 OWNER_REQUIRED. Unknown/ineligible users or role scope are 422. Duplicate slug is 409 RESOURCE_CONFLICT, without SQL detail. A missing/hidden resource is 404; forbidden management of a visible workspace is 403. Every mutation appends redacted audit in the same transaction.
