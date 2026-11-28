# Business Rules

## AUTH

- AUTH-001: Active account required.
- AUTH-002: Hash passwords with Argon2id.
- AUTH-003: Reject expired/revoked session.
- AUTH-004: Disabled users lose access.
- AUTH-005: Default deny.
- AUTH-006: No privilege escalation.
- AUTH-007: Authorize every resource server-side.
- AUTH-008: Search/export/assets use same ACL.

## WSP

- WSP-001: Workspace belongs to organization.
- WSP-002: Workspace slug unique per organization.
- WSP-003: Collection belongs to workspace.
- WSP-004: Collection slug unique per workspace.
- WSP-005: Membership unique.
- WSP-006: Roles scoped to workspace.
- WSP-007: At least one active workspace owner.
- WSP-008: Deactivate without deleting content.

## DOC

- DOC-001: Document belongs to collection.
- DOC-002: Slug unique per collection.
- DOC-003: Primary owner required.
- DOC-004: Type determines content schema.
- DOC-005: Markdown or structured content.
- DOC-006: Archive removes active visibility.
- DOC-007: No hard delete of published docs in MVP.
- DOC-008: Navigation does not change document identity.
- DOC-009: Slug change reserves redirect alias.
- DOC-010: No real credentials or unauthorized sensitive content.

## REV

- REV-001: One shared working draft per document.
- REV-002: Autosave does not create snapshots.
- REV-003: Snapshot immutable.
- REV-004: Revision number unique per document.
- REV-005: Old published revision stays visible during review.
- REV-006: Optimistic lock on draft save.
- REV-007: Restore creates draft, not publication.
- REV-008: Changed submitted content requires new submission.
- REV-009: API version distinct from revision.
- REV-010: Referenced assets retained.

## PUB

- PUB-001: Effective policy required.
- PUB-002: Approval bound to revision.
- PUB-003: One active published revision.
- PUB-004: Reject unmet policy.
- PUB-005: Direct publish requires permission.
- PUB-006: Reject prohibited self approval.
- PUB-007: Resolve blocking feedback before approval.
- PUB-008: Publish in transaction.
- PUB-009: Index/audit/outbox atomic.
- PUB-010: Duplicate publish has no duplicate events.
- PUB-011: One active submission per document.
- PUB-012: Revalidate policy and reviewer eligibility.
- PUB-013: Unsupported policy fails closed.
- PUB-014: No approval inheritance across revisions.

## NAV

- NAV-001: No cycles.
- NAV-002: Draft navigation not visible.
- NAV-003: Removing menu does not delete doc.
- NAV-004: Hidden menu not ACL.
- NAV-005: Filter restricted nodes.

## SRC

- SRC-001: Index active published content only.
- SRC-002: Filter results by authorization before snippets/counts.
- SRC-003: Archive removes index.

## MED

- MED-001: Private storage.
- MED-002: Authorize downloads.
- MED-003: Retain referenced files.
- MED-004: Validate type/size/content.

## GOV

- GOV-001: Owner accountable.
- GOV-002: Ownership not approval permission.
- GOV-003: Freshness independent of publication.
- GOV-004: Edit does not verify.
- GOV-005: Verification bound to revision.

## NTF

- NTF-001: Eligible recipients only.
- NTF-002: Delivery failure after commit does not undo publish.
- NTF-003: Retry and deduplicate.

## AUD

- AUD-001: Append-only application audit.
- AUD-002: Never log secrets.

## INT

- INT-001: Import creates draft.
- INT-002: Preserve manual notes on reimport.
- INT-003: Idempotency by source identity plus checksum.
- INT-004: Missing endpoint not auto deleted.
- INT-005: Export only authorized content.
- INT-006: No automatic external AI transfer.
