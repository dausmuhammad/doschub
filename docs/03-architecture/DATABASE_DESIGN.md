# Database Design

## Logical schema

UUID primary keys unless noted; timestamps timestamptz UTC; FK indexes; NOT NULL by default except optional fields explicitly identified. Use normalized relational metadata and JSONB for content/schema/config. All tenant/resource references validated with composite FK or transactional checks. No cascading deletion of published history.

| Table                                  | Key columns / constraints                                                                                                          |
|----------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| organizations                          | id, slug unique, name, settings jsonb                                                                                              |
| users                                  | id, normalized_email unique, password_hash, active, auth_version                                                                   |
| sessions                               | id, token_hash unique, user_id FK, expires_at, revoked_at nullable                                                                 |
| roles / permissions / role_permissions | role scope, permission key unique, unique role+permission                                                                          |
| user_global_roles                      | user_id, role_id unique pair                                                                                                       |
| workspaces                             | organization_id, slug unique per org, name, active, owner_id                                                                       |
| workspace_members                      | workspace_id, user_id unique pair, active                                                                                          |
| workspace_member_roles                 | member_id, role_id unique pair                                                                                                     |
| collections                            | workspace_id, slug unique per workspace, owner_id, visibility, active, api_version nullable                                        |
| resource_grants                        | user_id, collection_id or document_id (exactly one), permission, unique scope+user+permission                                      |
| documents                              | collection_id, slug unique per collection, owner_id, type, visibility, lifecycle, published_revision_id nullable, next_revision_no |
| document_aliases                       | collection_id, slug, document_id; reserve namespace jointly with current slugs                                                     |
| document_drafts                        | document_id unique, title, markdown, api_spec jsonb nullable, manual_notes, lock_version, base_revision_id nullable                |
| document_revisions                     | document_id, revision_no unique pair, immutable content/title/type/spec/notes/checksum, base_revision_id nullable, created_by      |
| publishing_policies                    | scope identity, mode, version, forbid_self_approval, mandatory_minimum                                                             |
| review_submissions                     | document_id, revision_id, policy_version, reviewer_id, state; partial unique active per doc                                        |
| review_comments                        | submission_id, author_id, body, blocking, resolved_at nullable, resolved_by nullable                                               |
| review_decisions                       | submission_id, reviewer_id, decision, unique pair                                                                                  |
| publications                           | document_id, revision_id, actor_id, event_id unique, idempotency_key unique per actor/action; append-only                          |
| navigation_drafts                      | collection_id unique, tree jsonb, lock_version                                                                                     |
| navigation_revisions                   | collection_id, version unique pair, immutable tree jsonb                                                                           |
| navigation_active                      | collection_id unique, revision_id                                                                                                  |
| media_assets                           | object_key unique, checksum, size, mime, state, uploader_id, workspace_id                                                          |
| draft_assets / revision_assets         | draft/revision_id, asset_id unique pair                                                                                            |
| search_documents                       | document_id unique, revision_id, search_vector tsvector, technical_text, GIN FTS/trigram indexes                                   |
| verifications                          | document_id, revision_id, verifier_id, verified_at, due_at                                                                         |
| bookmarks                              | user_id, document_id unique pair                                                                                                   |
| audit_events                           | id, actor_id nullable, action, resource_type/id, safe_metadata jsonb, correlation_id, created_at                                   |
| outbox_events                          | event_id unique, type, payload jsonb, state, attempts, available_at, lease_until nullable                                          |
| notifications                          | recipient_id, event_id, type, read_at nullable; unique recipient+event+type                                                        |
| document_sources                       | document_id, source_type, source_key unique within collection, checksum, mapping jsonb                                             |
| import_jobs / import_job_items         | actor, target, status, checksum, item source, result/error; unique job+source                                                      |
| export_jobs                            | actor, scope, status, object_key nullable, expires_at                                                                              |
| external_issue_links                   | document_id, issue_key, url, unique document+url                                                                                   |

## Invariants and migration order

Phase 00 migration ledger; 02 identity; 03 workspace/ACL; 04 document/draft/media; 05 revisions/policies/review/publication/index/audit/outbox; 06 navigation; 08 search indexes; 09 verification/bookmarks/notifications; 10 import/export/source links. Audit foundation begins 02; extend without duplicate table. Published pointer composite FK must reference same document. Enforce immutable snapshots via DB permissions or trigger. Alias/current slug collision protected by shared namespace registry or collection lock. Owner and membership changes serialized with authorization guard. Index FK, active sessions, review queue, outbox claim, slug and freshness. Use migration transaction and advisory migration lock; test upgrade and fresh install. Physical DDL is phase deliverable, not included here.

## Physical identity foundation — Phase 02

`0002_identity_access.sql` implements users, sessions, roles, permissions, role_permissions, user_global_roles, auth_rate_limits, and audit_events. Organization/workspace/content tables are not created. Temporary credentials use must_change_password plus a non-null temporary_password_expires_at invariant. Sessions capture auth_version; authentication joins active user/version/expiry/revocation in one query. Global role assignment uses a composite FK to roles(id,scope), constrained to global scope. All references retain identity history; no cascading user deletion.

Identity mutation transactions take advisory lock (104215,2), separate from migration lock (104215,0). Current actor is re-read under the identity guard. Admin count checks, assignment/status/password changes, session revocation and audit inserts commit together. Hash work occurs before the guard and credential/version is rechecked before session issuance. Runtime cannot change role/permission catalogs, create tables or mutate/delete/truncate audit. Audit also has an immutable statement trigger. Extend this table in Phase 05; do not create a duplicate audit implementation.

## Physical workspace foundation — Phase 03

0003_workspace_collections.sql creates organizations (singleton), workspaces, workspace_members, workspace_member_roles, collections and resource_grants. Workspace slug is unique within organization; collection slug within workspace; membership within workspace+user. Slugs remain reserved after deactivation. Assignment uses a composite role/scope FK constrained to workspace. Owner composite FKs reference membership and are deferred to permit atomic workspace+membership creation. Deferred constraint triggers check active workspace owner/account/membership/admin role and active collection owner/account/membership under an active parent. No runtime DELETE on workspaces, collections or memberships; membership uses active=false. Existing migration files remain unchanged.

The organization row is installation configuration; the six requested teams are configured through scripts/provision-teams.js after an administrator exists. Provisioning never creates accounts, passwords, collections or documents. Runtime can read the organization and catalogs but cannot mutate them. Resource grants currently target collections only and permit collection.read; document scopes remain unsupported. Service writes, account deactivation and reads use the same identity guard (104215,2), preventing inconsistent authorization during concurrent changes. Runtime mutation and audit commit on one connection.
