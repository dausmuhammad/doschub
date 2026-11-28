# Phase 03 Workspace

## Codex instruction — Phase 03

Objective: Workspace and collection. Prerequisite: Phase 02 approved with report and passing gates. Read AGENTS.md, DECISION_REGISTRY.md, 02-business/BUSINESS_RULES.md, ACCEPTANCE_CRITERIA.md, 05-quality/DEFINITION_OF_DONE.md, and relevant UI/quality specs. Architecture references: 03-architecture/DATABASE_DESIGN.md, 03-architecture/REST_API_CONTRACT.md.

## Scope

Workspace/collection CRUD, membership, ownership, visibility, admin management.

## Out of scope

No multi-tenant SaaS. All later phases and deferred product features. No architecture changes without approval.

## Execution protocol

1.  Inspect existing repository and previous reports; do not edit yet.
2.  Present plan with exact files, migrations, routes, permissions, business rules, test cases and risks. Wait for approval.
3.  Implement approved scope using JavaScript/JSX, server-only domain services and real PostgreSQL. Reuse existing modules; no duplicate implementations.
4.  Run lint, build, unit/integration and relevant E2E/security/concurrency tests; report actual results.
5.  Update documentation and phase report using template; map requirements to evidence.

## Acceptance gate

Unique slugs, last owner protection and ACL tested. All relevant business rules and DoD satisfied; failures or missing prerequisites block approval.

## Stop instruction

Stop after report. Do not begin Phase 04 without explicit approval.
