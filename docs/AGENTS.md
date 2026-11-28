# Agents

## Mandatory instructions

- Read DECISION_REGISTRY.md, business rules, architecture, quality and current phase before editing. Resolve contradictions using decision registry; stop and ask if unresolved.
- Fullstack Next.js App Router, JavaScript/JSX only; no TS/TSX, separate backend, external platform dependency, or mandatory broker/cache. PostgreSQL is authoritative.
- Use server-only domain services, parameterized SQL, migrations, centralized authorization, private assets and transactions. Never trust client roles or IDs. No production mocks or hardcoded documents.
- Before implementation present file/migration/API/test plan and wait for approval. Implement only approved phase. Never modify unrelated files or destructive migrations without approval.
- Run lint, build and relevant tests against real PostgreSQL; report actual commands/results, failures, skipped tests and risks. Never claim unrun tests passed.
- Maintain docs and phase report; stop after each phase and wait for explicit approval. Do not silently change architecture or scope.
- All sample data synthetic; no credentials or personal data in repo. Follow security and release gates.
