# Phase 00 Project Foundation

## Codex instruction — Phase 00

Objective: Project foundation. Prerequisite: new or inspected repository. Read AGENTS.md, DECISION_REGISTRY.md, 02-business/BUSINESS_RULES.md, ACCEPTANCE_CRITERIA.md, 05-quality/DEFINITION_OF_DONE.md, and relevant UI/quality specs. Architecture references: 03-architecture/TECHNOLOGY_STACK.md, 03-architecture/PROJECT_STRUCTURE.md, 03-architecture/DEPLOYMENT_ARCHITECTURE.md.

## Scope

Inspect repo; select compatible pinned versions; establish JS/JSX App Router, pg connection, migration ledger, Compose and test harness.

## Out of scope

No feature modules. All later phases and deferred product features. No architecture changes without approval.

## Execution protocol

1.  Inspect existing repository and previous reports; do not edit yet.
2.  Present plan with exact files, migrations, routes, permissions, business rules, test cases and risks. Wait for approval.
3.  Implement approved scope using JavaScript/JSX, server-only domain services and real PostgreSQL. Reuse existing modules; no duplicate implementations.
4.  Run lint, build, unit/integration and relevant E2E/security/concurrency tests; report actual results.
5.  Update documentation and phase report using template; map requirements to evidence.

## Acceptance gate

Application starts; DB connection and fresh migration test pass. All relevant business rules and DoD satisfied; failures or missing prerequisites block approval.

## Stop instruction

Stop after report. Do not begin Phase 01 without explicit approval.
