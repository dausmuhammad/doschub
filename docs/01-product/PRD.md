# Prd

## Personas and requirements

| Persona         | Need                       | Outcome                               |
|-----------------|----------------------------|---------------------------------------|
| Viewer          | Discover accurate docs     | Search and read active revision       |
| Author          | Maintain Markdown/API docs | Draft, preview, submit without deploy |
| Reviewer        | Assess exact changes       | Diff, comment, approve/reject         |
| Publisher       | Enforce policy             | Atomic publication                    |
| Owner           | Maintain freshness         | Verify revision, assign successor     |
| Workspace admin | Organize knowledge         | Collections, membership, navigation   |
| Platform admin  | Operate installation       | Accounts, policies, audit, backup     |

Functional requirements: identity, workspace, content, revision, publishing, portal, API reference, search, governance, portability and administration. Every write requires server authorization; every read filters visibility. Acceptance follows 02-business/ACCEPTANCE_CRITERIA.md. MVP is internal authenticated use; no anonymous portal. Metrics: time to publish, search latency, overdue documents, successful restore. No telemetry to external services by default.
